/**
 * Instagram 平台对接
 */

const Platform = require('../../common/Platform');

class Instagram extends Platform {
  constructor(config) {
    super('instagram', config);
    this.api = config.apiEndpoint;
  }

  async login(credentials) {
    this.log('执行Instagram登录...');
    this.connected = true;
    return { success: true };
  }

  async publishPost(post) {
    this.log(`发布帖子: ${post.caption?.substring(0, 30)}...`);
    return {
      success: true,
      postId: `ig_${Date.now()}`,
      url: `https://www.instagram.com/p/${Date.now()}`
    };
  }

  async publishStory(story) {
    this.log(`发布故事: ${story.type}`);
    return {
      success: true,
      storyId: `ig_story_${Date.now()}`
    };
  }

  async getUserInfo(userId) {
    this.log(`获取用户信息: ${userId}`);
    return { userId, nickname: '用户', followers: 0 };
  }
}

module.exports = Instagram;
