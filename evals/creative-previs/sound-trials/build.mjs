import fs from 'node:fs'
import { join } from 'node:path'
const out = process.argv[2]
const plans = {
  orbit: [
    'Trạm điều phối nói tiếng Việt, giọng nữ trung trầm, tiết chế, rõ phụ âm. Phi công Hải Âu nói tiếng Việt, nam trẻ, gần mic, hơi thở ngắn. Hai giọng luôn ngoài hình.',
    'Nghe từ khoang lái. Tiếng thông gió rất nhẹ, điện đàm hẹp dải, một tiếng ngắt sóng khô sau câu. Giữ lời rõ, không thêm tiếng nổ ngoài chân không.',
    'Một nốt trầm điện tử dâng ở lúc đổi hướng, rút hết khi nghe lại câu mở đầu.',
  ],
  flood: [
    'Con nói tiếng Việt, giọng trẻ, gấp và lấy hơi giữa hai vế. Mẹ nói tiếng Việt, giọng nữ trầm ấm, ra lệnh ngắn để giữ bình tĩnh.',
    'Đổi phối cảnh từ mái nhà đầy gió sang tiếng cánh quạt lọc qua tai nghe. Giảm tiếng máy ngay trước câu thoại.',
    'Trống thấp tăng nhịp theo đường bay, cắt hẳn trước khi đón bé. Để trống phía sau câu cuối.',
  ],
  memory: [
    'Bé nói tiếng Việt, giọng sáng, tò mò, câu hỏi lên nhẹ ở cuối. Mẹ nói tiếng Việt, giọng ấm gần tai, hạ giọng khi trấn an.',
    'Mưa li ti chuyển từ thấp lên cao. Vòng kim loại khẽ chạm khi rời tay. Gió mở rộng khi rời cầu cảng.',
    'Nhạc thưa, âm ngân kéo ngược. Im hoàn toàn từ 44 đến 50 giây, giữ khoảng trống trước tựa.',
  ],
  horror: [
    'Không lời thoại, không đọc chữ trên màn hình.',
    'Ba tiếng gõ gỗ không đều. Lần đầu ở cuối hành lang, lần sau sát tai trái. Ngắt tiếng ù lúc cửa mở. Tiếng đáp cuối gần và khô.',
    'Tránh nhạc nền liên tục. Dùng âm trầm rất mảnh tăng sức ép, chừa khoảng trống trước tiếng gõ cuối.',
  ],
  depth: [
    'Không thoại, không thuyết minh.',
    'Đặt điểm nghe trong vỏ máy dò. Sonar ngắn có đuôi vang dài, âm đáp mỗi lúc một gần. Tiếng bật chốt khô xuyên qua nền nước.',
    'Dựa vào nhịp sonar để phát triển nhạc. Sau cú ngắt, biến âm đáp thành một nhịp thở khổng lồ.',
  ],
  lantern: [
    'Không lời thoại hay giọng kể.',
    'Nền hội xa ở phía sau. Tách tiếng giấy đèn và gỗ cầu. Lặp hai tiếng chuông ở cử chỉ thứ hai với âm sắc đục hơn.',
    'Để chuông giữ nhịp. Rút toàn bộ âm ở đoạn đứt liên kết, chỉ còn một tiếng chuông khi tựa xuất hiện.',
  ],
}
const orbit = [
  'Trạm điều phối',
  'Phi công Hải Âu',
  'Trạm điều phối',
  'Phi công Hải Âu',
  'Trạm điều phối',
  'Phi công Hải Âu',
  'Trạm điều phối',
]
const act = [
  'Thủ tục thường nhật, đều hơi.',
  'Chặn lời, ngừng ngắn sau câu đầu.',
  'Dứt khoát, hạ thấp giọng.',
  'Dừng sau tên tàu, lấy hơi. Nói nhỏ hơn ở “từ ngày mai”, không kéo kịch tính.',
  'Nén hoảng sợ, nhấn “đừng”.',
  'Quyết định đã rõ, không hét.',
  'Lặp đúng âm sắc đầu phim, như tín hiệu cũ.',
]

