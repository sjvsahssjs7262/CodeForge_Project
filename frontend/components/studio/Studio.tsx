'use client';
import {useDeferredValue,useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {Code2,FolderOpen,Upload,Download,Undo2,Play,TerminalSquare,Bot,Bug,Wrench,Smartphone,Tablet,Monitor,FilePlus,Trash2,Pencil,Flag,Plus,Copy,Send,ScanSearch,Check,X,Files,Eye,FileText,Command} from 'lucide-react';
import ThemeToggle from '../ThemeToggle';
import {SFile,Project,Proposal,TEXT_RE,SENSITIVE_RE,applyChanges,bundlePreview,diffStats,isHtml,lineDiff,mime,normPath,pickEntry,probeScript,uid,mkFile} from '../../lib/forge/core';
import {Issue,analyzeProject} from '../../lib/forge/analyze';
import {validateChanges} from '../../lib/forge/quality';
import {ask as askForge,explainFile,suggest} from '../../lib/forge/ai';
import {AGENT_EXAMPLES,runAgent} from '../../lib/forge/agent';
import {TOOLS,buildDist} from '../../lib/forge/tools';
import {LEARN} from '../../lib/forge/learn';
import {deleteProject,listProjects,saveProject} from '../../lib/forge/store';
import {createBackup,restoreBackup} from '../../lib/forge/backup';
import {importGitHub} from '../../lib/forge/github';
import {exportZip,importZip} from '../../lib/forge/zip';

type Dev='full'|'tablet'|'mobile';type ScanItem={sev:'error'|'warn'|'info';title:string;detail:string};type Report={w:number;items:ScanItem[]};
type Pending={p:Proposal;sel:string[];open:string|null};type Ask={kind:'text'|'yes';title:string;msg?:string;value:string;done:(v:string|boolean|null)=>void};
const LH=21,DEVW:Record<Dev,number>={full:0,tablet:768,mobile:375};
const newProject=(name:string,tpl='t-login'):Project=>{const t=LEARN.find(x=>x.id===tpl)||LEARN[0];const files=Object.entries(t.files).map(([p,d])=>mkFile(p,d));return {id:uid(),name,files,entry:pickEntry(files),updatedAt:Date.now()};};
const sevIcon={error:'●',warn:'▲',info:'○'};
function download(blob:Blob,name:string){const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
const readB64=(f:File)=>new Promise<string>((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(f);});

export default function Studio(){
  const [pid,setPid]=useState('');const [name,setName]=useState('');const [files,setFiles]=useState<SFile[]>([]);const [entry,setEntry]=useState('');const [active,setActive]=useState('');
  const [ready,setReady]=useState(false);const [save,setSave]=useState<'idle'|'saving'|'saved'|'error'>('idle');const [note,setNote]=useState('');
  const [list,setList]=useState<Project[]>([]);const [showProjects,setShowProjects]=useState(false);const [search,setSearch]=useState('');
  const [pane,setPane]=useState<'files'|'editor'|'preview'>('editor');const [termOpen,setTermOpen]=useState(true);const [tab,setTab]=useState<'agent'|'ai'|'errors'>('agent');const [side,setSide]=useState<'preview'|'tools'>('preview');
  const [doc,setDoc]=useState('');const [tick,setTick]=useState(0);const [dev,setDev]=useState<Dev>('full');const [runtime,setRuntime]=useState<{m:string;l:number}[]>([]);const [scan,setScan]=useState<Report|null>(null);
  const [frames,setFrames]=useState<{id:string;w:number;doc:string}[]>([]);const [reports,setReports]=useState<Record<string,Report>>({});
  const [agentLog,setAgentLog]=useState<{who:'u'|'b';lines:string[]}[]>([]);const [aiLog,setAiLog]=useState<{q:string;a:string[]}[]>([]);const [cmd,setCmd]=useState('');const [pending,setPending]=useState<Pending|null>(null);
  const [sevFilter,setSevFilter]=useState<'all'|'error'|'warn'|'info'>('all');const [openIssue,setOpenIssue]=useState('');const [jump,setJump]=useState<{path:string;line:number}|null>(null);
  const [toolIn,setToolIn]=useState('');const [toolOut,setToolOut]=useState('');const [toolErr,setToolErr]=useState('');const [toolLabel,setToolLabel]=useState('');const [canUndo,setCanUndo]=useState(false);
  const [pal,setPal]=useState(false);const [palQ,setPalQ]=useState('');const [palI,setPalI]=useState(0);
  const [dlg,setDlg]=useState<Ask|null>(null);const [busy,setBusy]=useState(false);
  const sdkRef=useRef<{openProject:(p:object,o?:object)=>Promise<void>}|null>(null);const hist=useRef<SFile[][]>([]);const taRef=useRef<HTMLTextAreaElement>(null);const gutRef=useRef<HTMLDivElement>(null);const logEnd=useRef<HTMLDivElement>(null);
  const cur=files.find(f=>f.path===active);const text=cur&&cur.kind==='text'?cur.data:'';
  const deferred=useDeferredValue(files);const issues=useMemo(()=>analyzeProject(deferred),[deferred]);
  const allIssues:Issue[]=useMemo(()=>[...issues,...runtime.map((r,i):Issue=>({id:'rt'+i,file:'(المعاينة)',line:r.l||0,sev:'error',title:'خطأ وقت التشغيل',cause:r.m,fix:'افتح الملف المرتبط بالسكربت وصحّح السبب؛ الخطأ ظهر أثناء تشغيل الصفحة فعلياً.'}))],[issues,runtime]);
  const errLines=useMemo(()=>new Set(issues.filter(i=>i.file===active&&i.sev==='error').map(i=>i.line)),[issues,active]);
  const nErr=allIssues.filter(i=>i.sev==='error').length;
  const askText=(title:string,value='')=>new Promise<string|null>(r=>setDlg({kind:'text',title,value,done:v=>r(v as string|null)}));
  const askYes=(title:string,msg:string)=>new Promise<boolean>(r=>setDlg({kind:'yes',title,msg,value:'',done:v=>r(Boolean(v))}));
  const closeDlg=(v:string|boolean|null)=>{dlg?.done(v);setDlg(null);};
  function open(p:Project){setPid(p.id);setName(p.name);setFiles(p.files);setEntry(p.entry);setActive(p.entry||p.files[0]?.path||'');hist.current=[];setCanUndo(false);setPending(null);setAgentLog([]);setAiLog([]);setRuntime([]);setScan(null);setReports({});}
  function snap(){hist.current=[...hist.current.slice(-29),files];setCanUndo(true);}
  function undo(){const prev=hist.current.pop();if(!prev)return;setFiles(prev);setCanUndo(hist.current.length>0);if(!prev.some(f=>f.path===active))setActive(pickEntry(prev));setNote('تم التراجع عن آخر تغيير.');}

  useEffect(()=>{let on=true;(async()=>{try{const all=await listProjects();const want=new URLSearchParams(location.search).get('open');let p=all.find(x=>x.id===want)||all[0];let l=all;if(!p){p=newProject('مشروعي الأول');await saveProject(p);l=[p];}if(on){setList(l);open(p);}}catch{if(on){open(newProject('مشروع (غير محفوظ)'));setNote('التخزين المحلي غير متاح؛ نزّل ZIP للاحتفاظ بعملك.');}}finally{if(on)setReady(true);}})();return()=>{on=false;};},[]);// eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{if(!ready||!pid)return;setSave('saving');const t=setTimeout(()=>{saveProject({id:pid,name,files,entry,updatedAt:Date.now()}).then(()=>setSave('saved')).catch(()=>setSave('error'));},700);return()=>clearTimeout(t);},[files,entry,name,pid,ready]);
  useEffect(()=>{const t=setTimeout(()=>{setRuntime([]);setScan(null);setDoc(entry&&isHtml(entry)?bundlePreview(files,entry,probeScript('main')):'');},400);return()=>clearTimeout(t);},[files,entry,tick]);
  useEffect(()=>{const h=(e:MessageEvent)=>{const d=e.data as {forge?:unknown;k?:string;m?:string;l?:number;w?:number;items?:ScanItem[]}|null;if(!d||typeof d.forge!=='string')return;
    if(d.k==='err'&&d.forge==='main')setRuntime(r=>r.length<20?[...r,{m:String(d.m),l:d.l||0}]:r);
    if(d.k==='scan'){const rep={w:d.w||0,items:d.items||[]};if(d.forge==='main')setScan(rep);else setReports(r=>({...r,[d.forge as string]:rep}));}};
    window.addEventListener('message',h);return()=>window.removeEventListener('message',h);},[]);
  useEffect(()=>{if(frames.length&&Object.keys(reports).length>=frames.length)setFrames([]);if(!frames.length)return;const t=setTimeout(()=>setFrames([]),7000);return()=>clearTimeout(t);},[reports,frames]);
  useEffect(()=>{if(!jump||active!==jump.path)return;const ta=taRef.current;if(!ta)return;const ls=text.split('\n');let off=0;for(let i=0;i<jump.line-1&&i<ls.length;i++)off+=ls[i].length+1;ta.focus();ta.setSelectionRange(off,off+(ls[jump.line-1]?.length||0));ta.scrollTop=Math.max(0,(jump.line-4)*LH);if(gutRef.current)gutRef.current.scrollTop=ta.scrollTop;setJump(null);},[jump,active,text]);
  useEffect(()=>{logEnd.current?.scrollIntoView({block:'end'});},[agentLog,aiLog,pending,tab]);

  const hasPkg=files.some(f=>f.path==='package.json');
  useEffect(()=>{if(!hasPkg||sdkRef.current)return;import('@stackblitz/sdk').then(m=>{sdkRef.current=m.default as unknown as typeof sdkRef.current;}).catch(()=>{});},[hasPkg]);
  async function openSB(){const pf=files.find(f=>f.path==='package.json');if(!pf)return;if(!(await askYes('تشغيل المشروع في StackBlitz؟','سيتم إرسال ملفات المشروع النصية إلى StackBlitz لتشغيلها خارج CODEFORGE. لن تُرسل ملفات البيئة والمفاتيح الخاصة المعروفة.')))return;
    try{const m=JSON.parse(pf.data);const sc=m.scripts||{};const start=sc.dev?'dev':sc.start?'start':sc.serve?'serve':'';if(!start)return setNote('أضف scripts.dev أو scripts.start في package.json.');
      m.stackblitz={...(m.stackblitz||{}),installDependencies:true,startCommand:'npm run '+start};const out:Record<string,string>={};for(const f of files)if(f.kind==='text'&&!SENSITIVE_RE.test(f.path))out[f.path]=f.data;out['package.json']=JSON.stringify(m,null,2);
      const sdk=sdkRef.current||((await import('@stackblitz/sdk')).default as unknown as NonNullable<typeof sdkRef.current>);await sdk.openProject({title:String(m.name||name).slice(0,60),description:'Launched from CODEFORGE',template:'node',files:out},{newWindow:true});setNote('أُرسل المشروع إلى StackBlitz (الملفات الثنائية والأسرار لا تُرسل).');}
    catch(e){setNote(e instanceof Error?e.message:'تعذر فتح StackBlitz.');}}
  useEffect(()=>{const h=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPalQ('');setPalI(0);setPal(true);}};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[]);
  type Cmd={id:string;label:string;hint:string;run:()=>void};
  const buildCmds=():Cmd[]=>[
    ...files.map(f=>({id:'f:'+f.path,label:f.path,hint:'ملف',run:()=>{setActive(f.path);setPane('editor');}})),
    {id:'run',label:'تشغيل / تحديث المعاينة',hint:'Ctrl+Enter',run:()=>setTick(x=>x+1)},
    {id:'new',label:'ملف جديد',hint:'ملفات',run:()=>{void addFile();}},
    {id:'zip',label:'تصدير المشروع ZIP',hint:'مشروع',run:()=>{void exportZ();}},
    {id:'proj',label:'المشاريع',hint:'مشروع',run:()=>{void refreshList();setShowProjects(true);}},
    {id:'undo',label:'تراجع عن آخر تغيير',hint:'تحرير',run:undo},
    {id:'term',label:'إظهار/إخفاء الطرفية',hint:'Ctrl+`',run:()=>setTermOpen(o=>!o)},
    {id:'errs',label:'فتح كاشف الأخطاء',hint:'طرفية',run:()=>{setTab('errors');setTermOpen(true);}},
    {id:'ai',label:'Forge AI: اشرح المشروع',hint:'طرفية',run:()=>{setTab('ai');setTermOpen(true);setAiLog(l=>[...l,{q:'اشرح المشروع',a:askForge('اشرح المشروع',files,active,entry)}]);}},
    {id:'scan',label:'فحص التصميم لكل الأحجام',hint:'معاينة',run:scanAll},
    {id:'tools',label:'فتح Forge Tools',hint:'أدوات',run:()=>setSide('tools')},
    ...AGENT_EXAMPLES.map(x=>({id:'a:'+x,label:'مطوّر المشروع: '+x,hint:'أمر',run:()=>{setTab('agent');setTermOpen(true);sendAgent(x);}}))];
  const palItems=pal?buildCmds().filter(c=>(c.label+' '+c.hint).toLowerCase().includes(palQ.trim().toLowerCase())).slice(0,14):[];
  function edit(v:string){setFiles(fs=>fs.map(f=>f.path===active?{...f,data:v}:f));}
  function onKey(e:React.KeyboardEvent<HTMLTextAreaElement>){const mod=e.ctrlKey||e.metaKey;
    if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const t=e.currentTarget,s=t.selectionStart;edit(text.slice(0,s)+'  '+text.slice(t.selectionEnd));requestAnimationFrame(()=>{t.selectionStart=t.selectionEnd=s+2;});}
    if(mod&&e.key==='`'){e.preventDefault();setTermOpen(o=>!o);}
    if(mod&&e.key==='Enter'){e.preventDefault();setTick(x=>x+1);}
    if(mod&&e.key.toLowerCase()==='s'){e.preventDefault();saveProject({id:pid,name,files,entry,updatedAt:Date.now()}).then(()=>setNote('تم الحفظ على هذا الجهاز.'));}}
  async function addFile(){const raw=await askText('اسم ومسار الملف الجديد','src/new.html');if(!raw)return;const p=normPath(raw.trim());if(!p||p.includes('\0'))return setNote('المسار غير صالح.');if(files.some(f=>f.path===p))return setNote('يوجد ملف بهذا المسار.');snap();setFiles(fs=>[...fs,mkFile(p,'')]);setActive(p);setPane('editor');}
  async function renameFile(){if(!cur)return;const raw=await askText('المسار الجديد',cur.path);const p=raw?normPath(raw.trim()):'';if(!p||p===cur.path)return;if(files.some(f=>f.path===p))return setNote('يوجد ملف بهذا المسار.');snap();setFiles(fs=>fs.map(f=>f.path===cur.path?{...f,path:p}:f));if(entry===cur.path)setEntry(p);setActive(p);}
  async function delFile(){if(!cur)return;if(!(await askYes('حذف الملف؟',`سيُحذف ${cur.path}. يمكنك التراجع بزر «تراجع».`)))return;snap();const rest=files.filter(f=>f.path!==cur.path);setFiles(rest);setActive(rest[0]?.path||'');if(entry===cur.path)setEntry(pickEntry(rest));}
  async function addUploads(list:FileList|null){if(!list)return;setBusy(true);try{snap();let next=files;for(const f of Array.from(list)){if(f.size>25*1024*1024){setNote(`${f.name} أكبر من 25MB.`);continue;}const p=normPath(f.name);next=next.filter(x=>x.path!==p).concat(TEXT_RE.test(p)?[mkFile(p,await f.text())]:[{path:p,kind:'bin',data:await readB64(f)}]);}setFiles(next);setNote(`أُضيفت ${list.length} ملفات.`);}finally{setBusy(false);}}
  async function importZ(f?:File){if(!f)return;setBusy(true);try{const r=await importZip(f);const p:Project={id:uid(),name:f.name.replace(/\.zip$/i,''),files:r.files,entry:r.entry,updatedAt:Date.now()};await saveProject(p);setList(await listProjects());open(p);setNote(`تم استيراد ${r.files.length} ملفاً.`);}catch(e){setNote(e instanceof Error?e.message:'تعذر استيراد الأرشيف.');}finally{setBusy(false);}}
  async function importGh(){const u=window.prompt('رابط مستودع عام (owner/repo)');if(!u)return;setBusy(true);setNote('جارٍ الاستيراد من GitHub…');try{const r=await importGitHub(u);const p:Project={id:uid(),name:r.name,files:r.files,entry:r.entry,updatedAt:Date.now()};await saveProject(p);setList(await listProjects());open(p);setNote(`تم استيراد ${r.files.length} ملفاً نصياً من GitHub.`);}catch(e){setNote(e instanceof Error?e.message:'تعذر الاستيراد من GitHub.');}finally{setBusy(false);}}
  async function exportZ(){setBusy(true);try{download(await exportZip(files),(name||'project')+'.zip');setNote('تم تنزيل ZIP.');}catch{setNote('تعذر إنشاء ZIP.');}finally{setBusy(false);}}
  async function renameProject(){const v=await askText('اسم المشروع',name);if(v&&v.trim())setName(v.trim());}
  async function refreshList(){try{setList(await listProjects());}catch{}}
  async function backupAll(){try{if(pid)await saveProject({id:pid,name,files,entry,updatedAt:Date.now()});download(await createBackup(),`codeforge-backup-${new Date().toISOString().slice(0,10)}.json`);setNote('تم تنزيل نسخة احتياطية من كل المشاريع.');}catch{setNote('تعذر إنشاء النسخة الاحتياطية.');}}
  async function restoreAll(f?:File){if(!f)return;try{const n=await restoreBackup(f);await refreshList();setNote(`تمت استعادة ${n} من المشاريع.`);}catch(e){setNote(e instanceof Error?e.message:'تعذرت الاستعادة.');}}
  // Save immediately when the tab is hidden, and ask the browser not to evict local storage.
  useEffect(()=>{if(!ready||!pid)return;const flush=()=>{if(document.visibilityState==='hidden')saveProject({id:pid,name,files,entry,updatedAt:Date.now()}).catch(()=>setSave('error'));};document.addEventListener('visibilitychange',flush);return()=>document.removeEventListener('visibilitychange',flush);},[ready,pid,name,files,entry]);
  useEffect(()=>{navigator.storage?.persist?.().catch(()=>{});},[]);
  async function createProject(){const v=await askText('اسم المشروع الجديد','مشروع جديد');if(!v)return;const p=newProject(v.trim());await saveProject(p);await refreshList();open(p);setShowProjects(false);}
  async function dupProject(p:Project){const c={...p,id:uid(),name:p.name+' (نسخة)',updatedAt:Date.now()};await saveProject(c);await refreshList();}
  async function delProject(p:Project){if(!(await askYes('حذف المشروع؟',`سيُحذف «${p.name}» نهائياً من هذا الجهاز.`)))return;await deleteProject(p.id);const l=await listProjects();setList(l);if(p.id===pid){if(l[0])open(l[0]);else{const n=newProject('مشروع جديد');await saveProject(n);open(n);setList([n]);}}}
  function scanAll(){if(!entry||!isHtml(entry))return;setReports({});setFrames([375,768,1280].map(w=>({id:'w'+w,w,doc:bundlePreview(files,entry,probeScript('w'+w))})));setSide('preview');}

  function sendAgent(t:string){const q=t.trim();if(!q)return;setCmd('');const r=runAgent(q,files,entry);const log=[...agentLog,{who:'u' as const,lines:[q]}];
    if('error' in r){setAgentLog([...log,{who:'b',lines:[r.error]}]);return;}
    setPending({p:r,sel:r.changes.map(c=>c.path),open:null});setAgentLog([...log,{who:'b',lines:[...r.summary,'راجع التغييرات أدناه ثم اعتمدها.']}]);}
  const curText=(p:string)=>files.some(f=>f.path===p)?(files.find(f=>f.path===p) as SFile).data:null;
  const stale=(c:{path:string;before:string|null})=>curText(c.path)!==c.before;
  const stats=useMemo(()=>pending?pending.p.changes.map(c=>diffStats(lineDiff(c.before??'',c.after))):[],[pending]);
  function applyPending(){if(!pending)return;const ch=pending.p.changes.filter(c=>pending.sel.includes(c.path));if(!ch.length)return setNote('لا توجد تغييرات محددة للاعتماد.');const gate=validateChanges(files,ch);if(!gate.ok){setNote('أُوقف الاعتماد: '+gate.blocked.slice(0,2).join(' '));setAgentLog(l=>[...l,{who:'b',lines:['بوابة الجودة منعت اعتماد التغييرات:',...gate.blocked.slice(0,5),...gate.warnings]}]);return;}snap();const next=applyChanges(files,ch);setFiles(next);setActive(ch[0].path);if(!entry||!next.some(f=>f.path===entry))setEntry(pickEntry(next));setAgentLog(l=>[...l,{who:'b',lines:[`✓ تم اعتماد ${ch.length} ملف. يمكنك التراجع بزر «تراجع».`]}]);setPending(null);setTick(x=>x+1);}
  function propose(p:Proposal){setPending({p,sel:p.changes.map(c=>c.path),open:null});setTab('agent');setTermOpen(true);setAgentLog(l=>[...l,{who:'b',lines:[...p.summary,'راجع التغييرات ثم اعتمدها.']}]);}
  function fixIssue(i:Issue){const f=files.find(x=>x.path===i.file);if(!f||f.kind!=='text'||!i.auto)return;const after=i.auto.apply(f.data);if(after===f.data)return setNote('لا يوجد ما يُصلح.');propose({title:i.auto.label,summary:[`إصلاح: ${i.title}`],changes:[{path:f.path,before:f.data,after,note:i.auto.label}]});}
  function sendAi(t:string){const q=t.trim();if(!q)return;setCmd('');setAiLog(l=>[...l,{q,a:askForge(q,files,active,entry)}]);}
  function runTool(id:string){const t=TOOLS.find(x=>x.id===id);if(!t)return;const src=toolIn.trim()?toolIn:text;setToolErr('');setToolLabel(t.label);try{setToolOut(t.run(src));}catch(e){setToolOut('');setToolErr(e instanceof Error?e.message:'تعذر تنفيذ الأداة.');}}
  function dist(){const r=buildDist(files);if(!r.changes.length)return setNote('لا توجد ملفات HTML/CSS/JS/JSON صالحة للضغط.');propose({title:'ضغط المشروع',summary:[`سأنشئ نسخاً مضغوطة في dist/ دون المساس بملفاتك: ${r.before} ← ${r.after} حرفاً (${Math.round((1-r.after/Math.max(1,r.before))*100)}٪ توفير).`],changes:r.changes});}
  const shown=files.filter(f=>f.path.toLowerCase().includes(search.trim().toLowerCase())).slice().sort((a,b)=>a.path.localeCompare(b.path));
  const lines=text.split('\n').length;const gutter=useMemo(()=>Array.from({length:lines},(_,i)=>i+1).join('\n'),[lines]);
  const shownIssues=allIssues.filter(i=>sevFilter==='all'||i.sev===sevFilter);
  const merged=Object.entries(reports).sort((a,b)=>a[1].w-b[1].w);

  return <div className="st-root" data-pane={pane}>
    <header className="st-top"><Link className="brand" href="/" aria-label="الرئيسية"><span className="brand-mark"><Code2 size={19}/></span><span className="st-brand-t">Forge Studio</span></Link>
      <button className="st-proj" onClick={renameProject} title="إعادة تسمية المشروع"><FileText size={14}/>{name||'…'}</button><span className={`st-save ${save}`}>{save==='saving'?'يحفظ…':save==='saved'?'محفوظ محلياً':save==='error'?'تعذر الحفظ':''}</span>
      <div className="st-actions"><button className="st-btn" onClick={()=>{refreshList();setShowProjects(true);}}><FolderOpen size={15}/><span>المشاريع</span></button>
        <label className="st-btn"><Upload size={15}/><span>استيراد ZIP</span><input type="file" accept=".zip" hidden onChange={e=>{void importZ(e.target.files?.[0]);e.target.value='';}}/></label>
        <button type="button" className="st-btn" disabled={busy} onClick={()=>void importGh()}><FolderOpen size={15}/><span>من GitHub</span></button>
        <button className="st-btn" onClick={exportZ} disabled={busy}><Download size={15}/><span>تصدير ZIP</span></button>
        <button className="st-btn" onClick={undo} disabled={!canUndo}><Undo2 size={15}/><span>تراجع</span></button>
        {hasPkg&&<button className="st-btn" onClick={openSB}><Play size={15}/><span>StackBlitz</span></button>}<button className="st-btn dark" onClick={()=>setTick(x=>x+1)}><Play size={15}/><span>تشغيل</span></button>
        <button className="st-btn" onClick={()=>{setPalQ('');setPalI(0);setPal(true);}} title="لوحة الأوامر (Ctrl+K)" aria-label="لوحة الأوامر"><Command size={15}/><span>أوامر</span></button><button className={`st-btn${termOpen?' on':''}`} onClick={()=>setTermOpen(o=>!o)}><TerminalSquare size={15}/><span>الطرفية</span>{nErr>0&&<b className="st-badge">{nErr}</b>}</button><ThemeToggle/></div></header>
    <main id="main" className="st-main">
      <aside className="st-files" aria-label="ملفات المشروع"><div className="st-head"><strong>الملفات</strong><span>{files.length}</span>
        <button className="st-ic" onClick={addFile} title="ملف جديد"><FilePlus size={15}/></button><label className="st-ic" title="رفع ملفات"><Plus size={15}/><input type="file" multiple hidden onChange={e=>{void addUploads(e.target.files);e.target.value='';}}/></label></div>
        <input className="st-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث عن ملف…" aria-label="بحث في الملفات"/>
        <div className="st-tree">{shown.map(f=><button key={f.path} className={`st-file${f.path===active?' act':''}`} style={{paddingInlineStart:10+(f.path.split('/').length-1)*12}} onClick={()=>{setActive(f.path);setPane('editor');}} dir="ltr"><span>{f.path}</span>{f.path===entry&&<small>بداية</small>}{f.kind==='bin'&&<small>ثنائي</small>}</button>)}</div>
        {cur&&<div className="st-fileact"><button className="st-ic" onClick={()=>setEntry(cur.path)} title="تعيين كملف بداية"><Flag size={14}/></button><button className="st-ic" onClick={renameFile} title="إعادة تسمية"><Pencil size={14}/></button><button className="st-ic danger" onClick={delFile} title="حذف"><Trash2 size={14}/></button></div>}</aside>
      <section className="st-editor" aria-label="المحرر"><div className="st-head" dir="ltr"><strong>{active||'—'}</strong>{cur&&<span>{lines} سطر</span>}<small className="st-keys" dir="rtl">Ctrl+Enter تشغيل · Ctrl+S حفظ · Tab مسافة</small></div>
        {cur&&cur.kind==='text'?<div className="st-code" dir="ltr"><div className="st-gut" ref={gutRef} aria-hidden="true"><pre>{gutter}</pre>{[...errLines].map(l=><i key={l} style={{top:(l-1)*LH+10}}/>)}</div>
          <textarea ref={taRef} className="st-ta" value={text} onChange={e=>edit(e.target.value)} onKeyDown={onKey} onScroll={e=>{if(gutRef.current)gutRef.current.scrollTop=e.currentTarget.scrollTop;}} spellCheck={false} wrap="off" aria-label="محرر الكود" autoCapitalize="off" autoCorrect="off"/></div>
          :<div className="st-empty">{cur?<><p>ملف ثنائي ({mime(cur.path)}) — يُستخدم كأصل في المعاينة.</p>{cur.path&&/^image\//.test(mime(cur.path))&&<img alt={cur.path} src={`data:${mime(cur.path)};base64,${cur.data}`} style={{maxWidth:'60%',maxHeight:240}}/>}</>:<p>اختر ملفاً أو أنشئ واحداً.</p>}</div>}</section>
      <section className="st-side" aria-label="المعاينة والأدوات"><div className="st-tabs" role="tablist"><button role="tab" aria-selected={side==='preview'} className={side==='preview'?'on':''} onClick={()=>setSide('preview')}><Eye size={14}/> Forge Preview</button><button role="tab" aria-selected={side==='tools'} className={side==='tools'?'on':''} onClick={()=>setSide('tools')}><Wrench size={14}/> Forge Tools</button></div>
        {side==='preview'?<div className="st-prev"><div className="st-ptool"><div role="group" aria-label="حجم الشاشة">{([['full',Monitor,'كامل'],['tablet',Tablet,'768'],['mobile',Smartphone,'375']] as const).map(([k,I,l])=><button key={k} className={`st-ic${dev===k?' on':''}`} onClick={()=>setDev(k)} title={l}><I size={15}/><small>{l}</small></button>)}</div><button className="st-btn" onClick={scanAll}><ScanSearch size={14}/><span>فحص كل الأحجام</span></button></div>
          <div className="st-stage">{doc?<iframe key={tick+':'+dev} title="معاينة المشروع" srcDoc={doc} sandbox="allow-scripts allow-forms allow-modals allow-popups" style={{width:DEVW[dev]?DEVW[dev]:'100%'}}/>:<div className="st-empty"><p>{entry&&!isHtml(entry)?'ملف البداية ليس صفحة HTML. عيّن صفحة HTML كملف بداية (أيقونة العلم).':'لا توجد صفحة HTML للمعاينة.'}</p></div>}</div>
          <div className="st-report"><strong>فحص التصميم</strong>{merged.length===0&&!scan&&<p className="st-mut">{doc?'يُفحص العرض الحالي تلقائياً بعد التحميل. اضغط «فحص كل الأحجام» لمقارنة الجوال واللوحي والحاسوب.':'—'}</p>}
            {(merged.length?merged:scan?[['now',scan] as [string,Report]]:[]).map(([k,r])=><div key={k} className="st-rep"><b>{r.w}px</b>{r.items.length===0?<span className="st-ok">✓ لا مشاكل</span>:<ul>{r.items.map((it,i)=><li key={i} className={it.sev}><b>{it.title}</b><span>{it.detail}</span></li>)}</ul>}</div>)}</div></div>
        :<div className="st-tools"><p className="st-mut">اكتب أو الصق نصاً في المدخل، أو اتركه فارغاً لاستخدام الملف الحالي.</p><textarea className="st-tin" dir="ltr" value={toolIn} onChange={e=>setToolIn(e.target.value)} placeholder="المدخل (اختياري)" aria-label="مدخل الأداة"/>
          {(['JSON','HTML','CSS','JavaScript','تحويلات'] as const).map(g=><div key={g} className="st-tg"><b>{g}</b><div>{TOOLS.filter(t=>t.group===g).map(t=><button key={t.id} className="st-chip" onClick={()=>runTool(t.id)} title={t.hint}>{t.label}</button>)}</div></div>)}
          <div className="st-tg"><b>المشروع</b><div><button className="st-chip" onClick={dist}>ضغط المشروع إلى dist/</button></div></div>
          {toolErr&&<p className="st-bad" role="alert">{toolErr}</p>}
          {toolOut&&<div><div className="st-head"><strong>النتيجة: {toolLabel}</strong><button className="st-btn" onClick={()=>{navigator.clipboard?.writeText(toolOut);setNote('تم النسخ.');}}><Copy size={13}/> نسخ</button>{cur&&!toolIn.trim()&&cur.kind==='text'&&<button className="st-btn dark" onClick={()=>{snap();edit(toolOut);setToolOut('');setNote('طُبّقت النتيجة على الملف. يمكنك التراجع.');}}>تطبيق على الملف</button>}</div><textarea className="st-tin" dir="ltr" readOnly value={toolOut} aria-label="نتيجة الأداة"/></div>}</div>}
      </section>
    </main>
    <nav className="st-panes" aria-label="تبديل الأجزاء"><button className={pane==='files'?'on':''} onClick={()=>setPane('files')}><Files size={16}/>الملفات</button><button className={pane==='editor'?'on':''} onClick={()=>setPane('editor')}><Code2 size={16}/>المحرر</button><button className={pane==='preview'?'on':''} onClick={()=>setPane('preview')}><Eye size={16}/>المعاينة</button></nav>
    {termOpen&&<section className="st-term" aria-label="الطرفية"><div className="st-tabs" role="tablist"><button role="tab" aria-selected={tab==='agent'} className={tab==='agent'?'on':''} onClick={()=>setTab('agent')}><Bot size={14}/> مطوّر المشروع</button><button role="tab" aria-selected={tab==='ai'} className={tab==='ai'?'on':''} onClick={()=>setTab('ai')}><TerminalSquare size={14}/> Forge AI</button><button role="tab" aria-selected={tab==='errors'} className={tab==='errors'?'on':''} onClick={()=>setTab('errors')}><Bug size={14}/> كاشف الأخطاء{allIssues.length>0&&<b className={`st-badge${nErr?'':' soft'}`}>{allIssues.length}</b>}</button><button className="st-ic" onClick={()=>setTermOpen(false)} aria-label="إغلاق الطرفية"><X size={15}/></button></div>
      <div className="st-tbody">
        {tab==='agent'&&<>{agentLog.length===0&&<div className="st-hint"><p>اكتب ما تريده بالعربية وسأجهّز التعديلات لتراجعها قبل اعتمادها:</p><div>{AGENT_EXAMPLES.map(x=><button key={x} className="st-chip" onClick={()=>sendAgent(x)}>{x}</button>)}</div></div>}
          {agentLog.map((m,i)=><div key={i} className={`st-msg ${m.who}`}>{m.lines.map((l,j)=><p key={j}>{l}</p>)}</div>)}
          {pending&&<div className="st-prop"><div className="st-head"><strong>{pending.p.title}</strong><button className="st-btn dark" onClick={applyPending} disabled={!pending.sel.length}><Check size={14}/> اعتماد المحدد ({pending.sel.length})</button><button className="st-btn" onClick={()=>{setPending(null);setAgentLog(l=>[...l,{who:'b',lines:['تم رفض الاقتراح ولم يتغير شيء.']}]);}}>رفض</button></div>
            {pending.p.changes.map((c,i)=>{const old=stale(c);const o=pending.open===c.path;return <div key={c.path} className="st-chg"><div className="st-chgh"><input type="checkbox" checked={pending.sel.includes(c.path)&&!old} disabled={old} onChange={e=>setPending({...pending,sel:e.target.checked?[...pending.sel,c.path]:pending.sel.filter(x=>x!==c.path)})} aria-label={`اعتماد ${c.path}`}/><code dir="ltr">{c.path}</code><small>{c.before===null?'جديد':'تعديل'}</small><span className="st-add">+{stats[i]?.add??0}</span><span className="st-del">−{stats[i]?.del??0}</span>{old&&<em>تغيّر الملف منذ الاقتراح</em>}<button className="st-chip" onClick={()=>setPending({...pending,open:o?null:c.path})}>{o?'إخفاء':'عرض التغيير'}</button></div>
              {o&&<pre className="st-diff" dir="ltr">{lineDiff(c.before??'',c.after,2).slice(0,400).map((r,k)=><div key={k} className={'d'+(r.t==='+'?'a':r.t==='-'?'r':'n')}><b>{r.t==='…'?'':r.t}</b>{r.s||' '}</div>)}</pre>}</div>;})}</div>}
          <div ref={logEnd}/></>}
        {tab==='ai'&&<>{aiLog.length===0&&<div className="st-hint"><p>Forge AI يقرأ مشروعك الفعلي ويجيب محلياً دون أي خدمة خارجية:</p><div>{['اشرح المشروع','خريطة المشروع','تقييم الجودة','اشرح الملف الحالي','ما المشاكل؟','اقترح تحسينات'].map(x=><button key={x} className="st-chip" onClick={()=>sendAi(x)}>{x}</button>)}</div></div>}
          {aiLog.map((m,i)=><div key={i}><div className="st-msg u"><p>{m.q}</p></div><div className="st-msg b">{m.a.map((l,j)=><p key={j} className={l.includes('\n')?'st-pre':''}>{l}</p>)}</div></div>)}<div ref={logEnd}/></>}
        {tab==='errors'&&<><div className="st-ehead"><div role="group" aria-label="تصفية">{(['all','error','warn','info'] as const).map(s=><button key={s} className={`st-chip${sevFilter===s?' on':''}`} onClick={()=>setSevFilter(s)}>{s==='all'?`الكل ${allIssues.length}`:s==='error'?`أخطاء ${allIssues.filter(i=>i.sev==='error').length}`:s==='warn'?`تحذيرات ${allIssues.filter(i=>i.sev==='warn').length}`:`ملاحظات ${allIssues.filter(i=>i.sev==='info').length}`}</button>)}</div>
          {issues.some(i=>i.auto)&&<button className="st-btn dark" onClick={()=>sendAgent('أصلح كل المشاكل')}>أصلح كل ما يمكن تلقائياً</button>}</div>
          {shownIssues.length===0?<p className="st-ok">✓ لا توجد {sevFilter==='all'?'مشاكل':'عناصر في هذا التصنيف'}.</p>:shownIssues.map(i=><div key={i.id} className={`st-issue ${i.sev}`}><button className="st-irow" onClick={()=>setOpenIssue(openIssue===i.id?'':i.id)} aria-expanded={openIssue===i.id}><span>{sevIcon[i.sev]}</span><b>{i.title}</b><code dir="ltr">{i.file}{i.line?`:${i.line}`:''}</code></button>
            {openIssue===i.id&&<div className="st-idet"><p><b>السبب:</b> {i.cause}</p><p><b>الحل:</b> {i.fix}</p><div>{files.some(f=>f.path===i.file)&&<button className="st-chip" onClick={()=>{setActive(i.file);setPane('editor');setJump({path:i.file,line:Math.max(1,i.line)});}}>اذهب إلى السطر</button>}{i.auto&&<button className="st-chip on" onClick={()=>fixIssue(i)}>{i.auto.label}</button>}</div></div>}</div>)}
          {allIssues.length>0&&<div className="st-hint"><button className="st-chip" onClick={()=>{setTab('ai');setAiLog(l=>[...l,{q:'اقترح تحسينات',a:suggest(files,issues)}]);}}>اقتراحات التحسين</button><button className="st-chip" onClick={()=>{setTab('ai');setAiLog(l=>[...l,{q:'اشرح الملف الحالي',a:cur?explainFile(cur):['لا يوجد ملف مفتوح.']}]);}}>اشرح الملف الحالي</button></div>}</>}
      </div>
      {tab!=='errors'&&<form className="st-cmd" onSubmit={e=>{e.preventDefault();tab==='agent'?sendAgent(cmd):sendAi(cmd);}}><span aria-hidden="true">›</span><input value={cmd} onChange={e=>setCmd(e.target.value)} placeholder={tab==='agent'?'مثال: أضف صفحة تسجيل دخول بتصميم حديث':'مثال: ماذا تفعل الدالة save؟'} aria-label="الأمر"/><button className="st-btn dark" type="submit"><Send size={14}/></button></form>}
    </section>}
    {pal&&<div className="st-palwrap" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setPal(false);}}><div className="st-pal" role="dialog" aria-modal="true" aria-label="لوحة الأوامر">
      <input autoFocus value={palQ} onChange={e=>{setPalQ(e.target.value);setPalI(0);}} placeholder="ابحث عن ملف أو أمر…" aria-label="بحث في الأوامر والملفات" role="combobox" aria-expanded="true" aria-controls="st-pl" onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setPalI(i=>Math.min(i+1,palItems.length-1));}else if(e.key==='ArrowUp'){e.preventDefault();setPalI(i=>Math.max(0,i-1));}else if(e.key==='Enter'){e.preventDefault();const c=palItems[palI];if(c){setPal(false);c.run();}}else if(e.key==='Escape'){setPal(false);}}}/>
      <div className="st-pl" id="st-pl" role="listbox">{palItems.length===0?<p className="st-mut">لا نتائج.</p>:palItems.map((c,i)=><button key={c.id} role="option" aria-selected={i===palI} className={`st-pi${i===palI?' on':''}`} onMouseEnter={()=>setPalI(i)} onClick={()=>{setPal(false);c.run();}}><span dir="auto">{c.label}</span><small>{c.hint}</small></button>)}</div></div></div>}
    {note&&<div className="st-note" role="status" onClick={()=>setNote('')}>{note}</div>}
    {frames.map(f=><iframe key={f.id} title={'فحص '+f.w} srcDoc={f.doc} sandbox="allow-scripts" aria-hidden="true" tabIndex={-1} style={{position:'fixed',left:-99999,top:0,width:f.w,height:800,visibility:'hidden',border:0}}/>)}
    {showProjects&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowProjects(false);}} onKeyDown={e=>{if(e.key==='Escape')setShowProjects(false);}}><div className="st-modal" role="dialog" aria-modal="true" aria-label="المشاريع"><div className="st-head"><strong>مشاريعي (على هذا الجهاز)</strong><button className="st-btn dark" onClick={createProject}><Plus size={14}/> مشروع جديد</button><button className="st-ic" onClick={()=>setShowProjects(false)} aria-label="إغلاق"><X size={15}/></button></div>
      {list.map(p=><div key={p.id} className={`st-prow${p.id===pid?' cur':''}`}><button onClick={()=>{open(p);setShowProjects(false);}}><b>{p.name}</b><small>{p.files.length} ملفاً · {new Date(p.updatedAt).toLocaleDateString('ar')}</small></button><button className="st-chip" onClick={()=>dupProject(p)}>نسخ</button><button className="st-chip" onClick={()=>delProject(p)}>حذف</button></div>)}
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="st-btn" onClick={()=>void backupAll()}><Download size={14}/> نسخ احتياطي للكل</button><label className="st-btn"><Upload size={14}/> استعادة نسخة<input type="file" accept=".json,application/json" hidden onChange={e=>{void restoreAll(e.target.files?.[0]);e.target.value='';}}/></label></div>
      <p className="st-mut">المشاريع محفوظة في متصفحك فقط، فنزّل نسخة احتياطية بشكل دوري. <Link href="/learn">قوالب وأمثلة جاهزة</Link></p></div></div>}
    {dlg&&<div className="modal-backdrop ask-backdrop" role="presentation" onKeyDown={e=>{if(e.key==='Escape')closeDlg(dlg.kind==='text'?null:false);}}><form className="ask-dialog" role="alertdialog" aria-modal="true" aria-labelledby="st-ask" onSubmit={e=>{e.preventDefault();closeDlg(dlg.kind==='text'?dlg.value:true);}}><h2 id="st-ask">{dlg.title}</h2>{dlg.msg&&<p>{dlg.msg}</p>}{dlg.kind==='text'&&<input autoFocus dir="ltr" value={dlg.value} onChange={e=>setDlg({...dlg,value:e.target.value})} aria-labelledby="st-ask" spellCheck={false}/>}<div className="ask-actions"><button type="button" className="button button-light" onClick={()=>closeDlg(dlg.kind==='text'?null:false)}>إلغاء</button><button type="submit" className="button button-dark" autoFocus={dlg.kind==='yes'}>متابعة</button></div></form></div>}
  </div>;
}
