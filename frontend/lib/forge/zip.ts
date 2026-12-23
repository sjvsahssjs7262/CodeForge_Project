// ZIP import/export with path-traversal, size and file-count limits.
import {SFile,TEXT_RE,normPath,pickEntry} from './core';
const MAX_FILES=500,MAX_TOTAL=100*1024*1024,MAX_ONE=25*1024*1024;
export async function importZip(file:File):Promise<{files:SFile[];entry:string}>{
  if(file.size>MAX_TOTAL)throw new Error('حجم الملف يتجاوز 100 ميجابايت.');
  const {default:JSZip}=await import('jszip');const zip=await JSZip.loadAsync(file,{checkCRC32:true});
  const entries=Object.values(zip.files).filter(f=>!f.dir&&!f.name.startsWith('__MACOSX/')&&!f.name.split('/').some(p=>p===''||p==='.DS_Store'));
  if(!entries.length)throw new Error('الأرشيف لا يحتوي ملفات قابلة للقراءة.');if(entries.length>MAX_FILES)throw new Error(`الأرشيف يحتوي أكثر من ${MAX_FILES} ملف.`);
  let total=0;const seen=new Set<string>();let files:SFile[]=[];
  for(const e of entries){const orig=(e as unknown as {unsafeOriginalName?:string}).unsafeOriginalName||e.name;
    if(orig.startsWith('/')||/^[a-z]:[/\\]/i.test(orig)||orig.split(/[\\/]/).some(p=>p==='..')||orig.includes('\0'))throw new Error('الأرشيف يحتوي مساراً غير آمن، لذلك أوقفنا الاستيراد.');
    const path=normPath(e.name);if(!path)continue;if(seen.has(path))throw new Error(`مسار مكرر: ${path}`);seen.add(path);
    if(TEXT_RE.test(path)){const t=await e.async('string');total+=t.length;if(t.length>MAX_ONE)throw new Error(`الملف ${path} كبير جداً.`);files.push({path,kind:'text',data:t});}
    else{const b=await e.async('base64');const n=Math.floor(b.length*3/4);if(n>MAX_ONE)throw new Error(`الملف ${path} كبير جداً.`);total+=n;files.push({path,kind:'bin',data:b});}
    if(total>MAX_TOTAL)throw new Error('الحجم الإجمالي بعد فك الضغط يتجاوز 100 ميجابايت.');}
  if(!files.length)throw new Error('لم يبق أي ملف آمن للاستيراد.');
  const roots=new Set(files.map(f=>f.path.split('/')[0]));
  if(roots.size===1&&files.every(f=>f.path.includes('/'))){const r=[...roots][0]+'/';files=files.map(f=>({...f,path:f.path.slice(r.length)}));}
  return {files,entry:pickEntry(files)};
}
export async function exportZip(files:SFile[]):Promise<Blob>{const {default:JSZip}=await import('jszip');const z=new JSZip();files.forEach(f=>f.kind==='text'?z.file(f.path,f.data):z.file(f.path,f.data,{base64:true}));return z.generateAsync({type:'blob',compression:'DEFLATE'});}
