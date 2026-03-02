/**
 * 任务管理器
 * 统一管理所有任务的创建、执行和调度
 */

const TaskScheduler = require('./Scheduler');
const TaskQueue = require('./Queue');

class TaskManager {
  constructor(options = {}) {
    this.scheduler = new TaskScheduler({
      maxConcurrent: options.maxConcurrent || 3,
      retryTimes: options.retryTimes || 3
    });
    this.taskQueue = new TaskQueue();
    this.taskTypes = new Map();
    this.taskHistory = [];
    this.maxHistory = options.maxHistory || 100;
    
    // 绑定事件
    this._bindEvents();
  }

  /**
   * 绑定事件处理
   */
  _bindEvents() {
    this.scheduler.on('task:completed', (task) => {
      this._addToHistory(task);
      console.log(`[任务管理] 任务完成: ${task.id}`);
    });
    
    this.scheduler.on('task:failed', (task) => {
      this._addToHistory(task);
      console.error(`[任务管理] 任务失败: ${task.id}`, task.error);
    });
  }

  /**
   * 注册任务类型
   */
  registerTaskType(type, handler) {
    this.taskTypes.set(type, handler);
  }

  /**
   * 创建并执行任务
   */
  async createTask(type, data, options = {}) {
    const handler = this.taskTypes.get(type);
    
    if (!handler) {
      throw new Error(`未知任务类型: ${type}`);
    }
    
    const task = {
      id: this._generateId(),
      type,
      data,
      handler: () => handler(data),
      onSuccess: options.onSuccess,
      onError: options.onError,
      schedule: options.schedule // cron 表达式
    };
    
    // 如果有定时配置，添加定时任务
    if (options.schedule) {
      this.scheduler.addCronJob(
        `${type}_${task.id}`,
        options.schedule,
        task.handler,
        {
          onSuccess: task.onSuccess,
          onError: task.onError
        }
      );
      console.log(`[任务管理] 已创建定时任务: ${type}, schedule: ${options.schedule}`);
    }
    
    // 添加到队列执行
    await this.scheduler.addTask(task);
    
    return task.id;
  }

  /**
   * 立即执行任务（不进入队列）
   */
  async runTask(type, data) {
    const handler = this.taskTypes.get(type);
    
    if (!handler) {
      throw new Error(`未知任务类型: ${type}`);
    }
    
    return await handler(data);
  }

  /**
   * 添加定时任务
   */
  addCronTask(name, schedule, handler, options = {}) {
    return this.scheduler.addCronJob(name, schedule, handler, options);
  }

  /**
   * 获取任务状态
   */
  getStatus() {
    return {
      scheduler: this.scheduler.getStatus(),
      queue: {
        total: this.taskQueue.size(),
        high: this.taskQueue.size('high'),
        normal: this.taskQueue.size('normal'),
        low: this.taskQueue.size('low')
      },
      registeredTypes: Array.from(this.taskTypes.keys()),
      historyCount: this.taskHistory.length
    };
  }

  /**
   * 获取任务历史
   */
  getHistory(limit = 20) {
    return this.taskHistory.slice(-limit);
  }

  /**
   * 添加到历史记录
   */
  _addToHistory(task) {
    this.taskHistory.push({
      ...task,
      completedAt: new Date().toISOString()
    });
    
    // 限制历史长度
    if (this.taskHistory.length > this.maxHistory) {
      this.taskHistory = this.taskHistory.slice(-this.maxHistory);
    }
  }

  /**
   * 生成任务ID
   */
  _generateId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 6)}`;
  }

  /**
   * 停止所有任务
   */
  stop() {
    this.scheduler.stop();
  }
}

module.exports = TaskManager;
