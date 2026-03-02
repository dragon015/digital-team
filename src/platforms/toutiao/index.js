/**
 * 今日头条平台对接
 */

const Platform = require('../../common/Platform');

class Toutiao extends Platform {
  constructor(config) {
    super('toutiao', config);
    this.api = config.apiEndpoint;
  }

  async login(credentials) {
    this.log('执行头条登录...');
    this.connected = true;
    return { success: true };
  }

  async publishArticle(article) {
    this.log(`发布文章: ${article.title}`);
    return {
      success: true,
      articleId: `tt_${Date.now()}`,
      url: `https://www.toutiao.com/a${Date.now()}`
    };
  }

  async publishVideo(video) {
    this.log(`发布视频: ${video.title}`);
    return {
      success: true,
      videoId: `tt_video_${Date.now()}`,
      url: `https://www.toutiao.com/video/${Date.now()}`
    };
  }

  async getUserInfo(userId) {
    this.log(`获取用户信息: ${userId}`);
    return { userId, nickname: '用户', followers: 0 };
  }
}

module.exports = Toutiao;
