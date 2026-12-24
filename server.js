// Server preview Telegram untuk Ruang Kontrol. Node 18+, tanpa dependensi.
const http=require('http'),fs=require('fs'),crypto=require('crypto');
const KEY=process.env.ACCESS_KEY,TOKEN=process.env.BOT_TOKEN,PORT=process.env.PORT||3000;
if(!KEY||KEY.length<12){console.error('Isi ACCESS_KEY (minimal 12 karakter).');process.exit(1)}
const chats=new Map(),cache=new Map();

const ent={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' '};
const clean=h=>h.replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'')
 .replace(/&#(x?)([0-9a-f]+);/gi,(m,x,n)=>{try{return String.fromCodePoint(parseInt(n,x?16:10))}catch{return m}})
 .replace(/&(amp|lt|gt|quot|nbsp);/g,(m,n)=>ent[n]).trim();
const parse=html=>[...html.matchAll(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/g)]
 .map(m=>clean(m[1]).slice(0,200)).filter(Boolean).slice(-3);

// Channel publik: halaman t.me/s/nama, tanpa token
async function publik(name){
 const old=cache.get(name);if(old&&Date.now()-old.at<30000)return old.msg;
 const r=await fetch('https://t.me/s/'+name,{signal:AbortSignal.timeout(8000)});
 const msg=parse(await r.text());
 if(cache.size>200)cache.clear();
 cache.set(name,{at:Date.now(),msg});return msg;
}
// Grup, channel privat, dan bot Anda: lewat bot
async function poll(){
 let offset=0;
 for(;;){
  try{
   const r=await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates?timeout=30&offset=${offset}`,{signal:AbortSignal.timeout(40000)});
   const j=await r.json();
   if(!j.ok)throw new Error(j.description);
   for(const u of j.result){
    offset=u.update_id+1;
    const m=u.message||u.channel_post;if(!m)continue;
    const id=String(m.chat.id),c=chats.get(id)||{id,title:m.chat.title||m.chat.first_name||id,user:(m.chat.username||'').toLowerCase(),msg:[]};
    const who=m.from&&m.chat.type!=='private'?m.from.first_name+': ':'';
    c.msg=[...c.msg,(who+(m.text||m.caption||'[media]')).slice(0,200)].slice(-3);
    chats.set(id,c);
   }
  }catch(e){console.error('Bot:',e.message);await new Promise(s=>setTimeout(s,5000))}
 }
}
const hash=s=>crypto.createHash('sha256').update(String(s)).digest();
const send=(res,code,body,type='application/json')=>{res.writeHead(code,{'content-type':type+'; charset=utf-8','cache-control':'no-store'});res.end(body)};

http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://x');
  if(u.pathname==='/')return send(res,200,fs.readFileSync(__dirname+'/public/index.html'),'text/html');
  if(!u.pathname.startsWith('/api/'))return send(res,404,'{}');
  if(!crypto.timingSafeEqual(hash(req.headers['x-key']),hash(KEY)))return send(res,401,'{}');
  if(u.pathname==='/api/chats')return send(res,200,JSON.stringify([...chats.values()].map(c=>({id:c.id,title:c.title}))));
  if(u.pathname==='/api/preview'){
   const id=u.searchParams.get('id')||'',name=(u.searchParams.get('name')||'').toLowerCase();
   const c=chats.get(id)||(name&&[...chats.values()].find(c=>c.user===name));
   let msg=c?c.msg:[];
   if(!c&&/^\w{4,32}$/.test(name))msg=await publik(name);
   return send(res,200,JSON.stringify({msg}));
  }
  send(res,404,'{}');
 }catch(e){console.error(e.message);send(res,502,'{}')}
}).listen(PORT,()=>console.log('Buka http://localhost:'+PORT));
if(TOKEN)poll();
module.exports={parse};
