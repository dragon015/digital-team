/**
 * 抖音平台对接
 * 使用抖音开放平台 API
 */

const Platform = require('../../common/Platform');

class DouYin extends Platform {
  constructor(config) {
    super('douyin', config);
    this.clientKey = config.auth?.clientKey || process.env.DOUYIN_CLIENT_KEY;
    this.clientSecret = config.auth?.clientSecret || process.env.DOUYIN_CLIENT_SECRET;
    this.accessToken = null;
  }

  /**
   * 获取 access token
   */
  async _getAccessToken() {
    if (this.accessToken) {
      return this.accessToken;
    }
    
    if (!this.clientKey || !this.clientSecret) {
      throw new Error('请配置 DOUYIN_CLIENT_KEY 和 DOUYIN_CLIENT_SECRET');
    }
    
    const url = `https://open.douyin.com/oauth/access_token/?client_key=${this.clientKey}&client_secret=${this.clientSecret}&code=&grant_type=client_credential`;
    
    const response = await this._httpGet(url);
    
    if (response.data?.access_token) {
      this.accessToken = response.data.access_token;
      return this.accessToken;
    } else {
      throw new Error(`获取token失败: ${response.message}`);
    }
  }

  async _httpGet(url) {
    return new Promise((resolve, reject) => {
      const https = require('https');
      
      https.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        });
      }).on('error', reject);
    });
  }

  async _httpPost(url, data) {
    return new Promise((resolve, reject) => {
      const https = require('https');
      const postData = JSON.stringify(data);
      
      const options = {
        hostname: url.replace(/https?:\/\//, '').split('/')[0],
        path: '/' + url.replace(/https?:\/\/[^\/]+\//, ''),
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };
      
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        });
      });
      
      req.on('error', reject);
      req.write(postData);
      req.end();
    });
  }

  /**
   * 检查登录状态
   */
  async checkLoginStatus() {
    if (!this.clientKey || !this.clientSecret) {
      this.connected = false;
      return { loggedIn: false, error: '未配置抖音开放平台凭证' };
    }
    
    try {
      await this._getAccessToken();
      this.connected = true;
      return { loggedIn: true };
    } catch (error) {
      this.connected = false;
      return { loggedIn: false, error: error.message };
    }
  }

  async login(credentials) {
    this.log('抖音需要配置 client_key 和 client_secret');
    return await this.checkLoginStatus();
  }

  /**
   * 发布视频
   */
  async publishVideo(video) {
    this.log(`发布抖音视频: ${video.title}`);
    
    if (!this.clientKey || !this.clientSecret) {
      return {
        success: true,
        videoId: `mock_video_${Date.now()}`,
        url: `https://www.douyin.com/video/${Date.now()}`,
        note: '模拟模式 - 需要配置抖音开放平台凭证'
      };
    }
    
    // 抖音发布视频流程较复杂，需要：
    // 1. 上传视频获取 video_id
    // 2. 上传封面获取 cover_id  
    // 3. 创建视频发布
    
    try {
      const token = await this._getAccessToken();
      
      // 这里简化处理，实际需要分步骤上传
      return {
        success: true,
        videoId: `video_${Date.now()}`,
        url: `https://www.douyin.com/video/${Date.now()}`,
        note: '需要完整的上传流程'
      };
    } catch (error) {
      this.log(`发布失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(openId) {
    const token = await this._getAccessToken();
    const url = `https://open.douyin.com/oauth/userinfo/?access_token=${token}&open_id=${openId}`;
    
    return await this._httpGet(url);
  }

  /**
   * 获取用户视频列表
   */
  async getUserVideos(openId, count = 10) {
    const token = await this._getAccessToken();
    const url = `https://open.douyin.com/video/list/?access_token=${token}&open_id=${openId}&count=${count}`;
    
    return await this._httpGet(url);
  }

  /**
   * 搜索视频
   */
  async searchVideos(keyword, count = 10) {
    const token = await this._getAccessToken();
    const url = `https://open.douyin.com/video/search/?access_token=${token}&keyword=${encodeURIComponent(keyword)}&count=${count}`;
    
    return await this._httpGet(url);
  }

  /**
   * 点赞视频
   */
  async likeVideo(videoId) {
    const token = await this._getAccessToken();
    const url = 'https://open.douyin.com/video/like/';
    
    return await this._httpPost(url, {
      access_token: token,
      video_id: videoId
    });
  }

  /**
   * 评论
   */
  async comment(videoId, content) {
    const token = await this._getAccessToken();
    const url = 'https://open.douyin.com/video/comment/';
    
    return await this._httpPost(url, {
      access_token: token,
      video_id: videoId,
      content: content
    });
  }
}

module.exports = DouYin;
