/**
 * 任务队列管理
 */

const SimpleQueue = require('./SimpleQueue');

class TaskQueue {
  constructor(options = {}) {
    this.queues = {
      high: new SimpleQueue(),
      normal: new SimpleQueue(),
      low: new SimpleQueue()
    };
    this.maxRetries = options.maxRetries || 3;
  }

  /**
   * 添加任务
   */
  enqueue(task, priority = 'normal') {
    const taskItem = {
      id: this._generateId(),
      ...task,
      priority,
      retries: 0,
      createdAt: new Date().toISOString()
    };
    
    this.queues[priority].enqueue(taskItem);
    return taskItem.id;
  }

  /**
   * 获取下一个任务
   */
  dequeue() {
    for (const priority of ['high', 'normal', 'low']) {
      const task = this.queues[priority].dequeue();
      if (task) return task;
    }
    return null;
  }

  /**
   * 查看队首
   */
  peek() {
    for (const priority of ['high', 'normal', 'low']) {
      const task = this.queues[priority].peek();
      if (task) return task;
    }
    return null;
  }

  /**
   * 获取队列长度
   */
  size(priority = null) {
    if (priority) {
      return this.queues[priority].size();
    }
    return Object.values(this.queues).reduce((sum, q) => sum + q.size(), 0);
  }

  /**
   * 清空队列
   */
  clear(priority = null) {
    if (priority) {
      this.queues[priority].clear();
    } else {
      Object.values(this.queues).forEach(q => q.clear());
    }
  }

  /**
   * 生成任务ID
   */
  _generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = TaskQueue;
