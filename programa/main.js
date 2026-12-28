// carrega o núcleo do programa: o que veio no instalador, ou um mais novo baixado pela atualização
const {app}=require('electron');const path=require('path'),fs=require('fs');
const vnum=v=>String(v||'0').split('.').map(n=>parseInt(n)||0);
const maior=(a,b)=>{const x=vnum(a),y=vnum(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false};
let alvo=path.join(__dirname,'core.js');
try{const U=path.join(app.getPath('userData'),'atualizacao');const v=JSON.parse(fs.readFileSync(path.join(U,'versao.json'),'utf8')).versao;const c=path.join(U,'core','core.js');if(maior(v,app.getVersion())&&fs.existsSync(c))alvo=c}catch{}
global.__LEO_REQ=require;global.__LEO_BUNDLED=__dirname;
try{require(alvo)}catch(e){console.error(e);if(alvo!==path.join(__dirname,'core.js'))require(path.join(__dirname,'core.js'));else throw e}
