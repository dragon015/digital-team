/**
 * 任务调度器
 * 管理定时任务和队列任务
 */

const { EventEmitter } = require('events');

class TaskScheduler extends EventEmitter {
  constructor(options = {}) {
    super();
    this.intervals = new Map();
    this.queue = [];
    this.running = false;
    this.maxConcurrent = options.maxConcurrent || 3;
    this.retryTimes = options.retryTimes || 3;
    this.retryDelay = options.retryDelay || 5000;
  }

  /**
   * 添加定时任务
   */
  addCronJob(name, cronExpr, handler, options = {}) {
    const job = {
      name,
      cron: cronExpr,
      handler,
      enabled: options.enabled !== false,
      onSuccess: options.onSuccess,
      onError: options.onError
    };
    
    if (job.enabled) {
      this._startCronJob(job);
    }
    
    return job;
  }

  /**
   * 启动定时任务
   */
  _startCronJob(job) {
    // 解析 cron 表达式并计算间隔
    const intervalMs = this._parseCronToMs(job.cron);
    
    if (intervalMs) {
      const intervalId = setInterval(async () => {
        await this._executeJob(job);
      }, intervalMs);
      
      this.intervals.set(job.name, intervalId);
      console.log(`[调度器] 定时任务已启动: ${job.name} (间隔: ${intervalMs}ms)`);
    }
  }

  /**
   * 解析 cron 表达式为毫秒
   */
  _parseCronToMs(cron) {
    // 简化版 cron 解析
    const patterns = {
      'every-minute': 60000,
      'every-5-minutes': 300000,
      'every-10-minutes': 600000,
      'every-30-minutes': 1800000,
      'every-hour': 3600000,
      'every-day': 86400000,
      'daily-8am': null, // 需要特殊处理
      'daily-12pm': null,
      'daily-8pm': null
    };
    
    return patterns[cron] || 60000; // 默认1分钟
  }

  /**
   * 添加任务到队列
   */
  async addTask(task) {
    const taskItem = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      ...task,
      status: 'pending',
      createdAt: new Date(),
      retryCount: 0
    };
    
    this.queue.push(taskItem);
    this.emit('task:added', taskItem);
    
    // 如果队列未满，立即执行
    if (!this.running) {
      this._processQueue();
    }
    
    return taskItem.id;
  }

  /**
   * 处理队列
   */
  async _processQueue() {
    if (this.running || this.queue.length === 0) return;
    
    this.running = true;
    
    while (this.queue.length > 0) {
      const task = this.queue.shift();
      await this._executeTask(task);
    }
    
    this.running = false;
  }

  /**
   * 执行任务
   */
  async _executeTask(task) {
    task.status = 'running';
    task.startedAt = new Date();
    this.emit('task:start', task);
    
    try {
      const result = await task.handler(task);
      
      task.status = 'completed';
      task.result = result;
      task.completedAt = new Date();
      
      this.emit('task:completed', task);
      
      if (task.onSuccess) {
        task.onSuccess(result);
      }
      
    } catch (error) {
      task.error = error.message;
      
      // 重试逻辑
      if (task.retryCount < this.retryTimes) {
        task.retryCount++;
        task.status = 'retrying';
        this.emit('task:retry', task);
        
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        this.queue.unshift(task);
      } else {
        task.status = 'failed';
        task.completedAt = new Date();
        
        this.emit('task:failed', task);
        
        if (task.onError) {
          task.onError(error);
        }
      }
    }
  }

  /**
   * 执行定时任务
   */
  async _executeJob(job) {
    console.log(`[调度器] 执行定时任务: ${job.name}`);
    
    try {
      await job.handler();
      console.log(`[调度器] 定时任务完成: ${job.name}`);
    } catch (error) {
      console.error(`[调度器] 定时任务失败: ${job.name}`, error);
      
      if (job.onError) {
        job.onError(error);
      }
    }
  }

  /**
   * 获取队列状态
   */
  getStatus() {
    return {
      running: this.running,
      queueLength: this.queue.length,
      activeJobs: this.intervals.size,
      jobs: Array.from(this.intervals.keys())
    };
  }

  /**
   * 停止所有任务
   */
  stop() {
    for (const [name, intervalId] of this.intervals) {
      clearInterval(intervalId);
      console.log(`[调度器] 已停止任务: ${name}`);
    }
    this.intervals.clear();
    this.running = false;
  }
}

module.exports = TaskScheduler;
