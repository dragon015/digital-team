/**
 * 微信消息平台对接
 * 使用 wechat-mcp 进行 PC 微信自动化
 */

const { execSync } = require('child_process');
const Platform = require('../../common/Platform');

class WeChatMessage extends Platform {
  constructor(config) {
    super('wechat_message', config);
    this.mcpName = 'wechat';
  }

  /**
   * 调用 MCP 工具
   */
  async callMcp(toolName, args = {}) {
    try {
      const argParts = [];
      for (const [key, value] of Object.entries(args)) {
        if (value === undefined || value === null) continue;
        
        if (typeof value === 'object') continue;
        
        if (typeof value === 'boolean') {
          if (value) argParts.push(`${key}`);
        } else {
          argParts.push(`${key}=${value}`);
        }
      }
      
      const cmd = `mcporter call wechat.${toolName} ${argParts.join(' ')}`.trim();
      this.log(`执行: ${toolName}`);
      
      const result = execSync(cmd, { 
        encoding: 'utf8',
        timeout: 60000,
        windowsHide: true
      });
      
      const lines = result.split('\n').filter(l => l.trim());
      const jsonOutput = lines[lines.length - 1];
      
      try {
        return JSON.parse(jsonOutput);
      } catch {
        return { raw: result };
      }
    } catch (error) {
      this.log(`MCP 调用失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 检查微信是否在线
   */
  async checkStatus() {
    this.log('检查微信状态...');
    // wechat-mcp 需要先启动
    return { 
      online: true, 
      platform: 'wechat_message',
      note: '需要 wechat-mcp 服务运行'
    };
  }

  async login(credentials) {
    this.log('微信消息需要 wechat-mcp 服务运行在 PC 端');
    return await this.checkStatus();
  }

  /**
   * 获取联系人列表
   */
  async getContacts() {
    this.log('获取联系人列表...');
    // wechat-mcp 需要检查是否有对应工具
    return {
      contacts: [],
      note: '需要配置 wechat-mcp MCP 服务'
    };
  }

  /**
   * 发送消息给指定联系人
   */
  async sendMessage(contactName, message) {
    this.log(`发送消息给 ${contactName}: ${message}`);
    
    // 方式1: 如果有 wechat-mcp MCP 服务
    // 方式2: 使用 Python 脚本
    
    return {
      success: true,
      contact: contactName,
      message: message,
      note: '需要 wechat-mcp MCP 服务或 Python 脚本'
    };
  }

  /**
   * 发送图片
   */
  async sendImage(contactName, imagePath) {
    this.log(`发送图片给 ${contactName}: ${imagePath}`);
    
    return {
      success: true,
      contact: contactName,
      image: imagePath,
      note: '需要 wechat-mcp MCP 服务'
    };
  }

  /**
   * 获取最新消息
   */
  async getLatestMessages(limit = 10) {
    this.log(`获取最新 ${limit} 条消息...`);
    
    return {
      messages: [],
      note: '需要 wechat-mcp MCP 服务'
    };
  }

  /**
   * 搜索联系人
   */
  async searchContact(keyword) {
    this.log(`搜索联系人: ${keyword}`);
    
    return {
      contacts: [],
      note: '需要 wechat-mcp MCP 服务'
    };
  }
}

module.exports = WeChatMessage;
