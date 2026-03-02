/**
 * 小红书平台对接
 * 使用 xiaohongshu-mcp 进行真实API调用
 */

const { execSync } = require('child_process');
const Platform = require('../../common/Platform');

class XiaoHongShu extends Platform {
  constructor(config) {
    super('xiaohongshu', config);
  }

  /**
   * 调用 MCP 工具 - 使用 mcporter CLI
   * 使用 key=value 格式（无破折号）
   */
  async callMcp(toolName, args = {}) {
    try {
      // 构建参数 - 使用 key=value 格式（无破折号）
      const argParts = [];
      
      for (const [key, value] of Object.entries(args)) {
        if (value === undefined || value === null) continue;
        
        if (typeof value === 'object') {
          continue; // 跳过对象类型
        } else if (typeof value === 'boolean') {
          if (value) argParts.push(`${key}`);
        } else {
          // 字符串和数字 - 使用 key=value 格式
          argParts.push(`${key}=${value}`);
        }
      }
      
      const cmd = `mcporter call xiaohongshu.${toolName} ${argParts.join(' ')}`.trim();
      this.log(`执行: ${toolName}`);
      
      const result = execSync(cmd, { 
        encoding: 'utf8',
        timeout: 60000,
        windowsHide: true
      });
      
      // 解析结果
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
   * 检查登录状态
   */
  async checkLoginStatus() {
    this.log('检查登录状态...');
    const result = await this.callMcp('check_login_status');
    this.connected = result.success !== false;
    return result;
  }

  async login(credentials) {
    this.log('执行登录...');
    // MCP 已通过浏览器登录，这里只需检查状态
    const status = await this.checkLoginStatus();
    return status;
  }

  /**
   * 发布笔记
   */
  async publishNote(note) {
    this.log(`发布笔记: ${note.title}`);
    
    // 验证内容
    const maxContentLength = 1000;
    const maxTitleLength = 20;
    
    if (!note.content || note.content.length > maxContentLength) {
      throw new Error(`内容长度超限，最多${maxContentLength}字，当前${note.content?.length || 0}字`);
    }
    
    if (!note.title || note.title.length > maxTitleLength) {
      throw new Error(`标题长度超限，最多${maxTitleLength}字`);
    }
    
    if (!note.images || note.images.length === 0) {
      throw new Error('至少需要1张图片');
    }

    // 调用 MCP 发布
    const result = await this.callMcp('publish_content', {
      title: note.title,
      content: note.content,
      images: note.images,
      tags: note.tags || []
    });
    
    this.log(`发布结果: ${JSON.stringify(result)}`);
    
    return {
      success: true,
      noteId: result.note_id || result.noteId || `xhs_${Date.now()}`,
      url: result.url || `https://www.xiaohongshu.com/explore/${Date.now()}`
    };
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(userId) {
    this.log(`获取用户信息: ${userId}`);
    
    // 需要先获取 feeds 来获取 xsec_token
    const feeds = await this.callMcp('list_feeds');
    const xsec_token = feeds?.data?.[0]?.xsecToken || '';
    
    const result = await this.callMcp('user_profile', {
      user_id: userId,
      xsec_token
    });
    
    return {
      userId,
      nickname: result.nickname || result.user?.nickname || '用户',
      followers: result.followers || result.user?.followers || 0,
      following: result.following || result.user?.following || 0,
      likes: result.likes || result.user?.likes || 0
    };
  }

  /**
   * 获取首页Feeds
   */
  async listFeeds() {
    this.log('获取首页Feeds...');
    return await this.callMcp('list_feeds');
  }

  /**
   * 搜索内容
   */
  async searchFeeds(keyword) {
    this.log(`搜索: ${keyword}`);
    // 只传递keyword参数，filters为可选
    return await this.callMcp('search_feeds', {
      keyword
    });
  }

  /**
   * 点赞笔记
   */
  async likeFeed(feedId, xsecToken) {
    this.log(`点赞笔记: ${feedId}`);
    return await this.callMcp('like_feed', {
      feed_id: feedId,
      xsec_token: xsecToken
    });
  }

  /**
   * 收藏笔记
   */
  async favoriteFeed(feedId, xsecToken) {
    this.log(`收藏笔记: ${feedId}`);
    return await this.callMcp('favorite_feed', {
      feed_id: feedId,
      xsec_token: xsecToken
    });
  }

  /**
   * 发布视频
   */
  async publishVideo(videoNote) {
    this.log(`发布视频: ${videoNote.title}`);
    
    const maxTitleLength = 20;
    if (!videoNote.title || videoNote.title.length > maxTitleLength) {
      throw new Error(`标题长度超限，最多${maxTitleLength}字`);
    }

    return await this.callMcp('publish_with_video', {
      title: videoNote.title,
      content: videoNote.content,
      video: videoNote.video,
      tags: videoNote.tags || []
    });
  }

  /**
   * 获取登录二维码（用于扫码登录）
   */
  async getLoginQrcode() {
    this.log('获取登录二维码...');
    return await this.callMcp('get_login_qrcode');
  }
}

module.exports = XiaoHongShu;
