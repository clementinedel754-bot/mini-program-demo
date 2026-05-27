/**
 * 微信小程序后端登录示例
 * =================================
 * 提供两种方案：
 *   方案一：Node.js Express 自建后端
 *   方案二：微信云开发云函数（推荐，无需服务器）
 *
 * 使用前请替换 AppID 和 AppSecret
 */

// ================================================================
// 🔑 微信小程序 AppID 和 AppSecret（从微信公众平台获取）
// ================================================================
const WX_APPID = 'wxbd1e93672aacac64';   // 替换为你的 AppID
const WX_SECRET = 'YOUR_APP_SECRET_HERE'; // 替换为你的 AppSecret
// ================================================================


// ═══════════════════════════════════════════════════════════════
// 方案一：Node.js Express 自建后端
// ═══════════════════════════════════════════════════════════════
// 使用方式：
//   1. npm install express axios
//   2. node code2session.js
//   3. 服务运行在 http://localhost:3000
//   4. 在小程序 login.js 中修改 code2Session 方法的 URL 指向此服务

const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

/**
 * POST /api/login
 * 接收小程序传来的 code，调用微信接口换取 openid 和 session_key
 *
 * 请求体：{ code: "小程序wx.login返回的code" }
 * 响应体：{ openid, session_key, unionid(可选) }
 */
app.post('/api/login', async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: '缺少 code 参数' });
  }

  try {
    // 调用微信 code2Session 接口
    const response = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: WX_APPID,
        secret: WX_SECRET,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });

    const wxData = response.data;

    // 检查微信接口是否返回错误
    if (wxData.errcode) {
      console.error('[微信API错误]', wxData.errmsg);
      return res.status(500).json({
        error: '微信登录失败: ' + wxData.errmsg
      });
    }

    // 登录成功，返回 openid 和 session_key
    // ⚠️ 生产环境：session_key 不应直接返回给前端
    // 应该生成自定义登录态（如 JWT token）代替
    const { openid, session_key, unionid } = wxData;

    console.log('[登录成功] openid:', openid);

    // 推荐做法：生成自定义 token 返回给小程序
    // const token = generateToken(openid); // 自行实现 JWT 签发
    // 将 openid + session_key + token 存入 Redis/数据库

    res.json({
      openid: openid,
      session_key: session_key,
      unionid: unionid || '',
      // token: token  // 推荐：使用自定义 token 代替直接返回 session_key
    });

  } catch (error) {
    console.error('[服务器错误]', error.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 启动服务
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`[登录服务] 运行在 http://localhost:${PORT}`);
  console.log(`[登录服务] POST /api/login`);
});


// ═══════════════════════════════════════════════════════════════
// 方案二：微信云开发云函数（推荐，无需自建服务器）
// ═══════════════════════════════════════════════════════════════
// 使用方式：
//   1. 在微信开发者工具中开通云开发
//   2. 在 app.js 中初始化：wx.cloud.init({ env: '你的环境ID' })
//   3. 创建一个名为 'login' 的云函数，将以下代码放入 index.js
//   4. 云函数自动获取当前用户的 OPENID，无需传 code

// === 云函数 login/index.js ===
//
// exports.main = async (event, context) => {
//   const wxContext = cloud.getWXContext();
//
//   return {
//     openid: wxContext.OPENID,
//     appid: wxContext.APPID,
//     unionid: wxContext.UNIONID,
//   };
// };
//
// === 云函数 package.json ===
// {
//   "name": "login",
//   "version": "1.0.0",
//   "dependencies": {
//     "wx-server-sdk": "latest"
//   }
// }
//
// === app.js 中初始化云开发 ===
// App({
//   onLaunch: function () {
//     wx.cloud.init({
//       env: '你的云环境ID',  // 从云开发控制台获取
//       traceUser: true
//     });
//   }
// });
//
// === 小程序端调用 ===
// wx.cloud.callFunction({
//   name: 'login',
//   success: function (res) {
//     console.log('openid:', res.result.openid);
//     // 保存登录信息...
//   },
//   fail: console.error
// });


module.exports = app;
