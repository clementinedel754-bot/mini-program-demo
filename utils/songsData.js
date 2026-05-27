/**
 * Lana Del Rey 歌曲与专辑数据文件
 * ================================
 * 如需增删改歌曲或专辑，只需修改此文件即可。
 *
 * 数据结构说明：
 * - albums: 专辑数组
 *   - id: 专辑唯一ID（数字，不要重复）
 *   - name: 专辑名称
 *   - releaseYear: 发行年份
 *   - cover: 封面图片路径（放在 /images/ 目录下）
 *   - description: 专辑简介
 *   - songs: 歌曲数组
 *     - id: 歌曲唯一ID（数字，不要重复）
 *     - title: 歌曲名称
 *     - duration: 歌曲时长（字符串，格式如 "4:46"）
 */

const albums = [
  {
    id: 1,
    name: 'Born to Die',
    releaseYear: 2012,
    cover: '/images/album-born-to-die.png',
    description: 'Lana Del Rey的首张主流录音室专辑，融合了独立流行、悲核和嘻哈元素，奠定了她复古好莱坞式的音乐风格。',
    songs: [
      { id: 101, title: 'Born to Die', duration: '4:46' },
      { id: 102, title: 'Off to the Races', duration: '5:01' },
      { id: 103, title: 'Blue Jeans', duration: '3:30' },
      { id: 104, title: 'Video Games', duration: '4:42' },
      { id: 105, title: 'Diet Mountain Dew', duration: '3:43' },
      { id: 106, title: 'National Anthem', duration: '3:51' },
      { id: 107, title: 'Dark Paradise', duration: '4:04' },
      { id: 108, title: 'Radio', duration: '3:35' },
      { id: 109, title: 'Carmen', duration: '4:09' },
      { id: 110, title: 'Million Dollar Man', duration: '3:51' },
      { id: 111, title: 'Summertime Sadness', duration: '4:25' },
      { id: 112, title: 'This Is What Makes Us Girls', duration: '3:59' },
      { id: 113, title: 'Ride', duration: '4:50' },
      { id: 114, title: 'American', duration: '4:09' },
      { id: 115, title: 'Cola', duration: '4:21' },
      { id: 116, title: 'Body Electric', duration: '3:54' },
      { id: 117, title: 'Blue Velvet', duration: '2:39' },
      { id: 118, title: 'Gods & Monsters', duration: '3:58' },
      { id: 119, title: 'Yayo', duration: '5:22' },
      { id: 120, title: 'Bel Air', duration: '3:57' }
    ]
  },
  {
    id: 2,
    name: 'Ultraviolence',
    releaseYear: 2014,
    cover: '/images/album-ultraviolence.png',
    description: '被誉为其最具摇滚色彩的作品，融入了迷幻摇滚和沙漠摇滚元素，由The Black Keys的Dan Auerbach参与制作，呈现出更为暗黑和粗粝的声音质感。',
    songs: [
      { id: 201, title: 'Cruel World', duration: '6:40' },
      { id: 202, title: 'Ultraviolence', duration: '4:11' },
      { id: 203, title: 'Shades of Cool', duration: '5:43' },
      { id: 204, title: 'Brooklyn Baby', duration: '5:52' },
      { id: 205, title: 'West Coast', duration: '4:17' },
      { id: 206, title: 'Sad Girl', duration: '5:18' },
      { id: 207, title: 'Pretty When You Cry', duration: '3:54' },
      { id: 208, title: 'Money Power Glory', duration: '4:31' },
      { id: 209, title: 'Fucked My Way Up to the Top', duration: '3:34' },
      { id: 210, title: 'Old Money', duration: '4:30' },
      { id: 211, title: 'The Other Woman', duration: '3:02' },
      { id: 212, title: 'Black Beauty', duration: '5:15' },
      { id: 213, title: 'Guns and Roses', duration: '4:32' },
      { id: 214, title: 'Florida Kilos', duration: '4:14' }
    ]
  },
  {
    id: 3,
    name: 'Honeymoon',
    releaseYear: 2015,
    cover: '/images/album-honeymoon.png',
    description: '一张充满电影感的专辑，融合了巴洛克流行和梦幻流行元素，营造出宛如意大利电影配乐般的华丽与哀愁交织的氛围。',
    songs: [
      { id: 301, title: 'Honeymoon', duration: '5:51' },
      { id: 302, title: 'Music to Watch Boys To', duration: '4:51' },
      { id: 303, title: 'Terrence Loves You', duration: '4:52' },
      { id: 304, title: 'God Knows I Tried', duration: '4:42' },
      { id: 305, title: 'High by the Beach', duration: '4:18' },
      { id: 306, title: 'Freak', duration: '4:56' },
      { id: 307, title: 'Art Deco', duration: '4:56' },
      { id: 308, title: 'Burnt Norton (Interlude)', duration: '1:22' },
      { id: 309, title: 'Religion', duration: '5:24' },
      { id: 310, title: 'Salvatore', duration: '4:42' },
      { id: 311, title: 'The Blackest Day', duration: '6:06' },
      { id: 312, title: '24', duration: '4:56' },
      { id: 313, title: 'Swan Song', duration: '5:19' },
      { id: 314, title: 'Don\'t Let Me Be Misunderstood', duration: '3:03' }
    ]
  },
  {
    id: 4,
    name: 'Lust for Life',
    releaseYear: 2017,
    cover: '/images/album-lust-for-life.png',
    description: '在延续复古风格的基础上融入了更多当下流行元素，邀请了The Weeknd、A$AP Rocky、Stevie Nicks等多位音乐人合作，呈现出更为明亮和多元化的声音。',
    songs: [
      { id: 401, title: 'Love', duration: '4:32' },
      { id: 402, title: 'Lust for Life (feat. The Weeknd)', duration: '4:24' },
      { id: 403, title: '13 Beaches', duration: '4:56' },
      { id: 404, title: 'Cherry', duration: '3:01' },
      { id: 405, title: 'White Mustang', duration: '2:45' },
      { id: 406, title: 'Summer Bummer (feat. A$AP Rocky & Playboi Carti)', duration: '4:21' },
      { id: 407, title: 'Groupie Love (feat. A$AP Rocky)', duration: '4:24' },
      { id: 408, title: 'In My Feelings', duration: '3:59' },
      { id: 409, title: 'Coachella – Woodstock in My Mind', duration: '4:21' },
      { id: 410, title: 'God Bless America – And All the Beautiful Women in It', duration: '4:36' },
      { id: 411, title: 'When the World Was at War We Kept Dancing', duration: '4:37' },
      { id: 412, title: 'Beautiful People Beautiful Problems (feat. Stevie Nicks)', duration: '4:14' },
      { id: 413, title: 'Tomorrow Never Came (feat. Sean Ono Lennon)', duration: '5:08' },
      { id: 414, title: 'Heroin', duration: '5:55' },
      { id: 415, title: 'Change', duration: '5:21' },
      { id: 416, title: 'Get Free', duration: '5:34' }
    ]
  },
  {
    id: 5,
    name: 'Norman Fucking Rockwell!',
    releaseYear: 2019,
    cover: '/images/album-nfr.png',
    description: '被广泛誉为其音乐生涯的巅峰之作，由Jack Antonoff联合制作，融合了软摇滚和民谣元素，以细腻的笔触描绘了当代美国图景，获得格莱美年度专辑提名。',
    songs: [
      { id: 501, title: 'Norman Fucking Rockwell', duration: '4:09' },
      { id: 502, title: 'Mariners Apartment Complex', duration: '4:08' },
      { id: 503, title: 'Venice Bitch', duration: '9:37' },
      { id: 504, title: 'Fuck It I Love You', duration: '3:39' },
      { id: 505, title: 'Doin\' Time', duration: '3:23' },
      { id: 506, title: 'Love Song', duration: '3:50' },
      { id: 507, title: 'Cinnamon Girl', duration: '4:59' },
      { id: 508, title: 'How to Disappear', duration: '3:49' },
      { id: 509, title: 'California', duration: '5:04' },
      { id: 510, title: 'The Next Best American Record', duration: '5:49' },
      { id: 511, title: 'The Greatest', duration: '5:01' },
      { id: 512, title: 'Bartender', duration: '4:23' },
      { id: 513, title: 'Happiness Is a Butterfly', duration: '4:33' },
      { id: 514, title: 'Hope Is a Dangerous Thing for a Woman Like Me to Have – but I Have It', duration: '5:25' }
    ]
  },
  {
    id: 6,
    name: 'Chemtrails over the Country Club',
    releaseYear: 2021,
    cover: '/images/album-chemtrails.png',
    description: '延续了NFR!的民谣摇滚风格，融合了乡村和美国风情元素，以更为内省和细腻的视角探讨了名气、逃离与美国中西部的意象。',
    songs: [
      { id: 601, title: 'White Dress', duration: '5:34' },
      { id: 602, title: 'Chemtrails over the Country Club', duration: '4:32' },
      { id: 603, title: 'Tulsa Jesus Freak', duration: '3:36' },
      { id: 604, title: 'Let Me Love You Like a Woman', duration: '3:21' },
      { id: 605, title: 'Wild at Heart', duration: '4:06' },
      { id: 606, title: 'Dark but Just a Game', duration: '3:56' },
      { id: 607, title: 'Not All Who Wander Are Lost', duration: '4:07' },
      { id: 608, title: 'Yosemite', duration: '5:04' },
      { id: 609, title: 'Breaking Up Slowly', duration: '4:04' },
      { id: 610, title: 'Dance Till We Die', duration: '4:01' },
      { id: 611, title: 'For Free (feat. Zella Day & Weyes Blood)', duration: '4:11' }
    ]
  },
  {
    id: 7,
    name: 'Blue Banisters',
    releaseYear: 2021,
    cover: '/images/album-blue-banisters.png',
    description: '一张充满个人自传色彩的作品，回归了更为简约和内省的创作风格，深入探讨了家庭、成长和个人身份的命题。',
    songs: [
      { id: 701, title: 'Text Book', duration: '5:04' },
      { id: 702, title: 'Blue Banisters', duration: '4:53' },
      { id: 703, title: 'Arcadia', duration: '4:24' },
      { id: 704, title: 'Interlude – The Trio', duration: '1:16' },
      { id: 705, title: 'Black Bathing Suit', duration: '5:19' },
      { id: 706, title: 'If You Lie Down with Me', duration: '4:26' },
      { id: 707, title: 'Beautiful', duration: '3:36' },
      { id: 708, title: 'Violets for Roses', duration: '4:15' },
      { id: 709, title: 'Dealer', duration: '4:35' },
      { id: 710, title: 'Thunder', duration: '4:19' },
      { id: 711, title: 'Wildflower Wildfire', duration: '4:48' },
      { id: 712, title: 'Nectar of the Gods', duration: '4:20' },
      { id: 713, title: 'Living Legend', duration: '4:00' },
      { id: 714, title: 'Cherry Blossom', duration: '3:19' },
      { id: 715, title: 'Sweet Carolina', duration: '3:21' }
    ]
  },
  {
    id: 8,
    name: 'Did You Know That There\'s a Tunnel Under Ocean Blvd',
    releaseYear: 2023,
    cover: '/images/album-ocean-blvd.png',
    description: '一张宏大且内省的作品，融合了福音、民谣和实验性元素，邀请了Jon Batiste、Father John Misty、Bleachers等合作，被评论界誉为另一部杰作。',
    songs: [
      { id: 801, title: 'The Grants', duration: '4:55' },
      { id: 802, title: 'Did You Know That There\'s a Tunnel Under Ocean Blvd', duration: '4:44' },
      { id: 803, title: 'Sweet', duration: '3:36' },
      { id: 804, title: 'A&W', duration: '7:14' },
      { id: 805, title: 'Judah Smith Interlude', duration: '4:36' },
      { id: 806, title: 'Candy Necklace (feat. Jon Batiste)', duration: '5:15' },
      { id: 807, title: 'Jon Batiste Interlude', duration: '3:33' },
      { id: 808, title: 'Kintsugi', duration: '6:18' },
      { id: 809, title: 'Fingertips', duration: '5:48' },
      { id: 810, title: 'Paris, Texas (feat. SYML)', duration: '3:26' },
      { id: 811, title: 'Grandfather Please Stand on the Shoulders of My Father While He\'s Deep-Sea Fishing (feat. RIOPY)', duration: '4:02' },
      { id: 812, title: 'Let the Light In (feat. Father John Misty)', duration: '4:38' },
      { id: 813, title: 'Margaret (feat. Bleachers)', duration: '5:40' },
      { id: 814, title: 'Fishtail', duration: '4:02' },
      { id: 815, title: 'Peppers (feat. Tommy Genesis)', duration: '4:08' },
      { id: 816, title: 'Taco Truck x VB', duration: '5:53' }
    ]
  }
];

