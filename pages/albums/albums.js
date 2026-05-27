/**
 * 专辑列表页
 * 展示所有录音室专辑卡片
 */
var songsData = require('../../utils/songsData.js');

Page({
  data: {
    albums: []
  },

  onLoad: function () {
    this.setData({
      albums: songsData.albums
    });
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  /**
   * 点击专辑卡片，进入专辑详情
   */
  onAlbumTap: function (e) {
    var albumId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/album-detail/album-detail?id=' + albumId
    });
  }
});
