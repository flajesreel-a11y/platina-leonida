const {app,BrowserWindow,protocol,net,ipcMain,dialog,Menu,shell}=require('electron');
const REQ=global.__LEO_REQ||require,BUNDLED=global.__LEO_BUNDLED||__dirname;
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const {pathToFileURL}=require('url');
// modo leve: desliga a aceleração de vídeo (ajuda quando o jogo está usando toda a memória da placa)
const CFGF=path.join(app.getPath('userData'),'config.json');let CFG={};try{CFG=JSON.parse(fs.readFileSync(CFGF,'utf8'))}catch{}
if(CFG.leve)app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-renderer-backgrounding');
protocol.registerSchemesAsPrivileged([{scheme:'leo',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);
const RES=app.isPackaged?path.join(process.resourcesPath,'data'):path.join(__dirname,'data');
const SITE=path.join(RES,'site'),RBLOB=path.join(RES,'blob');
const REPO='flajesreel-a11y/platina-leonida',RAW=process.env.LEO_RAW||`https://raw.githubusercontent.com/${REPO}/main/`;
const DLG=(w,o)=>process.env.LEO_AUTO?Promise.resolve({response:0}):dialog.showMessageBox(w,o);
let UD,UBLOB,DBF,DB={},UPD,USITE,UBL,WIN;
function loadDB(){try{DB=JSON.parse(fs.readFileSync(DBF,'utf8'))}catch{try{DB=JSON.parse(fs.readFileSync(path.join(RES,'seed.json'),'utf8'))}catch{DB={}};saveDB()}}
let tm=null;function saveDB(){clearTimeout(tm);tm=setTimeout(()=>{const t=DBF+'.tmp';fs.writeFileSync(t,JSON.stringify(DB));fs.renameSync(t,DBF)},150)}
function flush(){clearTimeout(tm);try{const t=DBF+'.tmp';fs.writeFileSync(t,JSON.stringify(DB));fs.renameSync(t,DBF)}catch{}}
function findBlob(id){if(!/^[0-9a-z]+$/.test(id))return null;for(const d of [UBLOB,UBL,RBLOB]){try{const f=fs.readdirSync(d).find(n=>n===id||n.startsWith(id+'.'));if(f)return path.join(d,f)}catch{}}return null}
const MIME={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.json':'application/json'};
app.whenReady().then(()=>{
  UD=app.getPath('userData');UBLOB=path.join(UD,'fotos');fs.mkdirSync(UBLOB,{recursive:true});UPD=path.join(UD,'atualizacao');USITE=path.join(UPD,'site');UBL=path.join(UPD,'blob');try{const d=JSON.parse(fs.readFileSync(path.join(UPD,'versao.json'),'utf8')).versao;if(!maior(d,app.getVersion()))fs.rmSync(UPD,{recursive:true,force:true})}catch{}DBF=path.join(UD,'progresso.json');loadDB();
  protocol.handle('leo',async req=>{const u=new URL(req.url);let p=decodeURIComponent(u.pathname);
    if(p.startsWith('/_blob/')){const f=findBlob(p.slice(7));if(!f)return new Response('',{status:404});const b=fs.readFileSync(f);return new Response(b,{headers:{'content-type':MIME[path.extname(f)]||'application/json'}})}
    if(p==='/'||p==='')p='/index.html';let f=path.normalize(path.join(USITE,p));if(!f.startsWith(USITE)||!fs.existsSync(f)){f=path.normalize(path.join(SITE,p));if(!f.startsWith(SITE)||!fs.existsSync(f))return new Response('',{status:404})}
    return new Response(fs.readFileSync(f),{headers:{'content-type':MIME[path.extname(f)]||(f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'application/octet-stream')}})});
  ipcMain.handle('db-all',()=>DB);
  ipcMain.handle('db-set',(e,k,v)=>{DB[k]=v;saveDB();return true});
  ipcMain.handle('db-del',(e,k)=>{delete DB[k];saveDB();return true});
  ipcMain.handle('upload',(e,buf,type)=>{const id=crypto.randomBytes(16).toString('hex');const ext={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp','image/gif':'.gif'}[type]||'.bin';fs.writeFileSync(path.join(UBLOB,id+ext),Buffer.from(buf));return id});
  ipcMain.handle('save-file',async(e,name,data)=>{const r=await dialog.showSaveDialog({defaultPath:path.join(app.getPath('documents'),name),filters:[{name:'Backup',extensions:['json']}]});if(r.canceled||!r.filePath)throw new Error('cancelado');fs.writeFileSync(r.filePath,data);return true});
  const w=WIN=new BrowserWindow({width:1400,height:900,title:'Platina Leonida',backgroundColor:'#0f2a2e',webPreferences:{preload:fs.existsSync(path.join(__dirname,'preload.js'))?path.join(__dirname,'preload.js'):path.join(BUNDLED,'preload.js'),contextIsolation:true,sandbox:false}});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('leo://')){e.preventDefault();if(/^https?:/.test(url))shell.openExternal(url)}});
  Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Arquivo',submenu:[{label:'Verificar atualizações',click:()=>checa(true)},{type:'separator'},{label:'Começar do zero (redefinir progresso)…',click:()=>zera()},{type:'separator'},{label:'Abrir pasta das fotos e do progresso',click:()=>shell.openPath(UD)},{type:'separator'},{role:'quit',label:'Sair'}]},{label:'Exibir',submenu:[{label:'Modo leve (sem aceleração de vídeo)',type:'checkbox',checked:!!CFG.leve,click:async it=>{CFG.leve=it.checked;fs.writeFileSync(CFGF,JSON.stringify(CFG));const r=await DLG(WIN,{type:'info',buttons:['Reiniciar agora','Depois'],message:it.checked?'Modo leve ligado.':'Modo leve desligado.',detail:'Use o modo leve se o mapa travar com o jogo aberto. Vale depois de reiniciar o programa.'});if(r.response===0){flush();app.relaunch();app.exit(0)}}},{type:'separator'},{role:'reload',label:'Recarregar'},{role:'togglefullscreen',label:'Tela cheia'},{role:'zoomIn',label:'Aumentar'},{role:'zoomOut',label:'Diminuir'},{role:'resetZoom',label:'Tamanho normal'},{type:'separator'},{role:'toggleDevTools',label:'Ferramentas de desenvolvedor'}]}]));
  w.loadURL('leo://app/index.html');
  setTimeout(()=>checa(false),6000);
});

// ---- atualizações: o repositório guarda versao.json e o pacote da versão (em partes de até 90 MB) ----
const vnum=v=>String(v||'0').replace(/^v/,'').split('.').map(n=>parseInt(n)||0);
const maior=(a,b)=>{const x=vnum(a),y=vnum(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false};
function versaoAtual(){let d='0';try{d=JSON.parse(fs.readFileSync(path.join(UPD,'versao.json'),'utf8')).versao}catch{}return maior(d,app.getVersion())?d:app.getVersion()}
async function baixa(url,out,done,tot){const r=await net.fetch(url,{headers:{'User-Agent':'PlatinaLeonida'},cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status+' em '+url.split('/').pop());const rd=r.body.getReader();for(;;){const{done:d,value}=await rd.read();if(d)break;out.write(Buffer.from(value));done.n+=value.length;if(tot&&WIN)WIN.setProgressBar(Math.min(1,done.n/tot))}}
// apaga o progresso, os pontos, os ajustes e as fotos do usuário; o mapa, o guia e as fotos dos pontos continuam
async function zera(){
  const q=await DLG(WIN,{type:'warning',buttons:['Salvar backup e zerar','Zerar sem backup','Cancelar'],defaultId:0,cancelId:2,noLink:true,message:'Começar do zero?',detail:'Tudo o que você marcou, os pontos que você criou, as posições corrigidas e as fotos que você adicionou serão apagados. O mapa e o guia continuam completos.\n\nRecomendo salvar um backup antes, para poder voltar se precisar.'});
  if(q.response===2)return;
  if(q.response===0){const r=await dialog.showSaveDialog(WIN,{defaultPath:path.join(app.getPath('documents'),'platina-leonida-backup-'+new Date().toISOString().slice(0,10)+'.json'),filters:[{name:'Backup',extensions:['json']}]});if(r.canceled||!r.filePath)return;let txt=null;try{txt=await WIN.webContents.executeJavaScript('typeof pack==="function"?pack():null')}catch{}fs.writeFileSync(r.filePath,txt||JSON.stringify({app:'platina-leonida',versao:app.getVersion(),data:DB}))}
  const c=await DLG(WIN,{type:'warning',buttons:['Sim, zerar tudo','Cancelar'],defaultId:1,cancelId:1,noLink:true,message:'Tem certeza?',detail:'Não dá para desfazer sem o backup.'});
  if(c.response!==0)return;
  DB={};flush();try{for(const f of fs.readdirSync(UBLOB))fs.rmSync(path.join(UBLOB,f),{force:true})}catch{}
  await WIN.webContents.session.clearStorageData({storages:['localstorage','indexdb','cachestorage']});
  WIN.reload();
}
let checando=false;
async function checa(manual){if(checando)return;checando=true;try{
  const r=await net.fetch(RAW+'versao.json?t='+Date.now(),{headers:{'User-Agent':'PlatinaLeonida'},cache:'no-store'});
  if(!r.ok){if(manual)DLG(WIN,{type:'info',message:'Não consegui verificar agora.',detail:'Confira a internet e tente de novo mais tarde.'});return}
  const m=await r.json(),nova=String(m.versao||'0'),atual=versaoAtual();
  if(!maior(nova,atual)){if(manual)DLG(WIN,{type:'info',message:'Você já está na versão mais nova ('+atual+').'});return}
  if(m.programaMinimo&&maior(m.programaMinimo,app.getVersion())){const q=await DLG(WIN,{type:'info',buttons:['Abrir a página','Depois'],message:`A versão ${nova} precisa do instalador novo`,detail:(m.notas||'')+'\n\nBaixe o instalador na página do projeto. Seu progresso e suas fotos continuam.'});if(q.response===0)shell.openExternal(`https://github.com/${REPO}`);return}
  const q=await DLG(WIN,{type:'question',buttons:['Atualizar agora','Depois'],defaultId:0,cancelId:1,message:`Versão ${nova} disponível`,detail:(m.notas||'Correções e novidades.')+'\n\nSeu progresso e suas fotos continuam.'});
  if(q.response!==0)return;
  const tmp=path.join(app.getPath('temp'),'platina-leonida');fs.mkdirSync(tmp,{recursive:true});const dest=path.join(tmp,'pacote-'+nova+'.zip');
  const out=fs.createWriteStream(dest),done={n:0};for(const p of m.partes||[])await baixa(RAW+p,out,done,m.tamanho||0);await new Promise(ok=>out.end(ok));WIN&&WIN.setProgressBar(-1);
  if(m.sha256){const h=crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex');if(h!==m.sha256)throw new Error('o arquivo baixado veio corrompido, tente de novo')}
  const AdmZip=REQ('adm-zip');const z=new AdmZip(dest);const novo=UPD+'.novo';fs.rmSync(novo,{recursive:true,force:true});fs.mkdirSync(novo,{recursive:true});
  if(fs.existsSync(UPD))fs.cpSync(UPD,novo,{recursive:true});let codigo=false;
  for(const e of z.getEntries()){if(e.isDirectory)continue;const n=e.entryName.replace(/\\/g,'/');if(!/^(site|blob|core)\//.test(n)||n.includes('..'))continue;if(n.startsWith('core/'))codigo=true;const f=path.join(novo,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,e.getData())}
  fs.writeFileSync(path.join(novo,'versao.json'),JSON.stringify({versao:nova}));flush();
  fs.rmSync(UPD,{recursive:true,force:true});fs.renameSync(novo,UPD);fs.rmSync(dest,{force:true});
  await DLG(WIN,{type:'info',message:'Atualizado para a versão '+nova+'!',detail:codigo?'O programa vai reiniciar.':'O mapa vai recarregar.'});
  if(codigo){app.relaunch();app.exit(0)}else WIN.reload();
}catch(e){WIN&&WIN.setProgressBar(-1);if(manual)DLG(WIN,{type:'error',message:'A atualização não deu certo.',detail:String(e.message||e)})}finally{checando=false}}
