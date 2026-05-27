/**
 * DeepSeek API 推荐服务
 * =====================
 * 此处封装了调用 DeepSeek API 进行歌曲推荐的全部逻辑。
 * 如需修改 API Key，直接修改下方 DEEPSEEK_API_KEY 的值即可。
 * 如需修改模型或请求参数，修改 callDeepSeekAPI 函数中的对应配置。
 *
 * ⚠️ 重要：请在下方的 DEEPSEEK_API_KEY 变量中填入你的 DeepSeek API Key
 *    获取地址：https://platform.deepseek.com/api_keys
 */

// ============================================================
// 🔑 在这里填入你的 DeepSeek API Key（替换引号内的内容）
// ============================================================
const DEEPSEEK_API_KEY = 'YOUR_DEEPSEEK_API_KEY_HERE';
// ============================================================

// DeepSeek API 接口地址（Chat Completions，兼容 OpenAI 格式）
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// 推荐维度配置（供外部引用）
const DIMENSION_OPTIONS = {
  mood: ['忧郁', '愤怒', '怀旧', '孤独', '愉悦', '平静', '悲痛'],
  weather: ['雨天', '晴天', '阴天', '雪天', '雾天'],
  season: ['春天', '夏天', '秋天', '冬天'],
  time: ['上午', '中午', '下午', '晚上', '午夜']
};

const DIMENSION_DEFAULTS = {
  mood: '平静',
  weather: '晴天',
  season: '夏天',
  time: '午夜'
};

const DIMENSION_LABELS = {
  mood: '心情',
  weather: '天气',
  season: '季节',
  time: '时间'
};

/**
 * 从本地存储获取已保存的评分数据
 * @returns {object} 评分数据，key 为歌曲ID，value 为 { rating, comment }
 */
function getLocalRatings() {
  try {
    const data = wx.getStorageSync('song_ratings');
    return data || {};
  } catch (e) {
    return {};
  }
}

/**
 * 构建发送给 DeepSeek API 的提示词
 * @param {object} userRatings - 用户的评分历史
 * @param {object} dimensions - 用户选择的四个维度
 * @param {array} allSongs - 所有歌曲列表
 * @returns {string} 提示词内容
 */
function buildPrompt(userRatings, dimensions, allSongs) {
  // 整理高评分歌曲
  const ratedSongs = [];
  for (let i = 0; i < allSongs.length; i++) {
    const song = allSongs[i];
    const rating = userRatings[song.id];
    if (rating && rating.rating >= 7) {
      ratedSongs.push(song.title + '（' + song.albumName + '）');
    }
  }

  const songListText = allSongs.map(function (s) {
    return s.title + ' - ' + s.albumName + '（' + s.releaseYear + '）';
  }).join('\n');

  const ratedText = ratedSongs.length > 0
    ? '\n用户之前给以下歌曲打了高分：\n' + ratedSongs.join('\n')
    : '';

  return '你是Lana Del Rey的资深乐评人，请根据以下条件推荐一首最合适的Lana Del Rey歌曲。\n\n' +
    '当前情境：\n' +
    '- 心情：' + dimensions.mood + '\n' +
    '- 天气：' + dimensions.weather + '\n' +
    '- 季节：' + dimensions.season + '\n' +
    '- 时间：' + dimensions.time + '\n' +
    ratedText + '\n' +
    '所有可选歌曲列表：\n' + songListText + '\n\n' +
    '请用JSON格式回复，不要包含其他内容，格式如下：\n' +
    '{"songTitle":"歌曲名","albumName":"专辑名","reason":"推荐理由，50字以内，优雅有诗意"}';
}

/**
 * 调用 DeepSeek API
 * @param {object} userRatings - 用户的评分历史
 * @param {object} dimensions - 用户选择的四个维度
 * @param {array} allSongs - 所有歌曲列表
 * @returns {Promise<object>} 推荐结果
 */
