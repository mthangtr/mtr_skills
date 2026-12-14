import {writeFileSync} from 'node:fs'
const assets=[
 ['Ha','person','#196563','Hà · chị, 35 tuổi','búi thấp, áo cổ trụ xanh cổ vịt, khuyên tròn vàng','Một phụ nữ Việt 35 tuổi, gò má cao, tóc đen rẽ ngôi. Dáng nghiêng về trước như người quen căn nét.'],
 ['An','person','#cc5332','An · em, 28 tuổi','tóc bob nâu, áo đỏ gạch, cổ kem','Một phụ nữ Việt 28 tuổi mặt tròn, mái hất, đồng tử nâu. Đầu hơi ngẩng, vai mở.'],
 ['may','box','#30251d','Máy ảnh · kích thước và điểm chạm','thân đen, nóc bạc, đèn hẹn giờ đỏ phía sau','Máy ảnh phim 35 mm cổ trên chân ba chạc. Mặt trước có vòng đồng quanh ống kính, nút nhỏ trên nóc, mặt lưng có ô vuông nhỏ.'],
 ['tiem','box','#204746','Địa lý và nguồn sáng','tường xanh dầu, khung gỗ, nắng trái','Tiệm ảnh gia đình Việt Nam cuối thập niên 1990, vắng người. Các ảnh đôi treo trên tường, cửa chớp gỗ bên trái. Để trống giữa phòng.']
].map(([id,kind,color,role,lock,desc])=>({id,kind,color,role,locks:[lock],prompt:desc+' Giữ '+lock+'. '+(id==='tiem'?'Toàn cảnh 2:1 nhìn từ cửa vào, ngang tầm mắt.':'Một bảng tham chiếu ngang, ba góc chính diện, nghiêng và sau lưng cùng tỉ lệ trên nền xám.')+' Phong cách búp bê gỗ sơn mờ, khối giản lược, viền hổ phách từ trái, bóng xanh dịu. Không chữ, không logo.'}))
// id, seconds, camera start and target, field, beat, intent, action, line, speaker, local cue, delivery, cut
const rows=[
 ['S01',3.5,[0,1.54,3.65],[0,1.38,0],26,'Còn một kiểu','Đặt Hà ngoài bức ảnh','Hà nhìn máy rồi nhìn An. An đợi ở bên phải.','Còn một kiểu. Em đứng yên nhé.','Ha',12,77,'Giữ em đứng yên','Ngắt sau “kiểu”, mắt rời máy','Cắt theo ánh mắt Hà'],
 ['S02',3,[-1.48,1.58,.46],[.37,1.52,0],23,'Thiếu một người','Kéo chị ra khỏi vai thợ ảnh','Qua vai Hà, An nghiêng đầu về khoảng trống bên cạnh.','Thế chị đứng bên đấy làm gì?','An',7,63,'Rủ chị vào ảnh','Nhướng mày ở chữ “chị”','Chờ câu chống chế'],
 ['S03',2.5,[1.49,1.58,.47],[-.38,1.52,0],23,'Thói quen','Cho thấy Hà chưa hiểu','Qua vai An, Hà hơi ngẩng đầu.','Thì chụp cho em.','Ha',8,47,'Gạt câu hỏi','Đáp gọn, cằm nhấc nhẹ','Trở lại người đặt câu hỏi'],
 ['S04',3.5,[-.54,1.59,.77],[.56,1.56,0],22,'Câu hỏi cũ','Khơi ký ức bằng một việc quen','An nhìn chị, chậm lại trước hai chữ cuối.','Hồi bé, ai chụp cho hai đứa mình?','An',8,74,'Dẫn chị tự nhớ','Hạ cằm, giữ mắt ở chị','Giữ lại một nhịp chờ'],
 ['S05',2,[.46,1.6,.77],[-.54,1.555,0],23,'Một tiếng','Để Hà tự gọi tên người vắng mặt','Hà đáp rồi im, mắt dừng ở An.','Bố.','Ha',10,31,'Trả lời theo phản xạ','Môi khép, mắt chớp một lần','Trở về An khi câu hỏi đổi nghĩa'],
 ['S06',2.5,[-.54,1.59,.77],[.56,1.56,0],22,'Lật câu hỏi','Bắt đầu câu hỏi, dành phần cuối cho người nghe','An liếc máy rồi ngước lên.','Thế trong cả quyển ảnh ấy…','An',6,54,'Gợi cuốn album','Chậm ở “ấy”, để hở câu','Nối câu thoại qua điểm cắt'],
 ['S07',4,[.46,1.6,.77],[-.54,1.555,0],23,'Khoảng trống','Thấy quyết định trên gương mặt người nghe','Giữ trên Hà. An nói ngoài khung. Hà cúi về nút hẹn giờ.','…có tấm nào có bố không?','An',0,54,'Để chị tự nhận ra','Nhẹ giọng ở “bố”, thôi thúc rồi dừng','Theo hướng mắt xuống nút'],
 ['S08',2,[.22,1.57,1.43],[-.46,1.345,.81],22,'Hẹn giờ','Biến ý nghĩ thành hành động','Tay Hà chạm nút, đèn bật rồi tay rời máy.','','Ha',0,47,'Tự đưa mình vào ảnh','Chạm tại F22, rút tay sau tiếng tách','Cắt khi đèn đỏ nháy'],
 ['S09',4,[0,1.56,3.35],[0,1.38,0],25,'Đổi chỗ','Hà chấp nhận bỏ vị trí sau máy','Hai người dịch về giữa, cùng quay về ống kính.','Dịch vào một tí.','Ha',7,49,'Xin em nhường chỗ','Giọng nhỏ, dứt ở “tí”','Cắt sang góc nhìn của máy ảnh'],
 ['S10',3,[-.36,1.29,.84],[0,1.54,0],44,'Có cả hai','Trả lại một bức hình đủ người','Hai chị em nghiêng đầu vào nhau. Chớp sáng rồi giữ hình.','','An',0,72,'Giữ chị ở lại','Nghiêng đầu về chị, nhìn vào ống kính','Kết trên ảnh tĩnh']
]
let total=0,entry='Hà trái, An phải, máy ở giữa tiền cảnh'
const shots=rows.map(([id,seconds,from,look,fov,beat,intent,action,line,ref,start,stop,task,visible,cut],i)=>{
 const frames=seconds*24;total+=frames
 const exit=['Hà nhìn An','An chờ Hà','Hà ngẩng cằm','An nhìn thẳng chị','Hà lặng đi','An đang hỏi','Hà cúi nhìn máy','Đèn hẹn giờ bật','Hai chị em đứng sát nhau','Ảnh đôi'][i]
 const actors=assets.map(({id:ref},k)=>{
 const x=[-.68,.68,-.36,0][k],y=[0,0,1.29,0][k],z=[0,0,.84,0][k]
 const pos=end=>k<2&&i+end>=9?[(k?1:-1)*.213,0,0]:[x,y,z]
 return {ref,from:pos(0),to:pos(1),turn:k<2&&i<9?(k?-1.22:1.22):0,endTurn:k<2&&i<8?(k?-1.22:1.22):0}
 })
 const to=from.map((v,j)=>v+([.08,0,0,.045,0,0,.14,0,.07,0][i])*(look[j]-v))
 const s={id,frames,beat,intent,action,entry,exit,cut,overlap:0,actors,camera:{from,to,look,endLook:i===6?[-.54,1.50,0]:look,fov,settle:.9},light:{sky:'#1e4046',horizon:'#b36a39',key:'#ffdfac',strength:1.25,sweep:[0,0]},
 titles:line?[{copy:line,start,stop,at:[.5,.91],size:.054,ink:'#fff4d9',fade:0}]:[],
 sound:line?'['+start+','+stop+') '+(ref==='Ha'?'Hà':'An')+' · '+line+' '+visible:i===7?'F22 · Tách nút, tiếng đếm.':'F36 · Màn trập. Để tiếng phòng tan dần.',
 cues:[{ref,start,stop,task,visible}]}
 if(i===6)s.cues.push({ref:'Ha',start:50,stop:96,task:'Tìm cách có mặt trong ảnh',visible:'Im, hạ mắt rồi cúi đầu về máy'})
 entry=exit;return s
})
const p={version:1,id:'kieu-cuoi',locale:'vi',title:'Kiểu cuối',profile:'narrative-film',brief:'Cảnh đối thoại hai chị em trước lúc đóng cửa tiệm ảnh của bố.',audience:'Người từng lớn lên cùng album ảnh gia đình',message:'Người đứng sau máy cũng thuộc về bức ảnh.',response:'Nhận ra vì sao Hà chọn hẹn giờ.',platform:'Màn ngang 2:1',claims:[],assumptions:['Câu chuyện gốc. Bản dựng hình khối. Thoại tổng hợp chỉ có ở bản phối riêng.'],missing:[],fps:24,width:1152,height:576,total,direction:{status:'delegated',owner:'Người dùng giao dựng ví dụ tự chọn',concept:'Một kiểu phim còn lại. Hà định chụp em, An muốn giữ cả chị trong ảnh.',alternatives:['Hai chị em tranh bán tiệm cần thêm bối cảnh và giấy tờ khó đọc trong cảnh ngắn.'],arc:'Trêu → nhớ bố → im lặng → đứng cùng nhau',look:'Tiệm ảnh xanh dầu, nắng mật ong bên trái. Hà xanh bên trái, An đỏ bên phải. Giữ máy phía +Z.'},details:{want:'An muốn chụp cùng chị.',obstacle:'Hà luôn đứng sau máy như bố.',turn:'Hà hiểu vì sao bố vắng mặt trong album.',consequence:'Dùng kiểu cuối để chụp cả hai, không còn cơ hội chụp lại.'},assets,shots}
writeFileSync('project.json',JSON.stringify(p,null,2)+'\n')
