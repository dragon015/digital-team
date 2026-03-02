/**
 * 平台工厂
 * 根据平台名称创建对应的实例
 */

const XiaoHongShu = require('./xiaohongshu');
const WeChat = require('./wechat');
const WeiBo = require('./weibo');
const DouYin = require('./douyin');
const Bilibili = require('./bilibili');
const Kuaishou = require('./kuaishou');
const Zhihu = require('./zhihu');
const Toutiao = require('./toutiao');
const WeixinVideo = require('./weixin_video');
const Twitter = require('./twitter');
const Instagram = require('./instagram');

class PlatformFactory {
  static create(name, config) {
    switch (name.toLowerCase()) {
      case 'xiaohongshu':
      case 'xhs':
        return new XiaoHongShu(config);
      case 'wechat':
      case 'weixin':
        return new WeChat(config);
      case 'weibo':
        return new WeiBo(config);
      case 'douyin':
        return new DouYin(config);
      case 'bilibili':
      case 'bili':
        return new Bilibili(config);
      case 'kuaishou':
      case 'ks':
        return new Kuaishou(config);
      case 'zhihu':
        return new Zhihu(config);
      case 'toutiao':
      case '头条':
        return new Toutiao(config);
      case 'weixin_video':
      case '视频号':
        return new WeixinVideo(config);
      case 'twitter':
      case 'x':
        return new Twitter(config);
      case 'instagram':
      case 'ig':
        return new Instagram(config);
      default:
        throw new Error(`不支持的平台: ${name}`);
    }
  }

  static getSupportedPlatforms() {
    return [
      'xiaohongshu',  // 小红书
      'wechat',       // 微信/公众号
      'weibo',        // 微博
      'douyin',       // 抖音
      'bilibili',     // B站
      'kuaishou',     // 快手
      'zhihu',        // 知乎
      'toutiao',      // 今日头条
      'weixin_video', // 视频号
      'twitter',      // Twitter/X
      'instagram'     // Instagram
    ];
  }
}

module.exports = PlatformFactory;
