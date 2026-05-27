/**
 * Lana Del Rey 歌曲打分与推荐小程序
 * 应用入口文件
 */
App({
  onLaunch: function () {
    // 初始化本地存储
    this.initStorage();
    // 恢复登录态
    this.restoreLoginState();
    // 获取系统信息用于适配
    var systemInfo = wx.getSystemInfoSync();
    this.globalData.systemInfo = systemInfo;
    this.globalData.statusBarHeight = systemInfo.statusBarHeight;
    this.globalData.screenWidth = systemInfo.screenWidth;
    this.globalData.screenHeight = systemInfo.screenHeight;
  },

  /**
   * 初始化本地存储数据结构
   */
  initStorage: function () {
    // 初始化评分存储 { songId: { rating: number, comment: string, timestamp: number } }
    var ratings = wx.getStorageSync('song_ratings');
    if (!ratings) {
      wx.setStorageSync('song_ratings', {});
    }

    // 初始化评论存储 { songId: [{ nickname: string, comment: string, timestamp: number }] }
    var comments = wx.getStorageSync('song_comments');
    if (!comments) {
      wx.setStorageSync('song_comments', {});
    }

    // 初始化用户昵称
    var nickname = wx.getStorageSync('user_nickname');
    if (!nickname) {
      wx.setStorageSync('user_nickname', '匿名乐迷');
    }

    // 初始化评分计数和总分（用于计算平均分）
    // { songId: { totalRating: number, count: number } }
    // 注意：这里统计的是当前用户的历史评分，平均分是从所有用户的评论中计算的
    var ratingStats = wx.getStorageSync('rating_stats');
    if (!ratingStats) {
      wx.setStorageSync('rating_stats', {});
    }
  },

  globalData: {
    systemInfo: null,
    statusBarHeight: 0,
    screenWidth: 375,
    screenHeight: 667,
    // 登录态
    isLoggedIn: false,
    userInfo: null       // { avatarUrl, nickname, openid, loginTime }
  },

  /**
   * 持久化恢复登录态：用户下次打开小程序自动登录
   */
  restoreLoginState: function () {
    var isLoggedIn = wx.getStorageSync('is_logged_in');
    var userInfo = wx.getStorageSync('user_info');

    if (isLoggedIn && userInfo && userInfo.nickname) {
      this.globalData.isLoggedIn = true;
      this.globalData.userInfo = userInfo;
      wx.setStorageSync('user_nickname', userInfo.nickname);
    } else {
      this.globalData.isLoggedIn = false;
      this.globalData.userInfo = null;
    }
  },

  /**
   * 检查登录态，未登录则跳转登录页
   * @param {function} callback - 登录成功后执行的回调
   */
  checkLogin: function (callback) {
    if (this.globalData.isLoggedIn && this.globalData.userInfo) {
      if (callback) callback();
      return true;
    }
    wx.navigateTo({
      url: '/pages/login/login'
    });
    return false;
  }
});