/**
 * 根据歌曲ID获取歌曲信息
 * @param {number} songId - 歌曲ID
 * @returns {object|null} 歌曲信息对象，包含 song 和 album 信息
 */
function getSongById(songId) {
  for (let i = 0; i < albums.length; i++) {
    const album = albums[i];
    for (let j = 0; j < album.songs.length; j++) {
      if (album.songs[j].id === songId) {
        return {
          song: album.songs[j],
          album: {
            id: album.id,
            name: album.name,
            releaseYear: album.releaseYear,
            cover: album.cover,
            description: album.description
          }
        };
      }
    }
  }
  return null;
}

/**
 * 根据专辑ID获取专辑信息
 * @param {number} albumId - 专辑ID
 * @returns {object|null} 专辑信息对象
 */
function getAlbumById(albumId) {
  for (let i = 0; i < albums.length; i++) {
    if (albums[i].id === albumId) {
      return albums[i];
    }
  }
  return null;
}

/**
 * 获取所有歌曲的扁平列表
 * @returns {array} 所有歌曲的数组，每首歌包含其所属专辑信息
 */
function getAllSongs() {
  const allSongs = [];
  for (let i = 0; i < albums.length; i++) {
    const album = albums[i];
    for (let j = 0; j < album.songs.length; j++) {
      allSongs.push({
        ...album.songs[j],
        albumId: album.id,
        albumName: album.name,
        albumCover: album.cover,
        releaseYear: album.releaseYear
      });
    }
  }
  return allSongs;
}

module.exports = {
  albums: albums,
  getSongById: getSongById,
  getAlbumById: getAlbumById,
  getAllSongs: getAllSongs
};
