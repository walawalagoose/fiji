const $=id=>document.getElementById(id),{pts,sample,measure}=study(rows)
const names=['随机抽样','Z 序分组','空间最远点','联合最远点']
const tips=['从全部记录中等概率、不放回地抽取。密集区域通常会留下较多点。','按 Z 形曲线排序，等量分组后每组随机取一点，尽量照顾原来的疏密。','随机选一个起点，每次挑离最近代表点最远的记录。稀疏区更容易被覆盖。','选点距离中加入深度差。平面上相邻的深震和浅震也有机会同时入选。']
let picked=null;let m=2,n=100,seed=1,g=2,view=0,focus=null,budget=100,sel,res
const pct=v=>v.toFixed(1)+'%', lon=v=>v<=180?v+'°E':(360-v).toFixed(2).replace(/\.00$/,'')+'°W'
function buttons(id,labels,idx,fn){
 $(id).replaceChildren(...labels.map((s,i)=>{let a=document.createElement('button');a.textContent=s;if(id==='methods'||id==='views')a.insertAdjacentHTML('afterbegin',id==='methods'?glyph(i):icon(shapes[i]));a.className=i===idx?'on':'';a.setAttribute('aria-pressed',i===idx);a.onclick=()=>fn(i);return a}))
}
const art=(d,size=18)=>'<svg width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+d+'</svg>'
const icon=d=>art('<path d="'+d+'"/>')
const shapes=['M9 5L3 3v16l6 2 6-2 6 2V5l-6-2-6 2v16m6-18v16','M3 3h18v18H3ZM9 3v18m6-18v18M3 9h18M3 15h18','M2 19h20M4 15l5-8 5 5 6-9M9 12v3m5-1v2','M2 6l10-4 10 4-10 4zM2 12l10 4 10-4M2 18l10 4 10-4']
const marks=[[[4,7],[8,4],[17,6],[19,9],[9,11],[6,15],[16,18],[5,19]],[[4,4],[10,5],[19,7],[6,11],[17,13],[4,18],[10,19],[19,19]],[[4,4],[12,4],[20,4],[4,12],[12,12],[20,12],[4,20],[12,20],[20,20]],[[5,3],[11,6],[18,3],[4,12],[13,11],[20,13],[5,20],[11,17],[18,21]]]
function glyph(i){return art(marks[i].map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="1.7" fill="currentColor" stroke="none" opacity="'+(i===3&&j%2?.38:1)+'"/>').join(''),23)}
$('reset').insertAdjacentHTML('afterbegin',icon('M3 4v6h6M3 10a9 9 0 1 1 2 8'))
$('home').innerHTML=icon('M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5')
$('max').insertAdjacentHTML('afterbegin',art('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>'))
document.querySelector('.csv').insertAdjacentHTML('afterbegin',icon('M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5'))
const sea=new Image()
sea.src='relief.webp'
const depth=['#ff6347','#ffab59','#ffdf87','#b2f0df','#52c4ff','#8b94ff'],error=['#7899ac','#ffdd79','#ff8238','#f63550'],density=['#384f67','#429daf','#b9efdb']
const palette=arr=>arr.map(s=>s.slice(1).match(/../g).map(v=>parseInt(v,16)))
const rgb=palette(depth),hot=palette(error),cells=palette(density)
function color(t,series=rgb){
 let f=Math.max(0,Math.min(.999999,t))*(series.length-1),i=Math.floor(f)
 return 'rgb('+series[i].map((v,j)=>Math.round(v+(series[i+1][j]-v)*(f-i))).join(',')+')'
}
const cos=Math.cos(24*Math.PI/180),levels=[1,1.5,2,3,5,8]
let level=0,dx=0,dy=0,hover=null,drag=null
function bound(){
 const a=1-1/levels[level]
 dx=Math.max(-11.42*a,Math.min(11.42*a,dx));dy=Math.max(-15*a,Math.min(15*a,dy))
}
function zoom(step){
 if(!level&&step>0&&focus&&view!==1){dx=focus.x-12.5*cos;dy=(view===3?focus.d/24:focus.y)-15}
 level=Math.min(levels.length-1,Math.max(0,level+step));bound();paint()
}
$('minus').onclick=()=>zoom(-1);$('plus').onclick=()=>zoom(1);$('home').onclick=()=>zoom(-9)
function overview(){level=dx=dy=0;drag=hover=null}
function draw(id,side){
 const el=$(id),w=el.clientWidth,h=el.clientHeight,k=Math.min(3,Math.max(1.5,window.devicePixelRatio||1))
 if(!w||!h)return
 let small=w<310,mode=view,z=levels[level],top=small?32:51,bot=small?17:27
 const scale=Math.min(w/(small?25.7:27),(h-top-bot)/30.8)*z
 let x0=w/2-(12.5*cos+dx)*scale,y0=(h+top-bot)/2-(15+dy)*scale
 const X=x=>x0+x*scale,Y=y=>y0+y*scale,py=p=>mode===3?p.d/24:p.y,L=v=>X((v-165)*cos)
 el.width=Math.round(w*k);el.height=Math.round(h*k)
 const c=el.getContext('2d');c.scale(k,k)
 function line(x,y,a,b,stroke,width=.7){c.lineWidth=width;c.strokeStyle=stroke;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function label(s,x,y,align='center',fill='#c2d3dd',font='12px Arial'){
   c.font=font;c.textAlign=align;c.lineWidth=3;c.strokeStyle='#0d2236bb';c.strokeText(s,x,y);c.fillStyle=fill;c.fillText(s,x,y)
 }
 if(mode!==3&&sea.naturalWidth){
   c.drawImage(sea,L(146.25),Y(-10),67.5*cos*scale,48*scale)
   c.fillStyle=mode===1?'#0e1b2baa':'#0a182524';c.fillRect(0,0,w,h)
 }else{c.fillStyle='#162d40';c.fillRect(0,0,w,h)}
 const tick=z>2?2.5:5
 for(let v=150;v<=205;v+=tick){
   line(L(v),0,L(v),h,v===180?'#ebfaff61':'#d6edff31')
   if(!small&&L(v)>19&&L(v)<w-19&&(scale>10||v%10===0))label(v===180?'180°':lon(v),L(v),h-8)
 }
 for(let t=0;t<=30;t+=tick){
   line(0,Y(t),w,Y(t),'#d6edff31')
   if(!small&&Y(t)>top-3&&Y(t)<h-15)label(mode===3?t*24+(t===0?' km':''):(10+t)+'°S',8,Y(t)+4,'left')
 }
 if(!small&&mode!==3&&mode!==1){
  for(const [name,x,y] of [['斐 济',175.3,16.4],['汤 加',188,21.6],['瓦努阿图',170.6,18.2],['新 西 兰',171.3,38.7]]){
   if(L(x)<40||L(x)>w-18||Y(y-10)<top||Y(y-10)>h-24)continue
   if(!pts.some(p=>Math.abs(X(p.x)-L(x))<(name.length===4?28:19)&&Math.abs(Y(p.y)-Y(y-10)+4)<10))label(name,L(x),Y(y-10),'center','#f1f4f6','13px "Microsoft YaHei", sans-serif')
  }
  if(!level&&w>375)label('S O U T H   P A C I F I C',L(170),Y(19),'center','#a0b7c5','italic 12px Georgia')
 }
 if(small&&mode===3)for(let t of [0,15,30])if(Y(t)>=top&&Y(t)<h-8)label(t*24+'',4,Y(t)+3,'left','#e3edf4','11px Arial')
 let data=side&&mode!==2?sel:pts
 if(mode===1){
   for(let key in res.a){
     let [u,v]=key.split(',').map(Number),count=(side?res.b:res.a)[key]||0
     let x=L(165+g*u),y=Y(g*v),a=g*cos*scale-1,b=g*scale-1
     c.fillStyle=count?color(Math.sqrt(count/data.length/.26),cells):'#573d38'
     c.fillRect(x,y,a,b)
     if(!count){line(x,y,x+a,y+b,'#ff9d68',1.4);line(x+a,y,x,y+b,'#ff9d68',1.4)}
     if(a>35&&count)label(pct(count/data.length*100),x+a/2,y+b/2+4,'center','#fff')
     if(key===picked){c.lineWidth=2.5;c.strokeStyle='#ffcc56';c.strokeRect(x-1,y-1,a+2,b+2)}
   }
 }else{
   const rad=Math.max(1.7,Math.min(5.8,(scale/z)*.296*Math.pow(z,.43)))
   function dot(p,r,fill){c.beginPath();c.arc(X(p.x),Y(py(p)),r,0,2*Math.PI);c.fillStyle=fill;c.fill();c.strokeStyle='#0a1b32a8';c.lineWidth=small?.36:.68;c.stroke()}
   let err=mode===2&&side
   for(let p of err?[...pts].sort((a,b)=>res.detail[a.i].err-res.detail[b.i].err):data)dot(p,rad,err?color(res.detail[p.i].err/600,hot):color((p.d-40)/640))
   let mark=hover||focus
   if(mark){
     const q=res.detail[mark.i].near,p=side&&!err?q:mark
     const x=X(p.x),y=Y(py(p)),r=rad+4
     c.setLineDash([4,3]);line(X(mark.x),Y(py(mark)),X(q.x),Y(py(q)),'#fff',1.6);c.setLineDash([])
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle='white';c.lineWidth=1.7;c.stroke()
     if(x>0&&x<w&&y>0&&y<h)label('#'+p.id+(small?'':' · '+(err?res.detail[p.i].err:p.d)+' km'),x+(x>w/2?-1:1)*(r+5),Math.max(top-1,Math.min(h-18,y+4)),x>w/2?'right':'left','#fff','bold '+(small?11:14)+'px Arial')
   }
 }
 if(!small&&mode!==3){
  label('N',w-25,24,'center','#fff','bold 12px Arial')
  c.fillStyle='#fff';c.beginPath();c.moveTo(w-25,29);c.lineTo(w-31,48);c.lineTo(w-25,44);c.lineTo(w-19,48);c.closePath();c.fill()
 }
 el.style.touchAction=level?'none':'pan-y';el.style.cursor=level?'grab':'crosshair'
 const point=e=>{let b=el.getBoundingClientRect(),x=(e.clientX-b.left-x0)/scale,y=(e.clientY-b.top-y0)/scale
   if(mode===1){let key=Math.floor(x/cos/g)+','+Math.floor(y/g);return res.a[key]?key:null}
   let D=p=>(p.x-x)**2+(py(p)-y)**2
   let p=data.reduce((p,q)=>D(p)<D(q)?p:q)
   return D(p)*scale**2<(small?19:15)**2?p:null
 }
 el.onpointerdown=e=>{if(e.button!==0)return;hover=null;drag={x:e.clientX,y:e.clientY,dx,dy,moved:false};el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
   if(drag&&el.hasPointerCapture(e.pointerId)){
    let u=e.clientX-drag.x,v=e.clientY-drag.y
    if(Math.hypot(u,v)>4)drag.moved=true
    if(level&&drag.moved){dx=drag.dx-u/scale;dy=drag.dy-v/scale;bound();redraw()}
   }else if(e.pointerType==='mouse'&&mode!==1&&!timer){
    let p=point(e);if(hover!==p){hover=p;redraw()}
   }
 }
 el.onpointerleave=()=>{if(hover){hover=null;redraw()}}
 el.onpointercancel=()=>{drag=null}
 el.onpointerup=e=>{if(!drag)return;let move=drag.moved;drag=null;if(move)return
   if(mode===1)picked=point(e);else focus=point(e);hover=null;redraw()}
}
function redraw(){
 draw('c0',0);draw('c1',1)
 let p=hover||focus
 if(view===1&&picked&&res.a[picked]){let a=res.a[picked],b=res.b[picked]||0
   $('probe').innerHTML='<span>原图 '+a+'/1,000（'+pct(a/10)+'）</span><span>样本 '+b+'/'+n+'（'+pct(b/n*100)+'）</span><b>占比变化 '+(b/n*100-a/10>0?'+':'')+(b/n*100-a/10).toFixed(1)+' 个百分点</b>'
 }else if(p&&view!==1){let a=res.detail[p.i];$('probe').innerHTML='<span>#'+p.id+'　'+lon(p.lon)+'　'+(-p.lat)+'°S　'+p.d+' km</span><span>'+(a.kept?'样本保留此点':'最近样本 #'+a.near.id+'　'+a.near.d+' km')+'</span><b>误差 '+a.err+' km</b>'}
 else $('probe').innerHTML='<span>原图有 '+Object.keys(res.a).length+' 个非空网格，样本覆盖了 <b>'+Object.keys(res.b).length+' 个</b>。</span>'
}
function paint(){
 const key=(name,colors,a,b)=>'<div class="key">'+name+'<span>'+a+'</span><i class="ramp" style="background:linear-gradient(90deg,'+colors.join(',')+')"></i><span>'+b+'</span></div>'
 $('legend').innerHTML=view===1?key('格内占比',density,'0%','≥26%')+'<span style="color:#ffae7a">× 抽空的格子</span>':key('震源深度',depth,'40','680 km')+(view===2?key('绝对误差',error,'0','≥600 km'):'')
 $('hint').textContent=view===1?'点击网格，比较同一位置在抽样前后的占比。':view===3?'横轴为经度，纵轴为深度，向下增大。点击圆点查看最近样本。':'点击震源查看深度和最近样本，放大后可拖动两幅图。'
 $('duo').innerHTML=[view===1?'原始占比':view===3?'原始剖面':'全部地震',view===2?'重建误差':names[m]].map((t,i)=>'<div class="board"><canvas id="c'+i+'" aria-label="'+t+'"></canvas><b class="cap">'+t+'<span>'+(i&&view!==2?n:'1,000')+' 条</span></b></div>').join('')
 $('scale').textContent=levels[level]+'×';$('minus').disabled=!level;$('plus').disabled=level===levels.length-1
 redraw()
}
sea.onload=()=>{if(res)redraw()}


function update(){
 buttons('methods',names,m,i=>{if(view===3&&seed===1&&n===100&&focus&&[256,271].includes(focus.id)&&[2,3].includes(i))focus=pts[i===2?270:255];m=i;update()})
 buttons('views',['震源深度','网格占比','重建误差','深度剖面'],view,i=>{if(view!==i)overview();view=i;update()})
 $('why').textContent=tips[m];$('range').value=n;$('grid').value=g;$('n').innerHTML='<b>'+n+'</b> / 1,000';$('range').style.setProperty('--p',(n-20)/3.8+'%');$('num').textContent=n;$('again').textContent='换一组  '+seed+'/30'
 sel=sample(m,n,seed);res=measure(sel,g)
 $('metrics').innerHTML=['网格覆盖率 ↑','占比偏差 ↓','平均深度误差 ↓'].map((v,i)=>`<div class="row">${v}<strong>${[pct(res.cover),pct(res.tv),res.mae.toFixed(1)+' km'][i]}</strong></div>`).join('')
 paint()
}
$('again').onclick=()=>{seed=seed%30+1;update()}
$('reset').onclick=()=>{overview();m=2;n=budget=100;seed=1;g=2;view=0;picked=null;focus=null;update();batch()}
$('grid').onchange=e=>{picked=null;g=+e.target.value;update();batch()}
$('range').oninput=e=>{n=+e.target.value;update();if([50,100,200].includes(n)){budget=n;batch()}}
$('max').onclick=()=>{overview();focus=pts.reduce((a,b)=>res.detail[a.i].err>res.detail[b.i].err?a:b);view=2;update();if(innerWidth<=930)$('lab').scrollIntoView()}
function batch(){
 let bs=[50,100,200]
 buttons('budget',bs.map(x=>x+' 点'),bs.indexOf(budget),i=>{budget=bs[i];batch()})
 let data=stats.filter(a=>a.n===budget&&a.g===g)
 let best=i=>data.reduce((a,b)=>(a.avg[i]-b.avg[i])*(i?-1:1)>0?a:b)
 $('bars').innerHTML=['网格覆盖率 (%) ↑','占比偏差 (%) ↓','深度 MAE (km) ↓'].map((t,i)=>'<div class="chart"><h3>'+t+'</h3>'+data.map(({m,avg,sd})=>`<div class="${best(i).m===m?'best':''}">${names[m]}<i><u style="width:${i===2?avg[i]/Math.max(100,...data.map(d=>d.avg[i]))*100:avg[i]}%"></u></i><span>${avg[i].toFixed(1)} ± ${sd[i].toFixed(1)}</span></div>`).join('')+'</div>').join('')
 loss(data)
 
 $('reading').textContent=`在 ${g}° 网格上保留 ${budget} 点，${names[best(0).m]}覆盖最广（${pct(best(0).avg[0])}）。各格占比最接近原图的是${names[best(1).m]}，偏差为 ${pct(best(1).avg[1])}。按平面最近点估计深度时，${names[best(2).m]}的平均误差最小（${best(2).avg[2].toFixed(1)} km）。`
}
function library(filter=0,index=null){
 let tags=['全部','精读','抽样','邻域','地图表达','读图任务']
 buttons('filters',tags,filter,i=>library(i))
 let ids=refs.map((r,i)=>i).filter(i=>!filter||(filter===1?i<5:refs[i][5]===tags[filter])).sort((a,b)=>refs[a][1]-refs[b][1])
 index=index??(filter===0?0:ids[0])
 $('timeline').innerHTML=ids.map(i=>`<button data-id="${i}" class="${i===index?'active':''}"><small>${refs[i][1]}</small>${refs[i][6]}<span>${i<5?'精读 ':''}[${i+1}]</span></button>`).join('')
 for(let el of $('timeline').children)el.onclick=()=>{library(filter,+el.dataset.id);if(innerWidth<=930)$('paper').scrollIntoView()}
 let [a,y,title,j,doi,tag,q,how,why]=refs[index]
 $('paper').innerHTML=`<small>[${index+1}]　${tag}　 /　${index<5?'精读':'泛读'}</small><h3>${q}</h3><h4>${title}</h4>${a}　${j}, ${y}<p>${how}</p><p>${why}</p><a href="https://doi.org/${doi}" target="_blank" rel="noopener">查看论文</a>`
}

const chapters=[
[4,'读图任务','同一组点，为什么会有两种好样本？','pair','斐济地震实验，左为原图，右为空间最远点样本。','Yuan 等用 8 个数据集比较 7 种方法，分别考察区域密度、类别密度、离群点和整体形状。判断区域密度时参与者更偏好随机抽样，判断形状时蓝噪声表现最好。','先找西北侧的弧线，再看东侧最密的区域。两者的变化一样明显吗？','只看轮廓和疏密，还看不出一个点的邻居换了谁。'],
[0,'空间自相关','高值点 P 身边还是低值吗？','moran','Zhou 等，2020，图 1。左为 Z 序分组，右为属性抽样。','横轴是自身的标准化值，纵轴是 8 个邻居的加权平均。高值周围是低值时落在右下象限。作者在 Z 序分组后结合邻域属性选点，再检查象限是否变化。','对照两侧的 P。在工时数据上保留 10% 的点，类别保留率由 84.43% 升至 90.25%，核密度误差却从 1.835 变为 1.845。','象限只告诉我们高低方向。数值究竟相差多大？'],
[1,'空间插值','距离增加时，属性差异怎样变化？','variogram','Zheng 等，2021，图 3。黑点是实验半方差，曲线是拟合模型。','按距离给点对分组。每组属性差平方的均值除以二，得到该距离的半方差。从 Z 序样本出发，用模拟退火换点，尽量保留空间结构。','沿曲线向右读，达到基台后趋于平缓。职业数据抽样率为 5% 时，克里金插值的均方根误差由 Z 序的 18.91 降至 18.12。','如果目标是寻找少数特殊记录，整体误差最小还合适吗？'],
[2,'用户偏好','哪些点值得留下，由谁判断？','preference','Zhou 等，2023，图 2。上方为局部选择，下方为一维卷积网络。','用户在部分采样圆中结合密度和属性分布标注记录，网络据此预测其他区域的代表点。双向条形图比较属性分布，动态时间规整比较属性关系。','只想研究深震时，可以多选深震。此时要对照用户标注评价选择效果，用完整目录判断发生频率。','选中了代表点，把它的颜色铺满最近区域又会怎样？'],
[3,'区域表达','哪些地方需要更小的采样圆？','disks','GeoVoronoi，图 3。比较 A、B 两处调整前后的圆。','局部类别越混杂，信息熵越高。将半径超过最小值的部分除以 1 加信息熵。两类各半时，这部分缩至原来的一半，边界附近可以留下更多点。','比较下方两个分区。再切换到图 5，检查同一组分区改变颜色映射后的视觉差异。','回到地震实验。固定色标和点径，单独比较选点规则。']]
function guide(i){
 const [id,tag,q,img,cap,how,read,next]=chapters[i]
 buttons('steps',chapters.map(v=>v[1]),i,guide)
 $('case').innerHTML='<figure><button id="zoom" aria-label="放大图片"><img src="'+img+'.png" alt="'+cap+'"></button><figcaption>'+cap+'</figcaption></figure><div><small>精读 ['+(id+1)+']　 /　'+refs[id][0]+'</small><h3>'+q+'</h3><p>'+how+'</p><p>'+read+'</p><p class="bridge">'+next+'</p><button id="forward">'+(i===4?'查看地震剖面':'下一篇 · '+chapters[i+1][1])+'</button> <a href="https://doi.org/'+refs[id][4]+'" target="_blank" rel="noopener">原文</a></div>'
 const fig=$('zoom').querySelector('img')
 if(i>=3){
 let swap=document.createElement('button'),other=false
 swap.textContent=i===3?'查看标注界面':'对比颜色映射'
 swap.onclick=()=>{other=!other;fig.src=(other?(i===3?'cnn':'facets'):img)+'.png';fig.alt=other?(i===3?'Zhou 等，2023，图 1。交互标注与属性分布。':'GeoVoronoi，图 5。左为线性映射，右为自然断点。'):cap;$('case').querySelector('figcaption').textContent=fig.alt;swap.textContent=other?'返回方法图':(i===3?'查看标注界面':'对比颜色映射')}
 $('case').querySelector('figure').append(swap)}
 $('zoom').onclick=()=>{$('big').src=fig.src;$('big').alt=fig.alt;$('light').showModal()}
 $('forward').onclick=()=>{if(i<4){guide(i+1);$('papers').scrollIntoView()}else scene(3)}
}
function scene(v){overview();picked=v===1?"8,5":null;m=2;n=budget=100;seed=1;g=2;view=v;focus=v===3?pts[270]:null;update();batch();$('lab').scrollIntoView()}
$('light').onclick=()=>$('light').close()
guide(0)
function loss(data){
 $('loss').innerHTML='<h3>哪些格子丢掉了份额？</h3><p>以百分点计，橙色表示抽空的格子，蓝色表示仍有点但占比下降的格子。两段之和为占比偏差。横轴范围为 0 到 100。</p>'+data.map(({avg,m})=>'<div class="parts"><b>'+names[m]+'</b><div><i style="width:'+avg[3]+'%"></i><i style="width:'+(avg[1]-avg[3])+'%"></i></div><span><em>'+avg[3].toFixed(2)+'</em> + <strong>'+(avg[1]-avg[3]).toFixed(2)+'</strong></span></div>').join('')
}

let timer=null
const tourFrames=[[2,0,100,'先比较轮廓'],[1,1,100,'Z 序保留 12 条'],[2,1,100,'同一格只剩 2 条'],[2,2,100,'定位第 271 条'],[2,3,100,'相差 575 km'],[3,3,100,'两条记录互换']]
function frame(k){overview();
 [m,view,n]=tourFrames[k];picked=view===1?"8,5":null;g=2;seed=1;budget=100;focus=k<3?null:pts[k===5?255:270];update();batch();$('status').textContent=tourFrames[k][3]
}
function stopTour(){clearInterval(timer);timer=null;$('auto').classList.remove('running');$('auto').textContent='播放对照'}
$('auto').onclick=()=>{if(timer){stopTour();return}$('lab').scrollIntoView();let k=0;frame(k);$('auto').classList.add('running');$('auto').textContent='停止对照';timer=setInterval(()=>{frame(++k);if(k===5)stopTour()},3000)}
document.addEventListener('pointerdown',e=>{if(e.target!==$('auto')){stopTour();$('status').textContent=''}},true)
update();batch();library();window.onresize=paint

new ResizeObserver(()=>{if(res)redraw()}).observe($('duo'))
function currentSection(){
 const id=['papers','batch','lab'].find(k=>$(k).getBoundingClientRect().top<innerHeight*.3)||'lab'
 document.querySelectorAll('nav a').forEach(el=>el.classList.toggle('active',el.hash==='#'+id))
}
addEventListener('scroll',currentSection,{passive:true})
currentSection()
