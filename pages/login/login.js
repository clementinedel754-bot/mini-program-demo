/**
 * 登录页面
 * 使用微信最新头像昵称填写组件（open-type="chooseAvatar" + type="nickname"）
 * 流程：获取头像昵称 → wx.login 获取 code → 后端换取 openid → 持久化登录态
 */
var app = getApp();

Page({
  data: {
    avatarUrl: '',       // 用户头像临时路径 / 云端路径
    nickname: '',        // 用户昵称
    canLogin: false,     // 是否可以点击登录（头像和昵称都填写后启用）
    logging: false,      // 登录中
    loginCode: ''        // wx.login 返回的 code（调试用）
  },

  onLoad: function () {
    // 检查是否已有登录信息
    var userInfo = wx.getStorageSync('user_info');
    if (userInfo && userInfo.nickname) {
      this.setData({
        avatarUrl: userInfo.avatarUrl || '',
        nickname: userInfo.nickname || '',
        canLogin: true
      });
    }
  },

  /**
   * 选择头像（最新 API：button open-type="chooseAvatar"）
   */
  onChooseAvatar: function (e) {
    var avatarUrl = e.detail.avatarUrl;
    this.setData({ avatarUrl: avatarUrl });
    this.checkCanLogin();
  },

  /**
   * 昵称输入完成（最新 API：input type="nickname"）
   * 微信键盘上方会自动弹出用户昵称候选
   */
  onNicknameInput: function (e) {
    var nickname = e.detail.value;
    this.setData({ nickname: nickname });
    this.checkCanLogin();
  },

  /**
   * 昵称输入框失去焦点时确认昵称
   */
  onNicknameBlur: function (e) {
    var nickname = e.detail.value;
    if (nickname && nickname.trim()) {
      this.setData({ nickname: nickname.trim() });
      this.checkCanLogin();
    }
  },

  /**
   * 检查是否可以登录
   */
  checkCanLogin: function () {
    var canLogin = !!(this.data.avatarUrl && this.data.nickname && this.data.nickname.trim());
    if (this.data.canLogin !== canLogin) {
      this.setData({ canLogin: canLogin });
    }
  },

  /**
   * 点击登录按钮
   */
  onLogin: function () {
    var self = this;
    if (!self.data.canLogin || self.data.logging) {
      return;
    }

    self.setData({ logging: true });

    // Step 1: wx.login 获取临时 code
    wx.login({
      success: function (loginRes) {
        if (loginRes.code) {
          var code = loginRes.code;
          self.setData({ loginCode: code });

          // Step 2: 将 code + 用户信息发送到后端换取 openid
          self.code2Session(code);
        } else {
          self.handleLoginError('微信登录失败，请重试');
        }
      },
      fail: function () {
        self.handleLoginError('微信登录失败，请检查网络');
      }
    });
  },

  /**
   * 将 code 发送到后端换取 openid / session_key
   * 后端需要调用 https://api.weixin.qq.com/sns/jscode2session
   *
   * 如果使用微信云开发，可以直接用云函数，无需自建后端
   */
  code2Session: function (code) {
    var self = this;

    // ================================================================
    // 方案一：自建后端（替换为你的后端 URL）
    // ================================================================
    // wx.request({
    //   url: 'https://your-server.com/api/login',
    //   method: 'POST',
    //   data: { code: code },
    //   success: function (res) {
    //     if (res.data && res.data.openid) {
    //       self.saveLoginState(res.data);
    //     } else {
    //       self.handleLoginError('服务器返回异常');
    //     }
    //   },
    //   fail: function () {
    //     self.handleLoginError('连接服务器失败');
    //   }
    // });

    // ================================================================
    // 方案二：微信云开发（推荐，无需自建后端）
    // 先在 app.js 中初始化云开发 wx.cloud.init({ env: '你的环境ID' })
    // 然后创建一个名为 'login' 的云函数
    // ================================================================
    // wx.cloud.callFunction({
    //   name: 'login',
    //   data: { code: code },
    //   success: function (res) {
    //     if (res.result && res.result.openid) {
    //       self.saveLoginState(res.result);
    //     } else {
    //       self.handleLoginError('云函数返回异常');
    //     }
    //   },
    //   fail: function () {
    //     self.handleLoginError('云函数调用失败');
    //   }
    // });

    // ================================================================
    // 临时方案：无后端时直接用 code 作为简易标识（仅用于本地模拟评论系统）
    // 生产环境务必替换为真实的后端 code2Session 调用
    // ================================================================
    var mockOpenid = 'demo_' + code.substring(0, 12);
    self.saveLoginState({
      openid: mockOpenid,
      session_key: ''
    });
  },

  /**
   * 保存登录态到本地存储
   */
  saveLoginState: function (serverData) {
    var self = this;
    var avatarUrl = self.data.avatarUrl;
    var nickname = self.data.nickname.trim();

    // 1. 保存用户信息到本地
    var userInfo = {
      avatarUrl: avatarUrl,
      nickname: nickname,
      openid: serverData.openid || '',
      loginTime: Date.now()
    };
    wx.setStorageSync('user_info', userInfo);
    wx.setStorageSync('user_nickname', nickname);

    // 2. 标记已登录
    wx.setStorageSync('is_logged_in', true);

    // 3. 更新全局状态
    app.globalData.userInfo = userInfo;
    app.globalData.isLoggedIn = true;

    // 4. 如果头像为临时路径，持久化保存到本地
    if (avatarUrl && avatarUrl.startsWith('http://tmp/')) {
      self.saveAvatarToLocal(avatarUrl, function (savedPath) {
        if (savedPath) {
          userInfo.avatarUrl = savedPath;
          wx.setStorageSync('user_info', userInfo);
          app.globalData.userInfo = userInfo;
        }
        self.loginSuccess();
      });
    } else {
      self.loginSuccess();
    }
  },

  /**
   * 将临时头像保存到本地持久化路径
   */
  saveAvatarToLocal: function (tempPath, callback) {
    var fs = wx.getFileSystemManager();
    var savedPath = wx.env.USER_DATA_PATH + '/avatar_' + Date.now() + '.png';
    try {
      fs.copyFileSync(tempPath, savedPath);
      callback(savedPath);
    } catch (e) {
      console.warn('头像保存失败，使用临时路径:', e);
      callback(tempPath);
    }
  },

  /**
   * 登录成功
   */
  loginSuccess: function () {
    var self = this;
    self.setData({ logging: false });

    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500
    });

    // 返回到上一页
    setTimeout(function () {
      wx.navigateBack({
        delta: 1,
        fail: function () {
          // 如果没有上一页，跳转到首页
          wx.switchTab({ url: '/pages/index/index' });
        }
      });
    }, 1500);
  },

  /**
   * 登录失败处理
   */
  handleLoginError: function (msg) {
    this.setData({ logging: false });
    wx.showToast({
      title: msg,
      icon: 'none',
      duration: 2000
    });
  },

  /**
   * 跳过登录（以游客身份使用）
   */
  onSkip: function () {
    wx.navigateBack({
      delta: 1,
      fail: function () {
        wx.switchTab({ url: '/pages/index/index' });
      }
    });
  }
});