const voices = {
  orbit: {
    station: 'Trạm điều phối, nữ trung trầm, tiếng Việt, tiết chế, rõ phụ âm, qua điện đàm.',
    pilot: 'Phi công Hải Âu, nam trẻ, tiếng Việt, gần mic, hơi thở ngắn, qua điện đàm.',
  },
  memory: {
    con: 'Bé nói tiếng Việt, giọng sáng, tò mò, câu hỏi lên nhẹ ở cuối.',
    ma: 'Mẹ nói tiếng Việt, giọng ấm gần tai, hạ giọng khi trấn an.',
  },
  flood: {
    kid: 'Con nói tiếng Việt, giọng trẻ, gấp và lấy hơi giữa hai vế.',
    mom: 'Mẹ nói tiếng Việt, giọng nữ trầm ấm, ra lệnh ngắn để giữ bình tĩnh.',
  },
}
const delivery = {
  orbit: act,
  flood: [
    'Gọi xuyên gió, ngắt sau “Mẹ ơi”.',
    'Thở ra nhẹ trước câu, nhấn “thấy”.',
    'Nói chậm và gần, không hét.',
  ],
  memory: [
    'Tò mò, hơi ngạc nhiên.',
    'Nhẹ nhàng nhắc, nhấn “chặt”.',
    'Ngập ngừng ở giữa câu.',
    'Bật ra trong một hơi.',
    'Gọi rõ, hạ giọng cuối câu.',
    'Quả quyết, lấy hơi trước câu.',
    'Nhỏ dần, để câu hỏi bỏ ngỏ.',
  ],
}
for (const [name, [, ambience, music]] of Object.entries(plans)) {
  const src = new URL('../trailers/' + name + '/', import.meta.url)
  const d = JSON.parse(fs.readFileSync(new URL('film.json', src)))
  delete d.voices
  delete d.audio
  delete d.subtitles
  for (const [i, l] of (d.lines || []).entries()) {
    if (name === 'orbit') l.speaker = orbit[i] === orbit[0] ? 'station' : 'pilot'
    l.delivery = delivery[name][i]
  }
  d.soundDesign = {
    voices: voices[name] || {},
    ambience,
    music,
    mix: voices[name]
      ? 'Giữ giọng rõ, hạ nền trước lời.'
      : 'Không thoại. Ưu tiên hiệu ứng có nguồn trong hình.',
    cues: [],
  }
  if (name === 'flood')
    d.soundDesign.cues.push({
      at: 'pause',
      frames: 120,
      layer: 'silence',
      direction: 'Giữ im hoàn toàn trước tựa phim.',
    })
  if (name === 'depth')
    d.soundDesign.cues.push({
      at: 'turn',
      frames: 12,
      layer: 'foley',
      direction: 'Tiếng lẫy cáp bật, đuôi âm kim loại ngắn.',
    })
  if (name === 'horror') {
    d.events.knock = { after: 'last', frame: 22 }
    d.soundDesign.cues.push({
      at: 'knock',
      frames: 16,
      layer: 'effects',
      direction: 'Một tiếng gõ rất gần, không để vang sang hết cảnh.',
    })
  }
  if (name === 'memory')
    d.soundDesign.cues.push({
      at: 'pause',
      frames: 108,
      layer: 'silence',
      direction: 'Im hoàn toàn khi hai người gần chạm tay.',
    })
  if (name === 'orbit')
    d.soundDesign.cues.push({
      at: 'rS4',
      frames: 12,
      layer: 'effects',
      direction: 'Nhiễu sóng ngắn dưới tiếng gọi, tắt ngay khi nghe rõ mã tàu.',
    })
  if (name === 'lantern')
    d.soundDesign.cues.push({
      at: 'break',
      frames: d.project.shots.find((s) => s.id === 'break').frames,
      layer: 'silence',
      direction: 'Cắt cả nhạc và tiếng hội.',
    })
  const target = join(out, name)
  fs.mkdirSync(target, { recursive: true })
  fs.copyFileSync(new URL('scene.mjs', src), join(target, 'scene.mjs'))
  fs.writeFileSync(join(target, 'film.json'), JSON.stringify(d, null, 2) + '\n')
}
