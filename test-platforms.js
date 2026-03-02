/**
 * 平台适配器测试
 */

const XiaoHongShu = require('./src/platforms/xiaohongshu');
const WeChat = require('./src/platforms/wechat');
const WeiBo = require('./src/platforms/weibo');
const DouYin = require('./src/platforms/douyin');
const Bilibili = require('./src/platforms/bilibili');

async function test() {
  console.log('=== 数字员工平台适配器测试 ===\n');
  
  // 测试1: 小红书
  console.log('【1】小红书平台');
  const xhs = new XiaoHongShu({});
  const xhsStatus = await xhs.checkLoginStatus();
  console.log(`   登录状态: ${xhs.connected ? '✅ 已登录' : '❌ 未登录'}`);
  console.log(`   数据: ${JSON.stringify(xhsStatus).substring(0, 50)}...\n`);
  
  // 测试2: 微信公众号
  console.log('【2】微信公众号平台');
  const wechat = new WeChat({
    auth: {
      appId: process.env.WECHAT_APPID || '',
      appSecret: process.env.WECHAT_APPSECRET || ''
    }
  });
  const wechatStatus = await wechat.checkLoginStatus();
  console.log(`   登录状态: ${wechat.connected ? '✅ 已登录' : '❌ 未登录'}`);
  console.log(`   说明: ${wechatStatus.error || '需要配置公众号凭证'}\n`);
  
  // 测试3: 微博
  console.log('【3】微博平台');
  const weibo = new WeiBo({
    auth: {
      appKey: process.env.WEIBO_APPKEY || '',
      appSecret: process.env.WEIBO_APPSECRET || '',
      accessToken: process.env.WEIBO_TOKEN || ''
    }
  });
  const weiboStatus = await weibo.checkLoginStatus();
  console.log(`   登录状态: ${weiboStatus.loggedIn ? '✅ 已登录' : '⚠️ 未登录'}`);
  console.log(`   说明: ${weiboStatus.error || '需要配置 WEIBO_TOKEN'}\n`);
  
  // 测试4: 抖音
  console.log('【4】抖音平台');
  const douyin = new DouYin({
    auth: {
      clientKey: process.env.DOUYIN_CLIENT_KEY || '',
      clientSecret: process.env.DOUYIN_CLIENT_SECRET || ''
    }
  });
  const douyinStatus = await douyin.checkLoginStatus();
  console.log(`   登录状态: ${douyinStatus.loggedIn ? '✅ 已登录' : '⚠️ 未登录'}`);
  console.log(`   说明: ${douyinStatus.error || '需要配置抖音开放平台凭证'}\n`);
  
  // 测试5: B站
  console.log('【5】B站平台');
  const bilibili = new Bilibili({
    auth: {
      cookie: process.env.BILIBILI_COOKIE || ''
    }
  });
  const bilibiliStatus = await bilibili.checkLoginStatus();
  console.log(`   登录状态: ${bilibiliStatus.loggedIn ? '✅ 已登录' : '⚠️ 未登录'}`);
  console.log(`   用户: ${bilibiliStatus.uname || 'N/A'}`);
  console.log(`   说明: ${bilibiliStatus.error || '需要配置 BILIBILI_COOKIE'}\n`);
  
  console.log('=== 测试完成 ===');
  console.log('\n📝 平台功能支持:');
  console.log('   • 小红书: 发布笔记、搜索、点赞、收藏 (MCP)');
  console.log('   • 微信公众号: 发布文章、模板消息 (API)');
  console.log('   • 微博: 发布微博、点赞、评论 (API)');
  console.log('   • 抖音: 发布视频、搜索 (API)');
  console.log('   • B站: 发布视频/专栏、投币、收藏 (API)');
}

test().catch(console.error);
