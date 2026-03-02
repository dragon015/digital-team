/**
 * 小红书平台测试 - 简化版
 */

const XiaoHongShu = require('./src/platforms/xiaohongshu');

async function test() {
  console.log('=== 小红书平台测试 ===\n');
  
  const xhs = new XiaoHongShu({
    name: '小红书',
    apiEndpoint: 'https://api.xiaohongshu.com'
  });

  try {
    // 1. 检查登录状态
    console.log('1. 检查登录状态...');
    const loginStatus = await xhs.checkLoginStatus();
    console.log('   登录状态:', loginStatus);
    console.log('   是否已登录:', xhs.connected ? '✅ 是' : '❌ 否');
    console.log('');

    // 2. 搜索测试
    console.log('2. 搜索测试...');
    const searchResult = await xhs.searchFeeds('测试');
    console.log('   搜索结果数量:', searchResult?.data?.length || 0);
    console.log('');

    console.log('✅ API集成测试通过！');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

test();
