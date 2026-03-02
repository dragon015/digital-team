/**
 * 数字员工框架入口
 * 负责协调各平台模块和任务调度
 */

const PlatformFactory = require('./platforms/PlatformFactory');
const TaskManager = require('./tasks/TaskManager');

class DigitalTeam {
  constructor() {
    this.platforms = {};
    this.taskManager = new TaskManager();
    this.initialized = false;
  }

  async init() {
    console.log('[框架] 初始化数字员工团队...');
    
    // 加载平台配置
    const config = require('./config/platforms');
    
    // 初始化各平台
    for (const [name, platformConfig] of Object.entries(config.platforms)) {
      this.platforms[name] = PlatformFactory.create(name, platformConfig);
      console.log(`[框架] 已加载平台: ${name}`);
    }
    
    this.initialized = true;
    console.log('[框架] 初始化完成 ✅');
  }

  getPlatform(name) {
    return this.platforms[name];
  }

  async publish(platform, content) {
    const p = this.getPlatform(platform);
    if (!p) {
      throw new Error(`未知平台: ${platform}`);
    }
    return await p.publish(content);
  }
}

// 导出
module.exports = DigitalTeam;

// 演示运行
if (require.main === module) {
  const team = new DigitalTeam();
  team.init().then(() => {
    console.log('\n[示例] 可用平台:', Object.keys(team.platforms).join(', '));
  });
}
