// Node 和网页共用同一套抽样和评价函数。经度在 180° 附近连续展开。
function study(rows){
 const pts=rows.map(([id,lat,lon,d,m,stations],i)=>({id,lat,lon,d,m,stations,i,x:(lon-165)*Math.cos(24*Math.PI/180),y:-lat-10}))
 const length=pts.length
 function z(p){
   let a=Math.floor(p.x*64),b=Math.floor(p.y*64),v=0
   for(let j=0;j<12;j++)v|=((a>>j&1)<<(2*j))|((b>>j&1)<<(2*j+1))
   return v
 }
 const order=pts.slice().sort((a,b)=>z(a)-z(b))
 const sq=x=>x*x
 const geo=(a,b)=>sq(a.x-b.x)+sq(a.y-b.y)
 function sample(method,n,seed=1){
   let s=seed>>>0
   function rand(){s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296}
   // 先混合种子，避免相邻种子的首个位置接近。
   for(let j=0;j<9;j++)rand()
   if(method===0){
     let v=pts.slice()
     for(let j=0;j<n;j++){let i=j+Math.floor(rand()*(length-j));[v[i],v[j]]=[v[j],v[i]]}
     return v.slice(0,n)
   }
   if(method===1)return Array.from({length:n},(_,i)=>{
     let a=Math.floor(i*length/n),b=Math.floor((i+1)*length/n)
     return order[a+Math.floor(rand()*(b-a))]
   })
   // 维护每个候选点到已选集合的最小距离，每轮加入距离最大的一个点。
   let dist=new Float64Array(length).fill(Infinity),sel=[],p=pts[Math.floor(rand()*length)]
   while(sel.length<n){
     sel.push(p);dist[p.i]=-1
     let best=-1,next
     for(const q of pts){
       let r=geo(p,q)+(method===3?sq((p.d-q.d)/100):0)
       if(r<dist[q.i])dist[q.i]=r
       if(dist[q.i]>best){best=dist[q.i]; next=q}
     }
     p=next
   }
   return sel
 }
 function grid(list,g){
   const h={}
   for(const p of list){
     let k=Math.floor((p.lon-165)/g)+','+Math.floor(p.y/g)
     h[k]=(h[k]||0)+1
   }
   return h
 }
 function measure(sel,g=2){
   const a=grid(pts,g),b=grid(sel,g),keys=Object.keys(a)
   const cover=100*Object.keys(b).length/keys.length
   const tv=50*keys.reduce((s,k)=>s+Math.abs(a[k]/length-(b[k]||0)/sel.length),0)
   const keep=new Set(sel)
   const detail=pts.map(p=>{
     let near=p,min=Infinity
     if(!keep.has(p))for(let q of sel){
       let r=geo(p,q)
       if(r<min||r===min&&q.id<near.id){min=r;near=q}
     }
     return {near,err:Math.abs(p.d-near.d),kept:keep.has(p)}
   })
   const mae=detail.reduce((s,q)=>s+q.err,0)/length
   return {cover,tv,mae,detail,a,b}
 }
 return {pts,sample,measure}
}
if(typeof module!=='undefined')module.exports=study
