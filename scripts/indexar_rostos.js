// Uso: node scripts/indexar_rostos.js   (precisa do Playwright com Chromium)
// Lê fotos.json e grava em rostos.json as impressões dos rostos das fotos que ainda não têm.
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{
  await new Promise(ok=>srv.listen(0,ok));
  const fotos=JSON.parse(fs.readFileSync(path.join(root,'fotos.json')));
  const out=path.join(root,'rostos.json');
  const rostos=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):{};
  const b=await chromium.launch();const p=await b.newPage();
  await p.goto(`http://localhost:${srv.address().port}/scripts/indexar_rostos.html`);
  for(const f of fotos){
    if(rostos[f.src])continue;
    rostos[f.src]=await p.evaluate(s=>window.indexar(s),f.src);
    console.log(f.src,rostos[f.src].length,'rosto(s)');
  }
  for(const k of Object.keys(rostos))if(!fotos.some(f=>f.src===k))delete rostos[k];
  fs.writeFileSync(out,JSON.stringify(rostos));
  await b.close();srv.close();
})();
