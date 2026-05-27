/**
 * 自定义底部导航栏组件
 */
Component({
  data: {
    selected: 0,
    list: [
      {
        pagePath: '/pages/index/index',
        text: '首页',
        icon: '★'
      },
      {
        pagePath: '/pages/albums/albums',
        text: '专辑',
        icon: '♫'
      },
      {
        pagePath: '/pages/records/records',
        text: '记录',
        icon: '♥'
      },
      {
        pagePath: '/pages/about/about',
        text: '关于',
        icon: '☽'
      }
    ]
  },

  methods: {
    switchTab: function (e) {
      var index = e.currentTarget.dataset.index;
      var path = e.currentTarget.dataset.path;

      if (this.data.selected === index) {
        return;
      }

      this.setData({
        selected: index
      });

      wx.switchTab({
        url: path
      });
    }
  }
});
