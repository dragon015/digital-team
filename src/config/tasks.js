/**
 * 任务配置
 * 定义所有定时任务和工作流
 */

module.exports = {
  // 定时任务配置
  cronJobs: {
    // 每日热点采集
    'daily-hot-collect': {
      name: '每日热点采集',
      schedule: 'every-hour', // 每小时执行
      platform: 'xiaohongshu',
      action: 'collect',
      keyword: '热门',
      limit: 50,
      enabled: true
    },
    
    // 每日8点 - 早安问候 + 行业资讯
    'morning-post': {
      name: '早安问候发布',
      schedule: 'daily-8am',
      platform: 'xiaohongshu',
      action: 'publish',
      template: 'morning',
      enabled: true
    },
    
    // 每日12点 - 午间趣闻
    'noon-post': {
      name: '午间趣闻发布',
      schedule: 'daily-12pm',
      platform: 'xiaohongshu',
      action: 'publish',
      template: 'noon',
      enabled: true
    },
    
    // 每日20点 - 晚间分享
    'evening-post': {
      name: '晚间分享发布',
      schedule: 'daily-8pm',
      platform: 'xiaohongshu',
      action: 'publish',
      template: 'evening',
      enabled: true
    },
    
    // 每周数据报告
    'weekly-report': {
      name: '每周数据报告',
      schedule: 'every-week',
      action: 'report',
      enabled: true
    }
  },
  
  // 任务类型定义
  taskTypes: {
    // 发布任务
    publish: {
      description: '发布内容到社交媒体',
      requiredParams: ['platform', 'content'],
      optionalParams: ['schedule', 'images', 'tags']
    },
    
    // 采集任务
    collect: {
      description: '采集社交媒体内容',
      requiredParams: ['platform', 'keyword'],
      optionalParams: ['limit', 'filters']
    },
    
    // 互动任务
    interact: {
      description: '执行互动操作（点赞、收藏、评论）',
      requiredParams: ['platform', 'action', 'target'],
      optionalParams: ['content']
    },
    
    // 报告任务
    report: {
      description: '生成数据报告',
      requiredParams: ['type'],
      optionalParams: ['period', 'channels']
    }
  },
  
  // 内容模板
  templates: {
    morning: {
      title: '🌞 早安！今日份灵感已送达',
      content: '新的一天从灵感开始...',
      tags: ['早安', '灵感', '日常']
    },
    noon: {
      title: '☀️ 午间加油站',
      content: '下午继续加油！',
      tags: ['午间', '加油']
    },
    evening: {
      title: '🌙 晚间分享',
      content: '今天的收获...',
      tags: ['晚安', '分享']
    }
  },
  
  // 重试配置
  retry: {
    maxTimes: 3,
    delay: 5000, // 5秒
    backoff: 'exponential'
  },
  
  // 并发配置
  concurrency: {
    maxConcurrent: 3,
    queueSize: 100
  }
};
