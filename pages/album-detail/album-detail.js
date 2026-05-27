/**
 * 专辑详情页
 * 展示专辑封面、简介及全部歌曲列表
 */
var songsData = require('../../utils/songsData.js');

Page({
  data: {
    album: null,
    userRatings: {}
  },

  onLoad: function (options) {
    var albumId = parseInt(options.id);
    var album = songsData.getAlbumById(albumId);
    if (album) {
      this.setData({ album: album });
      wx.setNavigationBarTitle({
        title: album.name
      });
    }
  },

  onShow: function () {
    // 加载用户的评分数据
    var ratings = wx.getStorageSync('song_ratings') || {};
    this.setData({ userRatings: ratings });
  },

  /**
   * 点击歌曲，跳转到歌曲详情
   */
  onSongTap: function (e) {
    var songId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/song-detail/song-detail?id=' + songId
    });
  }
});