function callDeepSeekAPI(userRatings, dimensions, allSongs) {
  return new Promise(function (resolve, reject) {
    var prompt = buildPrompt(userRatings, dimensions, allSongs);

    wx.request({
      url: DEEPSEEK_API_URL,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + DEEPSEEK_API_KEY
      },
      data: {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的音乐推荐助手，专精于Lana Del Rey的音乐作品。请始终以JSON格式回复。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.9,
        max_tokens: 300,
        stream: false
      },
      timeout: 15000,
      success: function (res) {
        if (res.statusCode === 200 && res.data && res.data.choices && res.data.choices.length > 0) {
          var content = res.data.choices[0].message.content;
          // 尝试清理可能的 markdown 代码块标记
          content = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
          try {
            var result = JSON.parse(content);
            resolve(result);
          } catch (parseErr) {
            // JSON 解析失败，尝试从文本中提取
            reject(new Error('API返回格式解析失败：' + content.substring(0, 100)));
          }
        } else {
          reject(new Error('API返回状态异常：' + (res.statusCode || '未知')));
        }
      },
      fail: function (err) {
        reject(new Error('API请求失败：' + (err.errMsg || '网络错误')));
      }
    });
  });
}

/**
 * 本地推荐算法（备用方案）
 * 根据维度组合进行规则匹配推荐
 * @param {object} dimensions - 用户选择的四个维度
 * @param {array} allSongs - 所有歌曲列表
 * @returns {object} 推荐结果
 */
