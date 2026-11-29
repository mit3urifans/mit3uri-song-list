const fs = require('fs')
const path = require('path')
const { parseString } = require('@fast-csv/parse')
const cnchar = require('cnchar')

cnchar.use(require('cnchar-poly'), require('cnchar-trad'))

const src = path.join(__dirname, 'music_data.csv')
const dest = path.join(__dirname, '../public/music_list.json')

async function convertSongList() {
    const csv = fs.readFileSync(src, 'utf8')
    const rows = parseString(csv, {
        headers: (headers) => {
            if (!headers.includes('歌名')) {
                throw new Error('CSV 缺少「歌名」列')
            }
            return headers
        },
        ignoreEmpty: true,
    })
    const songs = []

    for await (const row of rows) {
        const songName = row['歌名']
        if (!songName.trim()) continue

        const firstLetter = cnchar.spell(songName).toUpperCase().charAt(0)
        songs.push({
            index: songs.length,
            initial: firstLetter === firstLetter.toLowerCase() ? '' : firstLetter,
            song_name: songName,
            song_translated_name: row['歌名翻译'] ?? '',
            artist: row['原唱'] ?? '',
            date_list: (row['日期'] ?? '').trim().replace(/\s+\d{1,2}:\d{2}:\d{2}/g, '').replace(/-/g, '/'),
            remarks: row['备注'] ?? '',
            language: row['语言'] ?? '',
            song_count: row['次数'] ?? '',
            BVID: row['歌切'] ?? '',
            tag: row['标签'] ?? '',
            sticky_top: 0,
            paid: 0,
            url: '',
        })
    }

    fs.writeFileSync(dest, JSON.stringify(songs))
    console.log(`生成歌单完成，共 ${songs.length} 首`)
}

convertSongList().catch((error) => {
    console.error(`生成歌单失败（${src}）：${error.message}`)
    process.exitCode = 1
})
