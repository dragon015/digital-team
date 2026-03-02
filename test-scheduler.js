/**
 * 任务调度系统测试
 */

const TaskManager = require('./src/tasks/TaskManager');

async function test() {
  console.log('=== 任务调度系统测试 ===\n');
  
  // 创建任务管理器
  const taskManager = new TaskManager({
    maxConcurrent: 2,
    retryTimes: 2,
    maxHistory: 50
  });

  // 注册任务类型
  taskManager.registerTaskType('publish', async (data) => {
    console.log(`[发布任务] 发布到 ${data.platform}: ${data.title}`);
    
    // 调用 MCP 发布
    const { execSync } = require('child_process');
    
    if (data.platform === 'xiaohongshu') {
      const cmd = `mcporter call xiaohongshu.publish_content title="${data.title}" content="${data.content}" images="${data.images?.[0] || ''}" tags="${data.tags?.join(',') || ''}"`;
      console.log(`   执行: ${cmd}`);
      // 简化测试，实际会调用
    }
    
    return { success: true, id: `post_${Date.now()}` };
  });
  
  taskManager.registerTaskType('collect', async (data) => {
    console.log(`[采集任务] 从 ${data.platform} 采集: ${data.keyword}`);
    
    // 调用 MCP 搜索
    const { execSync } = require('child_process');
    const result = execSync('mcporter call xiaohongshu.list_feeds', {
      encoding: 'utf8',
      timeout: 10000,
      windowsHide: true
    });
    
    console.log(`   采集结果: ${result.substring(0, 100)}...`);
    return { success: true, count: 35 };
  });
  
  taskManager.registerTaskType('report', async (data) => {
    console.log(`[报告任务] 生成 ${data.type} 报告`);
    return { success: true, reportId: `report_${Date.now()}` };
  });

  // 测试1: 立即执行任务
  console.log('测试1: 立即执行发布任务');
  const taskId1 = await taskManager.createTask('publish', {
    platform: 'xiaohongshu',
    title: '测试标题',
    content: '这是测试内容',
    images: ['/path/to/image.jpg'],
    tags: ['测试']
  });
  console.log(`   任务ID: ${taskId1}\n`);

  // 测试2: 立即执行采集任务
  console.log('测试2: 立即执行采集任务');
  const taskId2 = await taskManager.createTask('collect', {
    platform: 'xiaohongshu',
    keyword: 'AI',
    limit: 10
  });
  console.log(`   任务ID: ${taskId2}\n`);

  // 测试3: 添加定时任务（每分钟执行）
  console.log('测试3: 添加定时任务（每分钟）');
  taskManager.addCronTask(
    'test-cron',
    'every-minute',
    async () => {
      console.log('[定时任务] 这是一个定时任务被执行了！');
    },
    {
      onSuccess: () => console.log('[定时任务] 执行成功'),
      onError: (e) => console.error('[定时任务] 执行失败', e)
    }
  );
  console.log('   定时任务已添加\n');

  // 等待任务完成
  await new Promise(resolve => setTimeout(resolve, 3000));

  // 查看状态
  console.log('--- 任务状态 ---');
  const status = taskManager.getStatus();
  console.log(JSON.stringify(status, null, 2));

  // 查看历史
  console.log('\n--- 任务历史 ---');
  const history = taskManager.getHistory(5);
  history.forEach(h => {
    console.log(`  ${h.id} | ${h.type} | ${h.status} | ${h.completedAt}`);
  });

  // 停止定时任务
  console.log('\n停止定时任务...');
  taskManager.stop();
  
  console.log('\n✅ 测试完成！');
}

test().catch(console.error);
