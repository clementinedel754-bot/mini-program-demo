/**
 * 专辑列表页
 * 展示所有录音室专辑卡片，支持搜索和首字母排序
 */
var songsData = require('../../utils/songsData.js');

Page({
  data: {
    albums: [],
    filteredAlbums: [],
    searchText: ''
  },

  onLoad: function () {
    // 按专辑名首字母排序（忽略大小写）
    var sorted = songsData.albums.slice().sort(function (a, b) {
      var nameA = a.name.toUpperCase();
      var nameB = b.name.toUpperCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;
      return 0;
    });
    this.setData({
      albums: sorted,
      filteredAlbums: sorted
    });
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  /**
   * 搜索输入
   */
  onSearchInput: function (e) {
    var keyword = e.detail.value.trim().toLowerCase();
    this.setData({ searchText: e.detail.value });
    if (!keyword) {
      this.setData({ filteredAlbums: this.data.albums });
      return;
    }
    var filtered = this.data.albums.filter(function (album) {
      return album.name.toLowerCase().indexOf(keyword) !== -1;
    });
    this.setData({ filteredAlbums: filtered });
  },

  /**
   * 清除搜索
   */
  onClearSearch: function () {
    this.setData({
      searchText: '',
      filteredAlbums: this.data.albums
    });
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
