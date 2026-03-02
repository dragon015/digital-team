/**
 * 视频号平台对接
 */

const Platform = require('../../common/Platform');

class WeixinVideo extends Platform {
  constructor(config) {
    super('weixin_video', config);
    this.api = config.apiEndpoint;
  }

  async login(credentials) {
    this.log('执行视频号登录...');
    this.connected = true;
    return { success: true };
  }

  async publishVideo(video) {
    this.log(`发布视频: ${video.title}`);
    return {
      success: true,
      videoId: `wv_${Date.now()}`,
      url: `https://channels.weixin.qq.com/platform/video/${Date.now()}`
    };
  }

  async getUserInfo(userId) {
    this.log(`获取用户信息: ${userId}`);
    return { userId, nickname: '用户', followers: 0 };
  }
}

module.exports = WeixinVideo;
