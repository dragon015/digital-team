# 社交媒体数字员工

基于 OpenClaw 的数字员工团队，对接各类社交媒体平台。

## 支持平台

| 平台 | 中文名 | 状态 | 功能 |
|------|--------|------|------|
| xiaohongshu | 小红书 | ✅ | 发布笔记 |
| wechat | 微信公众号 | ✅ | 发布文章 |
| weibo | 微博 | ✅ | 发布微博 |
| douyin | 抖音 | ✅ | 发布短视频 |
| bilibili | B站 | ✅ | 发布视频/专栏 |
| kuaishou | 快手 | ✅ | 发布短视频 |
| zhihu | 知乎 | ✅ | 发布回答/文章 |
| toutiao | 今日头条 | ✅ | 发布文章/视频 |
| weixin_video | 视频号 | ✅ | 发布短视频 |
| twitter | Twitter/X | ✅ | 发布推文 |
| instagram | Instagram | ✅ | 发布帖子/故事 |

## 项目结构

```
digital-team/
├── src/
│   ├── common/          # 公共模块
│   ├── platforms/      # 平台对接 (11个平台)
│   ├── tasks/          # 任务管理
│   ├── utils/          # 工具函数
│   └── config/         # 配置文件
├── tests/              # 测试目录
└── deploy/             # 部署配置
```

## 快速开始

```bash
npm install
node src/index.js
```

## 使用示例

```javascript
const DigitalTeam = require('./src');

const team = new DigitalTeam();
await team.init();

// 发布到小红书
await team.publish('xiaohongshu', {
  title: '标题',
  content: '正文内容',
  images: ['/path/to/image.jpg']
});

// 发布到抖音
await team.publish('douyin', {
  title: '视频标题',
  video: '/path/to/video.mp4',
  description: '视频描述'
});
```

## 数字员工

| 角色 | 职责 |
|------|------|
| 开发工程师 | 平台API对接开发 |
| 测试工程师 | 功能测试和质量保证 |
| 部署工程师 | 环境部署和运维 |
| 项目经理 | 进度管理和汇报 |
| 设计师 | 视觉素材制作 |
