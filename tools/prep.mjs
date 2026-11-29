import fs from 'fs';
const C={lat:30.0465,lon:31.2365};
const kx=111320*Math.cos(C.lat*Math.PI/180), ky=110574;
const P=g=>g.map(q=>[+((q.lon-C.lon)*kx).toFixed(2), +(-(q.lat-C.lat)*ky).toFixed(2)]);
const roads=JSON.parse(fs.readFileSync('/tmp/cairo/roads.json')).elements;
const bl=JSON.parse(fs.readFileSync('/tmp/cairo/bld.json')).elements;
const W={motorway:14,motorway_link:7,trunk:14,trunk_link:7,primary:12,primary_link:7,secondary:10,tertiary:9,tertiary_link:7,residential:7,unclassified:7,service:5,pedestrian:6};
const out={roads:[],blds:[]};
for(const r of roads){const h=r.tags.highway;if(!W[h]||!r.geometry)continue;
 out.roads.push({t:h,w:W[h],n:r.tags.name||'',d:h!=='pedestrian',p:P(r.geometry)});}
let hs=0;
for(const b of bl){if(!b.geometry||b.geometry.length<4)continue;
 const t=b.tags;let h=parseFloat(t.height)||(parseFloat(t['building:levels'])*3.3)||0;
 if(!h){hs=(hs*1103515245+b.id)%2147483647;h=16+(Math.abs(hs)%1000)/1000*22;}
 const p=P(b.geometry);if(p[0][0]===p[p.length-1][0]&&p[0][1]===p[p.length-1][1])p.pop();
 out.blds.push({h:+h.toFixed(1),p,id:b.id,n:t['name:en']||t.name||''});}
fs.writeFileSync('data.json',JSON.stringify(out));
console.log(out.roads.length,out.blds.length,fs.statSync('data.json').size);
