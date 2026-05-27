/**
 * 我的记录页
 * 展示用户所有的评分和评论历史，支持按专辑筛选
 */
var songsData = require('../../utils/songsData.js');

Page({
  data: {
    albums: [],
    records: [],           // 所有评分记录
    filteredRecords: [],   // 筛选后的记录
    filterAlbumId: -1      // -1 表示全部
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

    // 一次 setData：同时设置全量记录和筛选后的结果
    var filtered = filterId === -1 ? records : records.filter(function (r) {
      return r.albumId === filterId;
    });

    this.setData({
      records: records,
      filteredRecords: filtered
    });
  },

  /**
   * 按专辑筛选 — 基于已缓存的 records 直接过滤，不再触发 loadRecords
   */
  onFilter: function (e) {
    var albumId = parseInt(e.currentTarget.dataset.id);
    var records = this.data.records;
    var filtered = albumId === -1 ? records : records.filter(function (r) {
      return r.albumId === albumId;
    });

    this.setData({
      filterAlbumId: albumId,
      filteredRecords: filtered
    });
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
