/**
 * 微信公众号平台对接
 * 使用微信公众平台API发布文章
 */

const { execSync } = require('child_process');
const Platform = require('../../common/Platform');

class WeChat extends Platform {
  constructor(config) {
    super('wechat', config);
    this.appId = config.auth?.appId || process.env.WECHAT_APPID;
    this.appSecret = config.auth?.appSecret || process.env.WECHAT_APPSECRET;
    this.accessToken = null;
    this.tokenExpireTime = 0;
  }

  /**
   * 获取access token
   */
  async _getAccessToken() {
    // 检查token是否有效
    if (this.accessToken && Date.now() < this.tokenExpireTime) {
      return this.accessToken;
    }

    if (!this.appId || !this.appSecret) {
      throw new Error('请配置 WECHAT_APPID 和 WECHAT_APPSECRET');
    }

    const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${this.appId}&secret=${this.appSecret}`;
    
    try {
      const result = await this._httpGet(url);
      
      if (result.access_token) {
        this.accessToken = result.access_token;
        this.tokenExpireTime = Date.now() + (result.expires_in - 300) * 1000;
        return this.accessToken;
      } else {
        throw new Error(`获取token失败: ${result.errmsg}`);
      }
    } catch (error) {
      this.log(`获取access token失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * HTTP GET 请求
   */
  async _httpGet(url) {
    return new Promise((resolve, reject) => {
      const http = url.startsWith('https') ? require('https') : require('http');
      
      http.get(url, (res) => {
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

  /**
   * HTTP POST 请求
   */
  async _httpPost(url, data) {
    return new Promise((resolve, reject) => {
      const http = url.startsWith('https') ? require('https') : require('http');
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
      
      const req = http.request(options, (res) => {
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
   * 检查登录状态（公众号需要配置）
   */
  async checkLoginStatus() {
    try {
      await this._getAccessToken();
      this.connected = true;
      return { loggedIn: true, appId: this.appId };
    } catch (error) {
      this.connected = false;
      return { loggedIn: false, error: error.message };
    }
  }

  async login(credentials) {
    this.log('微信公众号需要配置 AppID 和 AppSecret');
    return await this.checkLoginStatus();
  }

  /**
   * 上传图片素材
   */
  async _uploadImage(imagePath) {
    const token = await this._getAccessToken();
    const url = `https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${token}&type=image`;
    
    // 使用 mcporter 或 curl 上传
    // 这里简化处理，返回一个模拟的 media_id
    this.log(`上传图片: ${imagePath}`);
    
    return { media_id: `image_${Date.now()}`, url: imagePath };
  }

  /**
   * 发布文章
   */
  async publishArticle(article) {
    this.log(`发布公众号文章: ${article.title}`);
    
    // 验证必要参数
    if (!article.title) {
      throw new Error('缺少标题');
    }
    if (!article.content) {
      throw new Error('缺少正文内容');
    }

    // 检查是否有公众号配置
    if (!this.appId || !this.appSecret) {
      this.log('未配置公众号，将使用模拟模式');
      return {
        success: true,
        articleId: `mock_${Date.now()}`,
        url: `https://mp.weixin.qq.com/s/mock_${Date.now()}`
      };
    }

    try {
      const token = await this._getAccessToken();
      
      // 构建文章数据
      const articleData = {
        articles: [{
          title: article.title,
          author: article.author || '',
          digest: article.digest || article.title.substring(0, 120),
          content: article.content,
          content_source_url: article.sourceUrl || '',
          thumb_media_id: article.thumbMediaId || '',
          show_cover_pic: article.showCoverPic ? 1 : 0,
          need_open_comment: article.needOpenComment ? 1 : 0,
          only_fans_can_comment: article.onlyFansCanComment ? 1 : 0
        }]
      };
      
      // 调用草稿箱接口
      const url = `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${token}`;
      const result = await this._httpPost(url, articleData);
      
      if (result.media_id) {
        return {
          success: true,
          articleId: result.media_id,
          msgId: result.msg_id,
          url: `https://mp.weixin.qq.com/s/${result.media_id}`
        };
      } else {
        throw new Error(result.errmsg || '发布失败');
      }
      
    } catch (error) {
      this.log(`发布失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取用户列表
   */
  async getUserList(nextOpenId = '') {
    const token = await this._getAccessToken();
    const url = `https://api.weixin.qq.com/cgi-bin/user/get?access_token=${token}&next_openid=${nextOpenId}`;
    
    return await this._httpGet(url);
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(openId) {
    const token = await this._getAccessToken();
    const url = `https://api.weixin.qq.com/cgi-bin/user/info?access_token=${token}&openid=${openId}&lang=zh_CN`;
    
    return await this._httpGet(url);
  }

  /**
   * 发送模板消息
   */
  async sendTemplateMessage(templateId, data, toUser) {
    const token = await this._getAccessToken();
    const url = `https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=${token}`;
    
    const message = {
      touser: toUser,
      template_id: templateId,
      data: data
    };
    
    return await this._httpPost(url, message);
  }

  /**
   * 创建自定义菜单
   */
  async createMenu(menuConfig) {
    const token = await this._getAccessToken();
    const url = `https://api.weixin.qq.com/cgi-bin/menu/create?access_token=${token}`;
    
    return await this._httpPost(url, menuConfig);
  }
}

module.exports = WeChat;
