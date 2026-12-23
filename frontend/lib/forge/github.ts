// Import a public GitHub repository straight from the browser.
import {SFile,TEXT_RE,SENSITIVE_RE,mkFile,normPath,pickEntry} from './core';
const MAX_FILES=150,MAX_ONE=1024*1024;
export async function importGitHub(input:string):Promise<{name:string;files:SFile[];entry:string}>{
  const m=input.trim().match(/^(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
  if(!m)throw new Error('اكتب الرابط بهذا الشكل: owner/repo');
  const [,owner,repo]=m;
  const res=await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`);
  if(res.status===403||res.status===429)throw new Error('بلغت حد طلبات GitHub، حاول بعد ساعة.');
  if(!res.ok)throw new Error('تعذر فتح المستودع. تأكد أنه عام وأن الرابط صحيح.');
  const data:{truncated:boolean;tree:{path:string;type:string;mode:string;size?:number}[]}=await res.json();
  const list=data.tree.filter(t=>t.type==='blob'&&t.mode!=='120000'&&TEXT_RE.test(t.path)&&!SENSITIVE_RE.test(t.path)&&!/(^|\/)(node_modules|dist|build|\.next)\//.test(t.path)&&(t.size??0)<=MAX_ONE&&normPath(t.path)===t.path);
  if(data.truncated||list.length>MAX_FILES)throw new Error(`المستودع كبير. الحد ${MAX_FILES} ملفاً نصياً.`);
  if(!list.length)throw new Error('لا توجد ملفات نصية قابلة للاستيراد.');
  const files:SFile[]=[];
  for(let i=0;i<list.length;i+=8)files.push(...await Promise.all(list.slice(i,i+8).map(async t=>{
    const r=await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${t.path.split('/').map(encodeURIComponent).join('/')}`);
    if(!r.ok)throw new Error(`تعذر تنزيل ${t.path}`);
    return mkFile(t.path,await r.text());
  })));
  return {name:repo,files,entry:pickEntry(files)};
}
