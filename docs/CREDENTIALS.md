# 平台凭证获取指南

本文档详细介绍如何获取各社交媒体平台的 API 凭证。

---

## 1. 小红书 (Xiaohongshu)

### 方式：通过 xiaohongshu-mcp

**前置条件：**
- 安装 xiaohongshu-mcp（已包含在项目中）

**获取步骤：**

1. 下载 MCP 可执行文件
   ```
   https://github.com/xpzouying/xiaohongshu-mcp/releases
   ```

2. 首次运行会自动弹出二维码
   ```powershell
   .\xiaohongshu-login.exe
   ```

3. 用小红书 APP 扫码登录

4. 登录成功后，启动 MCP 服务
   ```powershell
   .\xiaohongshu-mcp.exe -port :18060
   ```

**验证：**
```bash
mcporter call xiaohongshu.check_login_status
```

---

## 2. 微信公众号

### 方式：微信公众平台 Open API

**获取步骤：**

1. **注册公众号**
   - 访问：https://mp.weixin.qq.com/
   - 选择类型：订阅号 / 服务号 / 企业号

2. **获取 AppID 和 AppSecret**
   - 登录公众号后台
   - 进入「设置与开发」→ 「基本配置」
   - 记录：
     - `AppID`（应用ID）
     - `AppSecret`（应用密钥）

3. **配置 IP 白名单**
   - 在基本配置中添加服务器 IP

4. **设置环境变量**
   ```bash
   set WECHAT_APPID=你的AppID
   set WECHAT_APPSECRET=你的AppSecret
   ```

**权限要求：**
- 素材管理
- 草稿箱权限
- 菜单管理

---

## 3. 微博 (Weibo)

### 方式：微博开放平台

**获取步骤：**

1. **注册开发者**
   - 访问：https://open.weibo.com/
   - 完成开发者认证（个人/企业）

2. **创建应用**
   - 进入「我的应用」→ 「创建应用」
   - 选择类型：网页应用 / 移动应用

3. **获取凭证**
   - 进入应用详情 → 「应用信息」
   - 记录：
     - `App Key`
     - `App Secret`

4. **获取 Access Token**
   - 需要通过 OAuth2.0 授权获取
   - 或者使用测试账号的 token

**环境变量：**
```bash
set WEIBO_APPKEY=你的AppKey
set WEIBO_APPSECRET=你的AppSecret
set WEIBO_TOKEN=获取的AccessToken
```

---

## 4. 抖音 (Douyin)

### 方式：抖音开放平台

**获取步骤：**

1. **注册开发者**
   - 访问：https://open.douyin.com/
   - 完成个人/企业认证

2. **创建应用**
   - 「应用管理」→「创建应用」
   - 选择类型

3. **获取凭证**
   - 进入应用 → 「开发配置」
   - 记录：
     - `Client Key`
     - `Client Secret`

4. **申请权限**
   - 视频上传
   - 用户信息
   - 内容发布

**环境变量：**
```bash
set DOUYIN_CLIENT_KEY=你的ClientKey
set DOUYIN_CLIENT_SECRET=你的ClientSecret
```

---

## 5. B站 (Bilibili)

### 方式：B站 Cookie

**获取步骤：**

1. **登录 B站**
   - 访问：https://www.bilibili.com/
   - 登录账号

2. **获取 Cookie**
   - 按 F12 打开开发者工具
   - 切换到 Network 标签
   - 刷新页面，点击任意请求
   - 复制 Request Headers 中的 `Cookie`

3. **提取关键字段**
   需要以下字段：
   - `SESSDATA`
   - `bili_jct`
   - `DedeUserID`

**环境变量：**
```bash
set BILIBILI_COOKIE=完整的Cookie字符串
```

---

## 6. 微信消息 (WeChat PC)

### 方式：wechat-mcp

**获取步骤：**

1. **安装依赖**
   ```bash
   pip install -r requirements.txt
   ```

2. **确保微信 PC 版已安装**

3. **运行监控**
   ```bash
   python run_monitor.py
   ```

4. **微信扫码登录**

**功能：**
- 自动回复
- 消息监听
- 发送消息/图片

---

## 快速配置脚本

```powershell
# 配置所有环境变量
$env:WECHAT_APPID = "your_appid"
$env:WECHAT_APPSECRET = "your_appsecret"
$env:WEIBO_APPKEY = "your_appkey"
$env:WEIBO_APPSECRET = "your_appsecret"
$env:WEIBO_TOKEN = "your_token"
$env:DOUYIN_CLIENT_KEY = "your_client_key"
$env:DOUYIN_CLIENT_SECRET = "your_client_secret"
$env:BILIBILI_COOKIE = "your_cookie"

# 验证配置
node test-platforms.js
```

---

## 凭证安全建议

1. **不要提交到 Git**
   - 使用 `.env` 文件
   - 添加到 `.gitignore`

2. **定期更换**
   - Access Token 有有效期
   - 定期刷新

3. **控制权限**
   - 申请最小必要权限
   - 分离测试/生产环境

---

*最后更新: 2026-03-02*