function localRecommend(dimensions, allSongs) {
  // 映射表：每个维度组合对应的推荐歌曲（使用歌曲名匹配）
  var moodMap = {
    '忧郁': [
      { title: 'Dark Paradise', album: 'Born to Die', reason: '悲伤而宏大的编曲与忧郁的心情完美契合，Del Rey的嗓音在这一刻最为动人。' },
      { title: 'Old Money', album: 'Ultraviolence', reason: '钢琴与弦乐交织的复古哀愁，是忧郁时刻最好的陪伴。' },
      { title: 'The Blackest Day', album: 'Honeymoon', reason: '直击灵魂深处的黑暗，让忧郁变得诗意而美丽。' }
    ],
    '愤怒': [
      { title: 'Cruel World', album: 'Ultraviolence', reason: '长达六分多钟的迷幻摇滚开篇，层层叠加的吉他音墙完美呼应内心的愤怒与不安。' },
      { title: 'Money Power Glory', album: 'Ultraviolence', reason: '对名利与权力的讽刺与愤怒，粗粝的吉他音色如燃烧的火焰。' },
      { title: 'Dealer', album: 'Blue Banisters', reason: 'Lana少有的嘶吼式演唱，压抑后的爆发是愤怒最好的出口。' }
    ],
    '怀旧': [
      { title: 'The Greatest', album: 'Norman Fucking Rockwell!', reason: '对逝去时代的深情回望，每一个音符都浸透着怀旧的情绪。' },
      { title: 'Terrence Loves You', album: 'Honeymoon', reason: '爵士年代的回响，萨克斯与歌声带你回到烟雾缭绕的旧时光。' },
      { title: 'Arcadia', album: 'Blue Banisters', reason: '对逝去之地与时光的追忆，温柔的旋律如老照片般泛黄温暖。' }
    ],
    '孤独': [
      { title: 'God Knows I Tried', album: 'Honeymoon', reason: '孤独中的自我对话，空灵的编曲让孤独变得可以被拥抱。' },
      { title: 'Mariners Apartment Complex', album: 'Norman Fucking Rockwell!', reason: '在暴风雨中找到彼此，孤独却温暖的灵魂共鸣。' },
      { title: 'White Dress', album: 'Chemtrails over the Country Club', reason: '回忆中的孤独与自由，轻柔的吟唱如孤独者深夜的独白。' }
    ],
    '愉悦': [
      { title: 'Doin\' Time', album: 'Norman Fucking Rockwell!', reason: 'Sublime的翻唱版本注入夏日的轻松与愉悦，让人忍不住微笑。' },
      { title: 'Radio', album: 'Born to Die', reason: '节奏轻快的甜蜜告白，如同收音机里传来的意外惊喜。' },
      { title: 'Let Me Love You Like a Woman', album: 'Chemtrails over the Country Club', reason: '温柔而自由的愉悦，准备好与爱人远走高飞的轻盈感。' }
    ],
    '平静': [
      { title: 'Venice Bitch', album: 'Norman Fucking Rockwell!', reason: '九分钟的迷幻民谣之旅，如静坐在威尼斯黄昏中，一切都慢了下来。' },
      { title: 'Yosemite', album: 'Chemtrails over the Country Club', reason: '如山谷中的微风，平静而深远，是寻求内心安宁的最佳陪伴。' },
      { title: 'Sweet Carolina', album: 'Blue Banisters', reason: '轻柔的钢琴摇篮曲，在平静中感受最深的爱与温暖。' }
    ],
    '悲痛': [
      { title: 'The Blackest Day', album: 'Honeymoon', reason: '直击灵魂深处的黑暗，每一个音符都浸透着无法言说的悲痛。' },
      { title: 'Kintsugi', album: 'Did You Know That There\'s a Tunnel Under Ocean Blvd', reason: '如金缮工艺般在破碎中寻找美，悲痛被转化为温柔的治愈力量。' },
      { title: 'Fingertips', album: 'Did You Know That There\'s a Tunnel Under Ocean Blvd', reason: '长达近六分钟的内心独白，如指尖轻触般细数生命中的失去与悲痛。' }
    ]
  };

  var weatherMap = {
    '雨天': [
      { title: 'Shades of Cool', album: 'Ultraviolence', reason: '蓝调吉他在雨中缓缓流淌，仿佛雨水冲刷玻璃窗上的记忆。' },
      { title: 'Cinnamon Girl', album: 'Norman Fucking Rockwell!', reason: '迷离而忧伤的旋律，是雨天窝在沙发里的最佳配乐。' },
      { title: 'Hope Is a Dangerous Thing for a Woman Like Me to Have – but I Have It', album: 'Norman Fucking Rockwell!', reason: '钢琴与雨水一同滴落，孤独而坚定的吟唱穿透阴霾。' }
    ],
    '晴天': [
      { title: 'West Coast', album: 'Ultraviolence', reason: '加州阳光与海风的味道，节奏的切换仿佛海浪的起伏。' },
      { title: 'Florida Kilos', album: 'Ultraviolence', reason: '佛罗里达的阳光下，慵懒而迷人的海滩氛围。' },
      { title: 'Love', album: 'Lust for Life', reason: '如春日阳光般温暖，是对美好爱情最纯粹的颂歌。' }
    ],
    '阴天': [
      { title: 'Norman Fucking Rockwell', album: 'Norman Fucking Rockwell!', reason: '阴天的慵懒与诗人的讽刺完美交织，钢琴声如灰色天空中漂浮的云。' },
      { title: 'How to Disappear', album: 'Norman Fucking Rockwell!', reason: '在阴天的朦胧中寻找消失的温柔，轻柔的旋律抚平不安。' },
      { title: 'Brooklyn Baby', album: 'Ultraviolence', reason: '布鲁克林的阴天，文艺青年的慵懒与骄傲。' }
    ],
    '雪天': [
      { title: 'Cherry', album: 'Lust for Life', reason: '雪中的火焰，冰冷却炽热的情感在纯白世界中燃烧。' },
      { title: 'White Dress', album: 'Chemtrails over the Country Club', reason: '如雪花般轻柔飘落的回忆，白色连衣裙在雪中格外纯净。' },
      { title: 'Text Book', album: 'Blue Banisters', reason: '雪夜的回望，在凛冽寒风中寻找来处与归途。' }
    ],
    '雾天': [
      { title: 'Honeymoon', album: 'Honeymoon', reason: '迷雾中的蜜月之旅，电影般的氛围如置身费里尼的黑白梦境。' },
      { title: 'Freak', album: 'Honeymoon', reason: '迷幻的雾气笼罩，召唤你进入一个陌生的美丽世界。' },
      { title: 'Art Deco', album: 'Honeymoon', reason: '爵士时代的迷雾派对，朦胧中的纸醉金迷。' }
    ]
  };

  var seasonMap = {
    '春天': [
      { title: 'Cherry Blossom', album: 'Blue Banisters', reason: '樱花盛开的季节，如春日第一缕暖风轻抚脸庞的温柔。' },
      { title: 'Bel Air', album: 'Born to Die', reason: '天堂般的春日花园，万物复苏的希望之歌。' }
    ],
    '夏天': [
      { title: 'Summertime Sadness', album: 'Born to Die', reason: '夏日忧郁的代名词，灼热的阳光与微凉的心碎。' },
      { title: 'Summer Bummer', album: 'Lust for Life', reason: '酷暑中的慵懒放纵，夏季的汗水和荷尔蒙。' },
      { title: 'Doin\' Time', album: 'Norman Fucking Rockwell!', reason: '夏日轻松时刻的最佳选择，阳光、海滩和凉风。' }
    ],
    '秋天': [
      { title: 'Mariners Apartment Complex', album: 'Norman Fucking Rockwell!', reason: '秋日黄昏的码头，落叶与海风诉说着季节的变迁。' },
      { title: 'Bartender', album: 'Norman Fucking Rockwell!', reason: '微凉的夜晚，一杯浓烈的酒驱散秋夜的寒冷。' },
      { title: 'Nectar of the Gods', album: 'Blue Banisters', reason: '秋日丰收的芬芳，成熟而醇厚的季节之味。' }
    ],
    '冬天': [
      { title: 'Snow on the Beach', album: 'Born to Die', reason: '（意境相近）冬天的静谧与美丽，如雪落在沙滩上般不可思议。' },
      { title: 'Black Beauty', album: 'Ultraviolence', reason: '冬日的黑色美丽，在寒冷中酝酿着最深的情感。' },
      { title: 'Violets for Roses', album: 'Blue Banisters', reason: '冬日的紫罗兰，在冷风中依然守护着自己的颜色。' }
    ]
  };

  var timeMap = {
    '上午': [
      { title: 'Radio', album: 'Born to Die', reason: '清晨的电台信号，轻快的旋律开启全新一天的旅程。' },
      { title: 'American', album: 'Born to Die', reason: '美式清晨的公路之歌，带着希望的阳光铺满前路。' }
    ],
    '中午': [
      { title: 'Diet Mountain Dew', album: 'Born to Die', reason: '正午的汽水气泡，为慵懒的午后注入活力的节拍。' },
      { title: 'West Coast', album: 'Ultraviolence', reason: '西海岸的正午阳光，热浪中的迷幻摇滚。' }
    ],
    '下午': [
      { title: 'Music to Watch Boys To', album: 'Honeymoon', reason: '慵懒的午后时光，最适合静静看着世界流动。' },
      { title: 'How to Disappear', album: 'Norman Fucking Rockwell!', reason: '午后阳光斜照，想要消失在天光之中的心情。' }
    ],
    '晚上': [
      { title: 'Blue Jeans', album: 'Born to Die', reason: '夜幕降临后的深情，如蓝色牛仔裤般贴身而真实。' },
      { title: 'Fuck It I Love You', album: 'Norman Fucking Rockwell!', reason: '夜晚的自由宣言，在暗夜中拥抱最真实的自己。' },
      { title: 'The Greatest', album: 'Norman Fucking Rockwell!', reason: '夜幕降临的感慨，回首过往的点滴都与夜色融为了一体。' }
    ],
    '午夜': [
      { title: 'Video Games', album: 'Born to Die', reason: '午夜时分的独处，如电子游戏般的虚幻与真实交织。' },
      { title: 'A&W', album: 'Did You Know That There\'s a Tunnel Under Ocean Blvd', reason: '午夜的自我探索，七分钟的黑暗旅程直抵灵魂深处。' },
      { title: 'Ride', album: 'Born to Die', reason: '午夜的公路之旅，在无尽的黑暗中寻找自由的真谛。' }
    ]
  };

  // 按优先级选择：心情 > 天气 > 季节 > 时间
  var candidateMaps = [moodMap, weatherMap, seasonMap, timeMap];
  var dimKeys = [dimensions.mood, dimensions.weather, dimensions.season, dimensions.time];
  var candidates = [];

  // 收集所有候选歌曲（带权重，心情权重最高）
  for (var i = 0; i < candidateMaps.length; i++) {
    var map = candidateMaps[i];
    var key = dimKeys[i];
    if (map[key]) {
      var weight = (4 - i); // 心情权重4, 天气3, 季节2, 时间1
      for (var j = 0; j < map[key].length; j++) {
        candidates.push({
          title: map[key][j].title,
          album: map[key][j].album,
          reason: map[key][j].reason,
          weight: weight
        });
      }
    }
  }

  // 按权重排序，选择权重最高的
  candidates.sort(function (a, b) { return b.weight - a.weight; });

  // 从权重最高的候选中选择一个存在且权重最高的
  if (candidates.length > 0) {
    // 优先取最匹配的（权重最高的），再加一点随机性
    var topWeight = candidates[0].weight;
    var topCandidates = [];
    for (var k = 0; k < candidates.length; k++) {
      if (candidates[k].weight >= topWeight - 1) {
        topCandidates.push(candidates[k]);
      }
    }
    var pick = topCandidates[Math.floor(Math.random() * topCandidates.length)];
    return {
      songTitle: pick.title,
      albumName: pick.album,
      reason: pick.reason
    };
  }

  // 兜底：返回一首经典歌曲
  return {
    songTitle: 'Video Games',
    albumName: 'Born to Die',
    reason: '永恒经典。无论何时何地，这首歌都能触动灵魂深处最柔软的角落。'
  };
}

