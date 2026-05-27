/**
 * 歌曲详情页
 * 功能：歌曲信息展示、评分（滑动条+快捷按钮）、评论、查看所有评论
 */
var songsData = require('../../utils/songsData.js');
var app = getApp();

Page({
  data: {
    songInfo: null,
    songId: null,

    // 当前用户的评分与评论
    myRating: 0,
    myComment: '',

    // 平均评分
    avgRating: '0.0',
    ratingCount: 0,

    // 所有用户评论列表
    allComments: [],
    showMyCommentsOnly: false,
    myNickname: ''
  },

  onLoad: function (options) {
    var songId = parseInt(options.id);
    var songInfo = songsData.getSongById(songId);

    if (songInfo) {
      this.setData({
        songInfo: songInfo,
        songId: songId
      });
      wx.setNavigationBarTitle({
        title: songInfo.song.title
      });
      this.loadData();
    }
  },

  /**
   * 加载所有相关数据
   */
  loadData: function () {
    var songId = this.data.songId;

    // 加载用户个人的评分和评论
    var ratings = wx.getStorageSync('song_ratings') || {};
    var myData = ratings[songId];
    if (myData) {
      this.setData({
        myRating: myData.rating || 0,
        myComment: myData.comment || ''
      });
    }

    // 加载所有评论
    var allComments = wx.getStorageSync('song_comments') || {};
    var songComments = allComments[songId] || [];

    // 格式化评论时间
    var formattedComments = [];
    for (var i = songComments.length - 1; i >= 0; i--) {
      var c = songComments[i];
      formattedComments.push({
        nickname: c.nickname || '匿名乐迷',
        avatarUrl: c.avatarUrl || '',
        rating: c.rating,
        comment: c.comment,
        timestamp: c.timestamp,
        timeText: this.formatTime(c.timestamp)
      });
    }

    // 计算平均分和评分人数
    var ratingStats = wx.getStorageSync('rating_stats') || {};
    var stats = ratingStats[songId];
    var avg = '0.0';
    var count = 0;
    if (stats && stats.count > 0) {
      avg = (stats.totalRating / stats.count).toFixed(1);
      count = stats.count;
    }

    var myNickname = wx.getStorageSync('user_nickname') || '匿名乐迷';

    this.setData({
      allComments: formattedComments,
      avgRating: avg,
      ratingCount: count,
      myNickname: myNickname
    });
  },

  /**
   * 格式化时间戳为可读文本
   */
  formatTime: function (timestamp) {
    var now = Date.now();
    var diff = now - timestamp;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';

    var date = new Date(timestamp);
    var month = date.getMonth() + 1;
    var day = date.getDate();
    return month + '/' + day;
  },

  /**
   * 快速评分按钮
   */
  onQuickRate: function (e) {
    var rating = parseInt(e.currentTarget.dataset.rating);
    this.setData({ myRating: rating });
  },

  /**
   * 自定义滑块 - 触摸开始
   */
  onSliderStart: function (e) {
    this.updateSliderValue(e);
  },

  /**
   * 自定义滑块 - 触摸移动
   */
  onSliderMove: function (e) {
    this.updateSliderValue(e);
  },

  /**
   * 自定义滑块 - 触摸结束
   */
  onSliderEnd: function (e) {
    // 保留整数或一位小数
    var rating = this.data.myRating;
    rating = Math.round(rating * 10) / 10;
    this.setData({ myRating: rating });
  },

  /**
   * 根据触摸位置更新评分值
   */
  updateSliderValue: function (e) {
    // 获取滑块轨道的宽度
    var query = wx.createSelectorQuery().in(this);
    var self = this;
    query.select('.slider-track').boundingClientRect(function (rect) {
      if (!rect) return;
      var touchX = e.touches[0].clientX;
      var left = rect.left;
      var width = rect.width;
      var percent = (touchX - left) / width;
      percent = Math.max(0, Math.min(1, percent));
      var rating = Math.round(percent * 100) / 10; // 0-10，保留一位小数
      rating = Math.max(0, Math.min(10, rating));
      self.setData({ myRating: rating });
    }).exec();
  },

  /**
   * 评论输入
   */
  onCommentInput: function (e) {
    this.setData({ myComment: e.detail.value });
  },

  /**
   * 保存评分和评论
   */
  onSaveRating: function () {
    var self = this;
    var songId = self.data.songId;
    var myRating = self.data.myRating;
    var myComment = self.data.myComment.trim();

    if (myRating === 0) {
      wx.showToast({
        title: '请先为歌曲评分',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    // 1. 保存用户个人评分记录
    var ratings = wx.getStorageSync('song_ratings') || {};
    var oldRating = ratings[songId] ? ratings[songId].rating : 0;
    ratings[songId] = {
      rating: myRating,
      comment: myComment,
      timestamp: Date.now()
    };
    wx.setStorageSync('song_ratings', ratings);

    // 2. 保存到全部评论列表
    var allComments = wx.getStorageSync('song_comments') || {};
    if (!allComments[songId]) {
      allComments[songId] = [];
    }
    var nickname = wx.getStorageSync('user_nickname') || '匿名乐迷';
    // 获取当前登录用户的头像
    var userInfo = app.globalData.userInfo || wx.getStorageSync('user_info') || {};
    allComments[songId].push({
      nickname: nickname,
      avatarUrl: userInfo.avatarUrl || '',
      rating: myRating,
      comment: myComment,
      timestamp: Date.now()
    });
    wx.setStorageSync('song_comments', allComments);

    // 3. 更新评分统计
    var ratingStats = wx.getStorageSync('rating_stats') || {};
    if (!ratingStats[songId]) {
      ratingStats[songId] = { totalRating: 0, count: 0 };
    }
    // 如果是修改评分，先减去旧的
    if (oldRating > 0) {
      ratingStats[songId].totalRating -= oldRating;
      ratingStats[songId].count -= 1;
    }
    ratingStats[songId].totalRating += myRating;
    ratingStats[songId].count += 1;
    wx.setStorageSync('rating_stats', ratingStats);

    // 4. 刷新页面数据
    wx.showToast({
      title: '保存成功',
      icon: 'success',
      duration: 1500
    });

    self.loadData();
  },

  /**
   * 切换"只看我的评论"筛选
   */
  onToggleMyComments: function () {
    this.setData({ showMyCommentsOnly: !this.data.showMyCommentsOnly });
  }
});
