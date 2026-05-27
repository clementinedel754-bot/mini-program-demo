/**
 * 首页
 * 功能：推荐系统入口、今日推荐、热门高分歌曲
 */
var api = require('../../utils/api.js');
var songsData = require('../../utils/songsData.js');

Page({
  data: {
    // 推荐相关
    showPicker: false,
    recommending: false,
    todayRecommend: null,

    // 维度选择
    dimensions: [
      { key: 'mood', label: '心情', options: api.DIMENSION_OPTIONS.mood },
      { key: 'weather', label: '天气', options: api.DIMENSION_OPTIONS.weather },
      { key: 'season', label: '季节', options: api.DIMENSION_OPTIONS.season },
      { key: 'time', label: '时间', options: api.DIMENSION_OPTIONS.time }
    ],

    // 当前选中的维度值（默认值）
    selectedDimensions: {
      mood: api.DIMENSION_DEFAULTS.mood,
      weather: api.DIMENSION_DEFAULTS.weather,
      season: api.DIMENSION_DEFAULTS.season,
      time: api.DIMENSION_DEFAULTS.time
    },

    // 热门高分歌曲
    topSongs: []
  },

  onLoad: function () {
    this.loadTopSongs();
    this.loadTodayRecommend();
  },

  onShow: function () {
    // 更新 tabBar 选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    // 刷新数据
    this.loadTopSongs();
  },

  /**
   * 加载热门高分歌曲（评分人数>=1，按平均分降序取前5）
   */
  loadTopSongs: function () {
    var ratings = wx.getStorageSync('song_ratings') || {};
    var allSongs = songsData.getAllSongs();

    // 计算每首歌的平均分和评分人数
    var songStats = [];
    // 聚合所有用户的评分数据
    var allRatings = wx.getStorageSync('rating_stats') || {};

    for (var i = 0; i < allSongs.length; i++) {
      var song = allSongs[i];
      var stats = allRatings[song.id];
      if (stats && stats.count > 0) {
        songStats.push({
          id: song.id,
          title: song.title,
          albumName: song.albumName,
          releaseYear: song.releaseYear,
          avgRating: (stats.totalRating / stats.count).toFixed(1),
          count: stats.count
        });
      }
    }

    // 如果 rating_stats 为空，从 song_ratings 中计算当前用户的评分
    if (songStats.length === 0) {
      var songIds = Object.keys(ratings);
      for (var j = 0; j < songIds.length; j++) {
        var sid = parseInt(songIds[j]);
        var rating = ratings[sid];
        if (rating && rating.rating) {
          var songInfo = songsData.getSongById(sid);
          if (songInfo) {
            songStats.push({
              id: sid,
              title: songInfo.song.title,
              albumName: songInfo.album.name,
              releaseYear: songInfo.album.releaseYear,
              avgRating: rating.rating.toFixed(1),
              count: 1
            });
          }
        }
      }
    }

    // 按平均分降序排列
    songStats.sort(function (a, b) { return b.avgRating - a.avgRating; });

    this.setData({
      topSongs: songStats.slice(0, 5)
    });
  },

  /**
   * 加载上次的推荐结果
   */
  loadTodayRecommend: function () {
    var recommend = wx.getStorageSync('last_recommend');
    if (recommend) {
      if (!recommend.albumCover && recommend.albumName) {
        var albums = songsData.albums;
        for (var i = 0; i < albums.length; i++) {
          if (albums[i].name === recommend.albumName) {
            recommend.albumCover = albums[i].cover;
            break;
          }
        }
      }
      this.setData({ todayRecommend: recommend });
    }
  },

  /**
   * 点击推荐卡片，弹出维度选择器
   */
  onRecommendTap: function () {
    this.setData({ showPicker: true });
  },

  /**
   * 关闭维度选择器
   */
  onPickerClose: function () {
    this.setData({ showPicker: false });
  },

  /**
   * 阻止事件冒泡
   */
  stopPropagation: function () {},

  /**
   * 选择维度值（使用数据路径语法，仅更新单个字段避免全量重渲染频闪）
   */
  onDimensionSelect: function (e) {
    var key = e.currentTarget.dataset.key;
    var value = e.currentTarget.dataset.value;
    // 使用 'selectedDimensions.key' 路径精确更新，避免整个 selectedDimensions 对象被替换
    var update = {};
    update['selectedDimensions.' + key] = value;
    this.setData(update);
  },

  /**
   * 开始推荐
   */
  onStartRecommend: function () {
    var self = this;
    self.setData({ recommending: true });

    api.getRecommendation(self.data.selectedDimensions).then(function (result) {
      // 保存推荐结果
      wx.setStorageSync('last_recommend', result);

      self.setData({
        recommending: false,
        showPicker: false,
        todayRecommend: result
      });

      wx.showToast({
        title: '推荐完成',
        icon: 'success',
        duration: 1500
      });
    }).catch(function () {
      self.setData({ recommending: false });
      wx.showToast({
        title: '推荐失败，请重试',
        icon: 'none',
        duration: 2000
      });
    });
  },

  /**
   * 点击今日推荐歌曲，跳转到歌曲详情
   */
  onTodaySongTap: function () {
    var recommend = this.data.todayRecommend;
    if (!recommend) return;

    var allSongs = songsData.getAllSongs();
    var targetSong = null;
    for (var i = 0; i < allSongs.length; i++) {
      if (allSongs[i].title === recommend.songTitle && allSongs[i].albumName === recommend.albumName) {
        targetSong = allSongs[i];
        break;
      }
    }

    if (targetSong) {
      wx.navigateTo({
        url: '/pages/song-detail/song-detail?id=' + targetSong.id
      });
    } else {
      wx.showToast({
        title: '未找到该歌曲',
        icon: 'none'
      });
    }
  },

  /**
   * 点击热门歌曲，跳转到歌曲详情
   */
  onSongTap: function (e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/song-detail/song-detail?id=' + id
    });
  },

  /**
   * 点击查看更多
   */
  onMoreTap: function () {
    wx.switchTab({
      url: '/pages/albums/albums'
    });
  }
});
