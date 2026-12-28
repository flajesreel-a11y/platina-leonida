exports.default=async ctx=>{
  if(ctx.electronPlatformName!=='win32')return;
  const fs=require('fs'),path=require('path');
  const R=await import('resedit');const ResEdit=R.default||R;
  const exe=path.join(ctx.appOutDir,'Platina Leonida.exe');
  const e=ResEdit.NtExecutable.from(fs.readFileSync(exe),{ignoreCert:true});
  const r=ResEdit.NtExecutableResource.from(e);
  const ico=ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname,'icon.ico')));
  const g=ResEdit.Resource.IconGroupEntry.fromEntries(r.entries)[0];
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(r.entries,g?g.id:1,g?g.lang:1033,ico.icons.map(i=>i.data));
  const vi=ResEdit.Resource.VersionInfo.fromEntries(r.entries)[0];
  const lang={lang:1033,codepage:1200};
  vi.setStringValues(lang,{ProductName:'Platina Leonida',FileDescription:'Platina Leonida',CompanyName:'Platina Leonida',OriginalFilename:'Platina Leonida.exe',InternalName:'Platina Leonida',LegalCopyright:''});
  vi.setFileVersion(1,1,0,0,1033);vi.setProductVersion(1,1,0,0,1033);vi.outputToResourceEntries(r.entries);
  r.outputResource(e);fs.writeFileSync(exe,Buffer.from(e.generate()));
  console.log('icone e versao aplicados');
};
