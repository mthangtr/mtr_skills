import fs from 'node:fs'
const views={
grid:[[4,1,9],[-2,1,7],[0,.68,0],31,'Dàn xuất phát'],
lid:[[.2,3,.9],[0,2.7,.55],[0,1.23,0],26,'Khoen bạc'],
rubber:[[2,.52,2.1],[1.7,.44,1.45],[.85,.36,1.62],47,'Vạch lốp'],
eyes:[[.57,1.12,1.5],[.32,1.09,1.32],[0,1.01,-.17],19,'Kính mũ'],
sign:[[0,1,3],[0,1.6,4],[0,5,11],23,'Đèn xuất phát'],
pack:[[.35,.3,5],[0,.16,5.6],[0,0,0],32,'Nhận diện'],
pop:[[0,2.44,1.35],[.12,2.28,.92],[0,1.27,0],27,'Bật nắp'],
launch:[[1.5,.24,-3.9],[.18,.45,-7],[0,.36,-1],37,'Đề pa'],
side:[[6,.64,-1],[6,.48,2],[0,.5,0],30,'Song hành'],
nose:[[.08,.24,3.9],[.2,.42,5],[0,.41,.8],48,'Sát cánh trước'],
chase:[[.3,2.2,-7.5],[-.25,1.65,-6.4],[0,.7,2],38,'Bám đuôi'],
top:[[.01,14,-.8],[.01,9,-.5],[0,0,.65],42,'Từ trên cao'],
pov:[[0,1.39,.11],[0,1.35,.14],[0,.73,12],72,'Trên buồng lái'],
fly:[[4,.55,17],[4,.55,-15],[0,.48,0],44,'Quét ngang'],
kerb:[[1.24,.17,-.05],[1.21,.14,.27],[.87,.34,1.85],59,'Sát mặt đường'],
arc:[[-4,1.35,5],[4,.56,5.4],[0,.5,0],36,'Vòng qua mũi'],
rear:[[-1.7,.4,-4.8],[1,.58,-4.4],[0,.55,-1.4],36,'Đuôi xe'],
aerial:[[-9,13,-13],[3,16,-9],[0,0,3],46,'Toàn khúc cua'],
sweep:[[-6,.9,3],[-6,1.65,-3],[0,.49,0],32,'Đổi phía'],
drop:[[-.6,.23,1.46],[.44,.12,1.64],[0,.16,0],29,'Giọt lạnh'],
duel:[[1.8,3.2,-8],[.5,1.9,-7],[1.32,.6,2],43,'Ép sát'],
pair:[[1.5,14,-.6],[1.5,12,-.3],[1.5,0,.8],50,'Hai làn'],
line:[[7,2,11],[7,2,-11],[1.4,.5,0],40,'Cán đích'],
hero:[[-.48,.34,4.8],[0,.12,5.95],[0,0,0],31,'Giữ nhãn'],
}
// 144 BPM, 24 fps. One beat lasts 10 frames.
const parts=[
'grid4 lid2 rubber2 eyes2 sign2 pack2 pop2',
'launch3 rubber1 side2 nose2 chase3 top2 pov3',
'fly3 kerb2 arc3 rear2 aerial4 side2',
'pov2 rubber1 eyes1 chase2 sweep2 top3 fly3 nose2',
'drop3 lid1 rubber1 launch3 aerial4 pov2 kerb2',
'duel4 eyes1 rear2 pair3 nose2 sweep2 pov2',
'duel3 kerb1 rubber1 eyes1 pair4 sweep2 chase2 nose2',
'line4 rear2 fly2 aerial4 drop2 pack2',
'lid2 drop2 hero12']
let f=0,prev='Đường đua im',shots=[]
const assets=[['rb','column','#1235ae','Lon Red Bull 250 ml','Bạc và xanh, chữ đỏ nguyên bản','Mẫu bao bì Red Bull 250 ml, nhãn chính diện, nắp nhôm, nền trung tính, có hơi nước.'],['car','box','#102046','Xe chính','Xanh đêm, mũi vàng, viền đỏ','Xe đua một chỗ ngồi bánh hở, cánh kép, halo tối, mũ vàng, góc 3/4 thấp.'],['rival','box','#e5ecea','Xe cạnh tranh','Trắng ngà, xanh ngọc','Xe đua bánh hở màu ngà, không nhãn, vệt xanh ngọc, góc cao.'],['track','slab','#383843','Đường đua giả tưởng','Gờ đỏ trắng, trời hoàng hôn','Đường đua ven thành phố, hàng rào tối, khán đài, hoàng hôn vàng san hô. Nền sạch, không xe.']].map(([id,kind,color,role,lock,prompt])=>({id,kind,color,role,locks:[lock],prompt:prompt+' '+lock+'. Ánh sáng cạnh ấm, bóng xanh lạnh, bố cục 2:1.'}))
const acts=['Nén trước xuất phát','Phóng đi','Tăng tốc','Bẻ cua','Nối kim loại và lốp','Bắt kịp','Vượt lên','Về đích','Khóa thương hiệu']
for(const [i,part] of parts.entries())for(const key of part.split(' ')){
 const [,v,b]=key.match(/([a-z]+)(\d+)/),frames=b*10,[from,to,look,fov,beat]=views[v]
 const pack=['lid','drop','pop','pack','hero'].includes(v),pass=!pack&&f>=800&&f<1160
 const list=pack?['rb']:pass?['car','track','rival']:['car','track']
 const exit=beat+' · F'+(f+frames)
 const action=({hero:'Lon xoay về chính diện, giữ nhãn trên nền xanh.',pop:'Khoen nhấc, tiếng xì nối sang động cơ.',sign:'Năm cụm đèn đỏ báo xuất phát.',pair:'Từ trên cao, so mũi hai xe.',duel:'Xe xanh kéo gần xe trắng bên phải.',line:'Băng qua vạch ca rô.',drop:'Trượt máy qua giọt nước và chữ đỏ.',lid:'Bám hình elip của nắp lon.'})[v]||beat+' · '+acts[i].toLowerCase()
 shots.push({id:'S'+String(shots.length+1).padStart(2,'0'),beat,intent:acts[i],action,entry:prev,exit,cut:'Cắt thẳng theo nhịp '+(f/10+Number(b))+' · '+v,frames,overlap:0,camera:{from,to,look,endLook:look,fov,settle:1},light:{sky:'#354178',horizon:'#ff9763',key:'#ffdbaf',strength:2,sweep:[-1,1]},actors:list.map((ref,k)=>({ref,from:[k===2?3:0,0,0],to:[k===2?3:0,0,0]})),titles:[],sound:pack?(v==='pop'?'F4 bật lon, xì ga':v==='hero'?'Chốt nhạc, ngân dài':'Kim loại, tiếng khí'):'Nhịp 144 BPM · '+(f<160?'Chờ đề pa':'Động cơ và gió'),cues:[{ref:list[0],start:0,stop:frames,task:acts[i],visible:action}]})
 f+=frames;prev=exit
}
const p={id:'redline',version:1,profile:'product-commercial',title:'Red Bull  /  Một tiếng bật',locale:'vi',brief:'Quảng cáo Red Bull trên đường đua F1, nhịp nhanh, thay đổi góc liên tục.',audience:'Người mê thể thao tốc độ',message:'Tiếng mở lon trở thành tín hiệu xuất phát.',response:'Nhận ra âm thanh và nhận diện lon.',platform:'2:1 · 24 fps',claims:[],assumptions:['Concept độc lập. Xe và trường đua giả tưởng. Bản phối có tiếng nằm riêng.'],missing:[],width:1200,height:600,fps:24,total:f,direction:{status:'delegated',owner:'Đề bài giao phát triển concept',concept:'Một tiếng bật. Vòng khoen nối sang lốp, tiếng khí chuyển thành tiếng máy.',alternatives:['Bám một vòng đua liên tục làm giảm số điểm nối với lon.'],arc:acts.join(' → '),look:'Xanh đêm, đỏ, vàng nắng. Xe mũi vàng, đối thủ trắng ngọc.'},details:{silhouette:'Lon cao, nhôm bạc, xanh dương',reveal:'S06 mở toàn nhãn',hold:'S'+(shots.length)+' 120 frame'},assets,shots}
console.log(f,shots.length);fs.writeFileSync('project.json',JSON.stringify(p,null,2)+'\n')