/**
 * 主推荐函数
 * 优先调用 DeepSeek API，失败时自动切换为本地推荐
 *
 * @param {object} dimensions - 用户选择的维度 { mood, weather, season, time }
 * @returns {Promise<object>} 推荐结果 { songTitle, albumName, reason, source }
 *   source: 'deepseek' | 'local'
 */
function findAlbumCover(albumName) {
  var songsData = require('./songsData.js');
  var albums = songsData.albums;
  for (var i = 0; i < albums.length; i++) {
    if (albums[i].name === albumName) {
      return albums[i].cover;
    }
  }
  return '';
}

function getRecommendation(dimensions) {
  return new Promise(function (resolve) {
    // 导入歌曲数据
    var songsData = require('./songsData.js');
    var allSongs = songsData.getAllSongs();
    var userRatings = getLocalRatings();

    // 检查 API Key 是否已配置
    if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY === 'YOUR_DEEPSEEK_API_KEY_HERE') {
      console.log('[推荐系统] DeepSeek API Key 未配置，使用本地推荐');
      var localResult = localRecommend(dimensions, allSongs);
      resolve({
        songTitle: localResult.songTitle,
        albumName: localResult.albumName,
        albumCover: findAlbumCover(localResult.albumName),
        reason: localResult.reason,
        source: 'local'
      });
      return;
    }

    // 尝试调用 DeepSeek API
    callDeepSeekAPI(userRatings, dimensions, allSongs)
      .then(function (apiResult) {
        resolve({
          songTitle: apiResult.songTitle,
          albumName: apiResult.albumName,
          albumCover: findAlbumCover(apiResult.albumName),
          reason: apiResult.reason,
          source: 'deepseek'
        });
      })
      .catch(function (err) {
        console.log('[推荐系统] DeepSeek API 调用失败，切换至本地推荐：', err.message);
        var fallbackResult = localRecommend(dimensions, allSongs);
        resolve({
          songTitle: fallbackResult.songTitle,
          albumName: fallbackResult.albumName,
          albumCover: findAlbumCover(fallbackResult.albumName),
          reason: fallbackResult.reason,
          source: 'local'
        });
      });
  });
}

module.exports = {
  getRecommendation: getRecommendation,
  DIMENSION_OPTIONS: DIMENSION_OPTIONS,
  DIMENSION_DEFAULTS: DIMENSION_DEFAULTS,
  DIMENSION_LABELS: DIMENSION_LABELS
};
