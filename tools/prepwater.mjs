import fs from 'fs';
const C={lat:30.0465,lon:31.2365};const kx=111320*Math.cos(C.lat*Math.PI/180),ky=110574;
const P=g=>g.map(q=>[+((q.lon-C.lon)*kx).toFixed(1),+(-(q.lat-C.lat)*ky).toFixed(1)]);
const els=JSON.parse(fs.readFileSync('/tmp/cairo/water.json')).elements;
function rings(ways){const segs=ways.map(w=>w.slice());const out=[];
 while(segs.length){let cur=segs.pop();let grow=true;
  while(grow){grow=false;const k=(p)=>p[0]+','+p[1];
   if(k(cur[0])===k(cur[cur.length-1]))break;
   for(let i=0;i<segs.length;i++){const s=segs[i];
    if(k(s[0])===k(cur[cur.length-1])){cur=cur.concat(s.slice(1));segs.splice(i,1);grow=true;break;}
    if(k(s[s.length-1])===k(cur[cur.length-1])){cur=cur.concat(s.slice().reverse().slice(1));segs.splice(i,1);grow=true;break;}
    if(k(s[s.length-1])===k(cur[0])){cur=s.concat(cur.slice(1));segs.splice(i,1);grow=true;break;}
    if(k(s[0])===k(cur[0])){cur=s.slice().reverse().concat(cur.slice(1));segs.splice(i,1);grow=true;break;}}}
  out.push(cur);}
 return out;}
const res=[];
for(const e of els){
 if(e.type==='way'){res.push({o:[P(e.geometry)],i:[]});continue;}
 const o=[],i=[];for(const m of e.members){if(m.type!=='way'||!m.geometry)continue;(m.role==='inner'?i:o).push(P(m.geometry));}
 res.push({o:rings(o),i:rings(i)});}
for(const r of res)console.log(r.o.map(x=>x.length),r.i.map(x=>x.length));
fs.writeFileSync('water.json',JSON.stringify(res));
