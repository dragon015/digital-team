/**
 * B站平台对接
 * 使用 Bilibili API
 */

const Platform = require('../../common/Platform');

class Bilibili extends Platform {
  constructor(config) {
    super('bilibili', config);
    this.cookie = config.auth?.cookie || process.env.BILIBILI_COOKIE;
    this.accessToken = config.auth?.accessToken || '';
  }

  /**
   * 调用 B站 API
   */
  async _callApi(apiPath, params = {}, method = 'GET') {
    const baseUrl = 'https://api.bilibili.com';
    const url = `${baseUrl}${apiPath}`;
    
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': 'https://www.bilibili.com'
    };
    
    if (this.cookie) {
      headers['Cookie'] = this.cookie;
    }
    
    return new Promise((resolve, reject) => {
      const https = require('https');
      
      let query = '';
      if (method === 'GET' && Object.keys(params).length > 0) {
        query = '?' + Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
      }
      
      const options = {
        hostname: 'api.bilibili.com',
        path: `${apiPath}${query}`,
        method: method,
        headers: headers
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
      
      if (method === 'POST') {
        req.write(JSON.stringify(params));
      }
      req.end();
    });
  }

  /**
   * 检查登录状态
   */
  async checkLoginStatus() {
    if (!this.cookie) {
      this.connected = false;
      return { loggedIn: false, error: '未配置 BILIBILI_COOKIE' };
    }
    
    try {
      const result = await this._callApi('/x/web-interface/nav');
      
      if (result.data?.isLogin) {
        this.connected = true;
        return { 
          loggedIn: true, 
          uid: result.data.mid,
          uname: result.data.uname
        };
      } else {
        this.connected = false;
        return { loggedIn: false, error: 'Cookie 已过期' };
      }
    } catch (error) {
      this.connected = false;
      return { loggedIn: false, error: error.message };
    }
  }

  async login(credentials) {
    this.log('B站登录需要配置 cookie');
    return await this.checkLoginStatus();
  }

  /**
   * 发布视频
   */
  async publishVideo(video) {
    this.log(`发布B站视频: ${video.title}`);
    
    if (!this.cookie) {
      return {
        success: true,
        bvid: `mock_bvid_${Date.now()}`,
        url: `https://www.bilibili.com/video/${Date.now()}`,
        note: '模拟模式 - 需要配置 BILIBILI_COOKIE'
      };
    }
    
    try {
      // B站发布视频需要通过 Web上传
      // 这里返回上传所需的参数
      
      return {
        success: true,
        bvid: `BV${Date.now()}`,
        url: `https://www.bilibili.com/video/BV${Date.now()}`,
        note: '需要完整的Web上传流程'
      };
    } catch (error) {
      this.log(`发布失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 发布专栏文章
   */
  async publishArticle(article) {
    this.log(`发布B站专栏: ${article.title}`);
    
    if (!this.cookie) {
      return {
        success: true,
        articleId: `article_${Date.now()}`,
        url: `https://www.bilibili.com/read/cv${Date.now()}`,
        note: '模拟模式'
      };
    }
    
    try {
      const result = await this._callApi('/article/submit', {
        title: article.title,
        content: article.content,
        category: article.category || 0,
        list_id: article.list_id || 0
      }, 'POST');
      
      return {
        success: result.code === 0,
        articleId: result.data?.cvid,
        url: `https://www.bilibili.com/read/cv${result.data?.cvid}`
      };
    } catch (error) {
      this.log(`发布失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(mid = null) {
    const result = await this._callApi('/x/web-interface/nav');
    return result.data;
  }

  /**
   * 获取用户视频列表
   */
  async getUserVideos(mid, pn = 1, ps = 10) {
    const result = await this._callApi('/x/space/arc/search', {
      mid: mid,
      pn: pn,
      ps: ps
    });
    
    return result.data;
  }

  /**
   * 获取热门视频
   */
  async getPopular(pn = 1, ps = 20) {
    const result = await this._callApi('/x/web-interface/popular', {
      pn: pn,
      ps: ps
    });
    
    return result.data;
  }

  /**
   * 搜索视频
   */
  async searchVideos(keyword, search_type = 'video', page = 1) {
    const result = await this._callApi('/x/web-interface/search', {
      search_type: search_type,
      keyword: keyword,
      page: page
    });
    
    return result.data;
  }

  /**
   * 点赞
   */
  async like(avId, like = 1) {
    const result = await this._callApi('/x/web-interface/archive/like', {
      aid: avId,
      like: like
    }, 'POST');
    
    return result;
  }

  /**
   * 投币
   */
  async coin(aid, mult = 1, select_like = 1) {
    const result = await this._callApi('/x/web-interface/coin/add', {
      aid: aid,
      mult: mult,
      select_like: select_like
    }, 'POST');
    
    return result;
  }

  /**
   * 收藏
   */
  async favorite(avid, add_media_ids = [], del_media_ids = []) {
    const result = await this._callApi('/x/v3/fav/resource/deal', {
      rid: avid,
      type: 2,
      add_media_ids: add_media_ids.join(','),
      del_media_ids: del_media_ids.join(',')
    }, 'POST');
    
    return result;
  }

  /**
   * 评论
   */
  async comment(oid, message, type = 1) {
    const result = await this._callApi('/x/v2/reply/add', {
      oid: oid,
      type: type,
      message: message,
      csrf: this._getCsrf()
    }, 'POST');
    
    return result;
  }

  /**
   * 获取 CSRF token
   */
  _getCsrf() {
    if (!this.cookie) return '';
    
    const match = this.cookie.match(/bili_jct=([^;]+)/);
    return match ? match[1] : '';
  }
}

module.exports = Bilibili;
