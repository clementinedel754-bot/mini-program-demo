/**
 * 关于页面
 */
var app = getApp();

Page({
  data: {
    nickname: '',
    userAvatar: '',
    userNickname: '',
    isLoggedIn: false,
    showDonation: false
  },

  onLoad: function () {
    var nickname = wx.getStorageSync('user_nickname') || '匿名乐迷';
    this.setData({ nickname: nickname });
    this.loadUserInfo();
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
    // 每次显示时刷新登录状态
    this.loadUserInfo();
  },

  /**
   * 加载用户登录信息
   */
  loadUserInfo: function () {
    var userInfo = app.globalData.userInfo || wx.getStorageSync('user_info') || {};
    this.setData({
      userAvatar: userInfo.avatarUrl || '',
      userNickname: userInfo.nickname || '',
      isLoggedIn: !!(app.globalData.isLoggedIn || wx.getStorageSync('is_logged_in'))
    });
  },

  /**
   * 跳转登录页
   */
  onGoLogin: function () {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  /**
   * 昵称输入
   */
  onNicknameInput: function (e) {
    this.setData({ nickname: e.detail.value });
  },

  /**
   * 保存昵称
   */
  onSaveNickname: function () {
    var nickname = this.data.nickname.trim();
    if (!nickname) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' });
      return;
    }
    wx.setStorageSync('user_nickname', nickname);
    wx.showToast({ title: '昵称已保存', icon: 'success' });
  },

  onShowDonation: function () {
    this.setData({ showDonation: true });
  },

  onHideDonation: function () {
    this.setData({ showDonation: false });
  },

  stopPropagation: function () {}
});
