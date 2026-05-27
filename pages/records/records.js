/**
 * 我的记录页
 * 展示用户所有的评分和评论历史，支持按专辑筛选和搜索
 */
var songsData = require('../../utils/songsData.js');

Page({
  data: {
    albums: [],
    records: [],           // 所有评分记录
    filteredRecords: [],   // 筛选后的记录
    filterAlbumId: -1,     // -1 表示全部
    searchText: ''         // 搜索关键词
  },

  onLoad: function () {
    this.setData({
      albums: songsData.albums
    });
    this.loadRecords();
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    // 每次页面显示时刷新数据
    this.loadRecords();
  },

  /**
   * 加载评分记录，同时完成筛选，合并为一次 setData 避免频闪
   */
  loadRecords: function () {
    var ratings = wx.getStorageSync('song_ratings') || {};
    var records = [];
    var filterId = this.data.filterAlbumId;

    var songIds = Object.keys(ratings);
    for (var i = 0; i < songIds.length; i++) {
      var songId = parseInt(songIds[i]);
      var ratingData = ratings[songId];
      var songInfo = songsData.getSongById(songId);

      if (songInfo && ratingData.rating) {
        records.push({
          id: songId,
          songTitle: songInfo.song.title,
          albumName: songInfo.album.name,
          albumId: songInfo.album.id,
          releaseYear: songInfo.album.releaseYear,
          rating: ratingData.rating,
          comment: ratingData.comment || '',
          timestamp: ratingData.timestamp || 0
        });
      }
    }

    records.sort(function (a, b) { return b.timestamp - a.timestamp; });

    // 一次 setData：同时设置全量记录
    this.setData({ records: records });
    // 再应用筛选（包含搜索）
    this.applyFilters();
  },

  /**
   * 搜索输入
   */
  onSearchInput: function (e) {
    this.setData({ searchText: e.detail.value });
    this.applyFilters();
  },

  /**
   * 清除搜索
   */
  onClearSearch: function () {
    this.setData({ searchText: '' });
    this.applyFilters();
  },

  /**
   * 综合筛选：专辑 + 搜索关键词
   */
  applyFilters: function () {
    var records = this.data.records;
    var filterId = this.data.filterAlbumId;
    var keyword = this.data.searchText.trim().toLowerCase();

    var filtered = records;
    if (filterId !== -1) {
      filtered = filtered.filter(function (r) { return r.albumId === filterId; });
    }
    if (keyword) {
      filtered = filtered.filter(function (r) {
        return r.songTitle.toLowerCase().indexOf(keyword) !== -1 ||
               r.albumName.toLowerCase().indexOf(keyword) !== -1;
      });
    }
    this.setData({ filteredRecords: filtered });
  },

  /**
   * 按专辑筛选
   */
  onFilter: function (e) {
    var albumId = parseInt(e.currentTarget.dataset.id);
    this.setData({ filterAlbumId: albumId });
    this.applyFilters();
  },

  /**
   * 点击记录，跳转到歌曲详情
   */
  onRecordTap: function (e) {
    var songId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/song-detail/song-detail?id=' + songId
    });
  }
});
