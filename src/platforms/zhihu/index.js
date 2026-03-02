/**
 * 知乎平台对接
 */

const Platform = require('../../common/Platform');

class Zhihu extends Platform {
  constructor(config) {
    super('zhihu', config);
    this.api = config.apiEndpoint;
  }

  async login(credentials) {
    this.log('执行知乎登录...');
    this.connected = true;
    return { success: true };
  }

  async publishAnswer(answer) {
    this.log(`发布回答: ${answer.question}`);
    return {
      success: true,
      answerId: `zh_${Date.now()}`,
      url: `https://www.zhihu.com/question/${Date.now()}`
    };
  }

  async publishArticle(article) {
    this.log(`发布文章: ${article.title}`);
    return {
      success: true,
      articleId: `zh_article_${Date.now()}`,
      url: `https://zhuanlan.zhihu.com/p/${Date.now()}`
    };
  }

  async getUserInfo(userId) {
    this.log(`获取用户信息: ${userId}`);
    return { userId, nickname: '用户', followers: 0 };
  }
}

module.exports = Zhihu;
