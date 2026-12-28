(()=>{let D=null;const subs=[];const ready=window.leo.all().then(d=>{D=d||{}});
const cp=v=>JSON.parse(JSON.stringify(v));
const snap=c=>({metadata:{fromCache:false},docs:Object.keys(D).filter(k=>k.startsWith(c+'/')&&k.split('/').length===2).map(k=>({id:k.split('/')[1],data:()=>cp(D[k])}))});
const fire=c=>subs.forEach(([cc,f])=>{if(cc===c)try{f(snap(cc))}catch(e){console.error(e)}});
const db={doc:k=>({get:async()=>{await ready;return{exists:k in D,data:()=>k in D?cp(D[k]):undefined}},set:async v=>{await ready;D[k]=cp(v);await window.leo.set(k,D[k]);fire(k.split('/')[0])},delete:async()=>{await ready;delete D[k];await window.leo.del(k);fire(k.split('/')[0])}}),
 collection:c=>({onSnapshot:(f,err)=>{subs.push([c,f]);ready.then(()=>f(snap(c)));return()=>{const i=subs.findIndex(s=>s[1]===f);if(i>=0)subs.splice(i,1)}}})};
const assets={upload:async file=>{const b=await file.arrayBuffer();return{id:await window.leo.upload(new Uint8Array(b),file.type)}}};
const downloads={save:async({filename,data})=>window.leo.save(filename,typeof data==='string'?data:JSON.stringify(data))};
window.claude={use:async x=>x==='db'?db:x==='assets'?assets:x==='downloads'?downloads:null};})();
