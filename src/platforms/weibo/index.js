/**
 * 微博平台对接
 * 使用 Weibo API 发布微博
 */

const { execSync } = require('child_process');
const Platform = require('../../common/Platform');

class WeiBo extends Platform {
  constructor(config) {
    super('weibo', config);
    this.appKey = config.auth?.appKey || process.env.WEIBO_APPKEY;
    this.appSecret = config.auth?.appSecret || process.env.WEIBO_APPSECRET;
    this.accessToken = config.auth?.accessToken || process.env.WEIBO_TOKEN;
  }

  /**
   * 调用微博 API
   */
  async _callApi(method, params = {}) {
    const baseUrl = 'https://api.weibo.com/2';
    const url = `${baseUrl}/${method}.json`;
    
    // 添加 access_token
    params.access_token = this.accessToken;
    
    return new Promise((resolve, reject) => {
      const https = require('https');
      const postData = require('querystring').stringify(params);
      
      const options = {
        hostname: 'api.weibo.com',
        path: `/${method}.json?${postData}`,
        method: 'GET'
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
      req.end();
    });
  }

  /**
   * 检查登录状态
   */
  async checkLoginStatus() {
    if (!this.accessToken) {
      this.connected = false;
      return { loggedIn: false, error: '未配置 WEIBO_TOKEN' };
    }
    
    try {
      const result = await this._callApi('account/get_uid');
      
      if (result.uid) {
        this.connected = true;
        return { loggedIn: true, uid: result.uid };
      } else {
        this.connected = false;
        return { loggedIn: false, error: result.error };
      }
    } catch (error) {
      this.connected = false;
      return { loggedIn: false, error: error.message };
    }
  }

  async login(credentials) {
    this.log('微博登录需要配置 access_token');
    return await this.checkLoginStatus();
  }

  /**
   * 发布微博
   */
  async publishWeibo(weibo) {
    this.log(`发布微博: ${weibo.content}`);
    
    if (!this.accessToken) {
      this.log('未配置 access_token，使用模拟模式');
      return {
        success: true,
        weiboId: `mock_weibo_${Date.now()}`,
        url: `https://weibo.com/detail/${Date.now()}`
      };
    }
    
    try {
      const params = {
        content: weibo.content,
        pic: weibo.image || '',  // 图片路径
        visible: weibo.visible || 0,  // 0:公开 1:仅自己 6:好友
        lat: weibo.lat,  // 纬度
        long: weibo.long  // 经度
      };
      
      const result = await this._callApi('statuses/update', params);
      
      if (result.id) {
        return {
          success: true,
          weiboId: result.id,
          url: `https://weibo.com/${result.user?.id || 'user'}/status/${result.id}`
        };
      } else {
        throw new Error(result.error || '发布失败');
      }
    } catch (error) {
      this.log(`发布失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 上传图片并发布微博
   */
  async publishWeiboWithImage(weibo) {
    this.log(`发布带图微博: ${weibo.content}`);
    
    if (!this.accessToken || !weibo.image) {
      return await this.publishWeibo(weibo);
    }
    
    try {
      // 先上传图片
      const uploadUrl = 'https://api.weibo.com/2/statuses/upload.json';
      
      const result = await this._callApi('statuses/upload', {
        content: weibo.content,
        pic: weibo.image
      });
      
      if (result.id) {
        return {
          success: true,
          weiboId: result.id,
          url: `https://weibo.com/${result.user?.id}/status/${result.id}`
        };
      } else {
        throw new Error(result.error || '发布失败');
      }
    } catch (error) {
      this.log(`发布失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(uid = null) {
    return await this._callApi('users/show', { uid });
  }

  /**
   * 获取用户微博
   */
  async getUserTimeline(uid = null, count = 10) {
    return await this._callApi('statuses/user_timeline', { 
      uid, 
      count 
    });
  }

  /**
   * 搜索微博
   */
  async searchWeibo(keyword, count = 10) {
    return await this._callApi('search/statuses', { 
      q: keyword, 
      count 
    });
  }

  /**
   * 点赞
   */
  async like(weiboId) {
    return await this._callApi('likes/create', { id: weiboId });
  }

  /**
   * 评论
   */
  async comment(weiboId, comment) {
    return await this._callApi('comments/create', {
      id: weiboId,
      comment: comment
    });
  }

  /**
   * 转发
   */
  async repost(weiboId, content) {
    return await this._callApi('statuses/repost', {
      id: weiboId,
      status: content
    });
  }
}

module.exports = WeiBo;
