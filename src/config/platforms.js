/**
 * 平台配置
 * 各社交媒体平台的API配置
 */

module.exports = {
  platforms: {
    xiaohongshu: {
      name: '小红书',
      nameEn: 'XiaoHongShu',
      apiEndpoint: 'https://api.xiaohongshu.com',
      timeout: 30000,
      retry: 3,
      auth: {
        cookie: process.env.XHS_COOKIE || '',
        token: process.env.XHS_TOKEN || ''
      }
    },
    wechat: {
      name: '微信公众号',
      nameEn: 'WeChat',
      apiEndpoint: 'https://api.weixin.qq.com',
      timeout: 30000,
      retry: 3,
      auth: {
        appId: process.env.WECHAT_APPID || '',
        appSecret: process.env.WECHAT_APPSECRET || '',
        accessToken: ''
      }
    },
    weibo: {
      name: '微博',
      nameEn: 'WeiBo',
      apiEndpoint: 'https://api.weibo.com',
      timeout: 30000,
      retry: 3,
      auth: {
        appKey: process.env.WEIBO_APPKEY || '',
        appSecret: process.env.WEIBO_APPSECRET || '',
        accessToken: process.env.WEIBO_TOKEN || ''
      }
    },
    douyin: {
      name: '抖音',
      nameEn: 'DouYin',
      apiEndpoint: 'https://open.douyin.com',
      timeout: 30000,
      retry: 3,
      auth: {
        clientKey: process.env.DOUYIN_CLIENT_KEY || '',
        clientSecret: process.env.DOUYIN_CLIENT_SECRET || '',
        accessToken: ''
      }
    },
    bilibili: {
      name: 'B站',
      nameEn: 'Bilibili',
      apiEndpoint: 'https://api.bilibili.com',
      timeout: 30000,
      retry: 3,
      auth: {
        cookie: process.env.BILIBILI_COOKIE || '',
        accessToken: ''
      }
    },
    kuaishou: {
      name: '快手',
      nameEn: 'Kuaishou',
      apiEndpoint: 'https://api.kuaishou.com',
      timeout: 30000,
      retry: 3,
      auth: {
        appId: process.env.KUAISHOU_APPID || '',
        appSecret: process.env.KUAISHOU_APPSECRET || ''
      }
    },
    zhihu: {
      name: '知乎',
      nameEn: 'Zhihu',
      apiEndpoint: 'https://api.zhihu.com',
      timeout: 30000,
      retry: 3,
      auth: {
        cookie: process.env.ZHIHU_COOKIE || '',
        accessToken: ''
      }
    },
    toutiao: {
      name: '今日头条',
      nameEn: 'Toutiao',
      apiEndpoint: 'https://api.toutiao.com',
      timeout: 30000,
      retry: 3,
      auth: {
        appId: process.env.TOUTIAO_APPID || '',
        appSecret: process.env.TOUTIAO_APPSECRET || ''
      }
    },
    weixin_video: {
      name: '视频号',
      nameEn: 'Weixin Video',
      apiEndpoint: 'https://api.weixin.qq.com',
      timeout: 30000,
      retry: 3,
      auth: {
        appId: process.env.WX_VIDEO_APPID || '',
        appSecret: process.env.WX_VIDEO_APPSECRET || ''
      }
    },
    twitter: {
      name: 'Twitter/X',
      nameEn: 'Twitter',
      apiEndpoint: 'https://api.twitter.com',
      timeout: 30000,
      retry: 3,
      auth: {
        apiKey: process.env.TWITTER_API_KEY || '',
        apiSecret: process.env.TWITTER_API_SECRET || '',
        accessToken: process.env.TWITTER_TOKEN || ''
      }
    },
    instagram: {
      name: 'Instagram',
      nameEn: 'Instagram',
      apiEndpoint: 'https://graph.instagram.com',
      timeout: 30000,
      retry: 3,
      auth: {
        appId: process.env.INSTAGRAM_APPID || '',
        appSecret: process.env.INSTAGRAM_APPSECRET || '',
        accessToken: process.env.INSTAGRAM_TOKEN || ''
      }
    }
  },
  
  // 通用配置
  common: {
    maxContentLength: 2000,
    maxTitleLength: 100,
    supportedMedia: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4'],
    uploadMaxSize: 100 * 1024 * 1024 // 100MB
  }
};
