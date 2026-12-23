'use client';
import {useEffect,useMemo,useRef,useState,type KeyboardEvent} from 'react';
import Link from 'next/link';
import ThemeToggle from '../../../components/ThemeToggle';
import CopyrightYear from '../../../components/CopyrightYear';
type StackBlitzSdk=typeof import('@stackblitz/sdk').default;
import {ArrowLeft,Code2,Download,FileCode2,X,Check,FolderArchive,Upload,Play,ExternalLink,Package,Trash2,FilePlus,FileX2,Flag,FilePenLine,RefreshCw} from 'lucide-react';

type ProjectFile={name:string;content:string;type:string};
type AskState={kind:'prompt'|'confirm';title:string;message?:string;value:string;danger?:boolean;resolve:(v:string|boolean|null)=>void};
type SavedProject={files:ProjectFile[];entryFile:string;updatedAt:number};
const PROJECT_DB='codeforge-workspace';
const PROJECT_STORE='drafts';
function openProjectDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const request=indexedDB.open(PROJECT_DB,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(PROJECT_STORE))request.result.createObjectStore(PROJECT_STORE);};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function saveProjectDraft(project:SavedProject|null){const db=await openProjectDB();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(PROJECT_STORE,'readwrite');const store=tx.objectStore(PROJECT_STORE);if(project)store.put(project,'current');else store.delete('current');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});db.close();}
async function loadProjectDraft():Promise<SavedProject|null>{const db=await openProjectDB();const value=await new Promise<SavedProject|null>((resolve,reject)=>{const request=db.transaction(PROJECT_STORE,'readonly').objectStore(PROJECT_STORE).get('current');request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error);});db.close();return value;}
const STARTER=`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>صفحتي الأولى</title>
  <style>
    body{font-family:system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f6f8;color:#20242b}
    main{text-align:center;padding:32px}
    button{padding:10px 18px;border:0;border-radius:10px;background:#20242b;color:#fff;font-size:15px;cursor:pointer}
  </style>
</head>
<body>
  <main>
    <h1>مرحباً بالعالم 👋</h1>
    <p id="count">عدد النقرات: 0</p>
    <button id="btn">اضغطني</button>
  </main>
  <script>
    let n=0;
    document.getElementById('btn').addEventListener('click',()=>{
      n++;document.getElementById('count').textContent='عدد النقرات: '+n;
    });
  </script>
</body>
</html>
`;
const MAX_FILES=500;
const MAX_SIZE=100*1024*1024;
const MAX_SINGLE_FILE_SIZE=25*1024*1024;
const SENSITIVE_FILE=/(^|\/)(?:\.env(?:\..*)?|\.npmrc|\.pypirc|\.netrc|\.git-credentials|[^/]*(?:credential|secret|service[-_]?account)[^/]*\.(?:json|ya?ml)|id_rsa(?:\.pub)?|id_ed25519(?:\.pub)?)(?:$)|\.(?:pem|key|p12|pfx)$/i;
const TEXT_EXTENSIONS=/\.(html?|xhtml|css|js|mjs|cjs|ts|tsx|jsx|json|txt|md|xml|svg|yml|yaml|toml|ini|csv|sh|py|java|c|cpp|h|php|sql|env|gitignore|config)$/i;

function detectFramework(files:ProjectFile[]){
  const manifest=files.find(f=>f.name==='package.json');
  const pythonFiles=files.filter(f=>/\.py$/i.test(f.name));
  const requirements=files.find(f=>/(^|\/)requirements\.txt$/i.test(f.name));
  const pyproject=files.find(f=>/(^|\/)pyproject\.toml$/i.test(f.name));
  const htmlFiles=files.filter(f=>/\.(html?|xhtml)$/i.test(f.name));
  if(manifest){
    try{
      const pkg=JSON.parse(decodeBase64(manifest.content));
      const deps={...(pkg.dependencies||{}),...(pkg.devDependencies||{}),...(pkg.peerDependencies||{})};
      const scripts=pkg.scripts||{};
      if(deps.next)return {label:'Next.js',kind:'next',manifest:pkg};
      if(deps.vite)return {label:deps.react?'React + Vite':'Vite',kind:deps.react?'react-vite':'vite',manifest:pkg};
      if(deps.react)return {label:pkg.dependencies?.['react-scripts']?'React (Create React App)':'React',kind:'react',manifest:pkg};
      if(deps.vue)return {label:'Vue.js',kind:'node',manifest:pkg};
      if(deps.svelte)return {label:'Svelte',kind:'node',manifest:pkg};
      if(deps.angular)return {label:'Angular',kind:'node',manifest:pkg};
      if(deps.typescript)return {label:'TypeScript / Node.js',kind:'node',manifest:pkg};
      if(Object.keys(scripts).length)return {label:'مشروع Node.js / npm',kind:'node',manifest:pkg};
      return {label:'مشروع npm',kind:'node',manifest:pkg};
    }catch{return {label:'package.json غير صالح',kind:'invalid',manifest:null as any};}
  }
  if(pythonFiles.length||requirements||pyproject){
    let requirementsText='';
    if(requirements){try{requirementsText=decodeBase64(requirements.content);}catch{}}
    let packages=requirementsText.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')&&!x.startsWith('-')).map(x=>x.split(/[=<>!~]/)[0].trim()).filter(Boolean);
    if(pyproject){try{const toml=decodeBase64(pyproject.content);const block=toml.match(/dependencies\s*=\s*\[([\s\S]*?)\]/);if(block)packages=[...packages,...block[1].split(/[,\r\n]/).map(x=>x.replace(/[\"']/g,'').trim().split(/[=<>!~]/)[0].trim()).filter(Boolean)];}catch{}}
    packages=[...new Set(packages)];
    return {label:'Python',kind:'python',manifest:{pythonFiles:pythonFiles.map(f=>f.name),requirements:requirements?.name||null,pyproject:pyproject?.name||null,packages}};
  }
  if(htmlFiles.length)return {label:'HTML / CSS / JavaScript',kind:'html',manifest:null as any};
  return {label:'مشروع ملفات عام',kind:'generic',manifest:null as any};
}

function decodeBase64(value:string){
  const binary=atob(value);
  const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function mimeType(name:string){
  const ext=name.split('.').pop()?.toLowerCase();
  const map:Record<string,string>={html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',ico:'image/x-icon',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',mp4:'video/mp4',mp3:'audio/mpeg',webm:'video/webm'};
  return map[ext||'']||'application/octet-stream';
}
function normalizePath(path:string){
  const parts:string[]=[];
  for(const part of path.replace(/\\/g,'/').split('/')){
    if(!part||part==='.') continue;
    if(part==='..') parts.pop(); else parts.push(part);
  }
  return parts.join('/');
}
function resolvePath(fromFile:string,relative:string){
  const clean=relative.split(/[?#]/)[0];
  if(!clean||/^(data:|blob:|https?:|mailto:|tel:|javascript:|#)/i.test(relative)||relative.startsWith('//')) return '';
  return normalizePath(relative.startsWith('/')?relative.slice(1):`${fromFile.split('/').slice(0,-1).join('/')}/${clean}`);
}
async function toDataUrl(file:ProjectFile){
  const bytes=Uint8Array.from(atob(file.content),c=>c.charCodeAt(0));
  let binary='';bytes.forEach(b=>binary+=String.fromCharCode(b));
  return `data:${file.type};base64,${btoa(binary)}`;
}
function buildHtml(source:string){
  const code=source.trim();
  if(!code) return '';
  const hasDocument=/<\s*!doctype\s+html|<\s*html[\s>]/i.test(code);
  const hasHtmlTags=/<\/?(?:html|head|body|main|div|section|header|footer|nav|h[1-6]|p|button|form|input|img|a|ul|ol|li|table|canvas|svg|video|audio|article|style|script)\b/i.test(code);
  const looksCss=!hasDocument&&!hasHtmlTags&&(/(^|})\s*[.#@a-zA-Z][^{]*\{[\s\S]*?\}/.test(code)||/^\s*@(?:media|import|keyframes|supports|font-face)/.test(code));
  const looksJs=!hasDocument&&!hasHtmlTags&&!looksCss&&(/\b(const|let|var|function|document\.|window\.|console\.|alert\s*\(|fetch\s*\(|setTimeout\s*\(|setInterval\s*\(|addEventListener\s*\()|=>/.test(code));
  if(hasDocument){
    let html=code;
    if(!/<meta\s+[^>]*charset/i.test(html)) html=html.replace(/<head([^>]*)>/i,'<head$1>\n<meta charset="UTF-8">');
    if(!/<meta\s+[^>]*name=["']viewport/i.test(html)) html=html.replace(/<head([^>]*)>/i,'<head$1>\n<meta name="viewport" content="width=device-width, initial-scale=1.0">');
    if(!/<title\b/i.test(html)) html=html.replace(/<head([^>]*)>/i,'<head$1>\n<title>صفحة ويب</title>');
    return html;
  }
  const style=looksCss?`<style>\n${code.replace(/<\/style/gi,'<\\/style')}\n</style>`:'';
  const script=looksJs?`<script>\n${code.replace(/<\/script/gi,'<\\/script')}\n</script>`:'';
  const markup=(!looksCss&&!looksJs)?code:'';
  return `<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>صفحة ويب</title>\n${style}\n</head>\n<body>\n${markup}\n${script}\n</body>\n</html>`;
}

export default function Workspace(){
  const [source,setSource]=useState('');
  const [showInput,setShowInput]=useState(true);
  const [built,setBuilt]=useState(false);
  const [status,setStatus]=useState('');
  const [projectFiles,setProjectFiles]=useState<ProjectFile[]>([]);
  const [entryFile,setEntryFile]=useState('');
  const [selectedPath,setSelectedPath]=useState('');
  const [previewDoc,setPreviewDoc]=useState('');
  const [busy,setBusy]=useState(false);
  const [launching,setLaunching]=useState(false);
  const [projectReady,setProjectReady]=useState(false);
  const [saveState,setSaveState]=useState<'idle'|'saving'|'saved'|'error'>('idle');
  const [projectSearch,setProjectSearch]=useState('');
  const [error,setError]=useState('');
  const [previewVersion,setPreviewVersion]=useState(0);
  const editorRef=useRef<HTMLTextAreaElement>(null);
  const tabEscape=useRef(false);
  const sdkRef=useRef<StackBlitzSdk|null>(null);
  const [dragging,setDragging]=useState(false);
  const [ask,setAsk]=useState<AskState|null>(null);
  const [viewport,setViewport]=useState<'full'|'tablet'|'mobile'>('full');
  const html=useMemo(()=>buildHtml(source),[source]);
  const selectedProjectFile=projectFiles.find(f=>f.name===selectedPath);
  const framework=useMemo(()=>detectFramework(projectFiles),[projectFiles]);
  const selectedFileEditable=!selectedProjectFile||TEXT_EXTENSIONS.test(selectedProjectFile.name);

  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const draft=await loadProjectDraft();
        if(active&&draft?.files?.length){
          const preferred=draft.files.find(f=>f.name===draft.entryFile)||draft.files[0];
          setProjectFiles(draft.files);setEntryFile(draft.entryFile||preferred.name);setSelectedPath(preferred.name);
          setSource(TEXT_EXTENSIONS.test(preferred.name)?decodeBase64(preferred.content):'');
          setShowInput(true);setBuilt(false);setStatus(`تمت استعادة مشروعك السابق تلقائياً (${draft.files.length} ملفاً).`);
        }else if(active){
          const saved=localStorage.getItem('codeforge:source');
          if(saved){setSource(saved);setShowInput(false);setBuilt(false);setStatus('تم استعادة آخر مسودة محفوظة على هذا الجهاز.');}
        }
      }catch{if(active)setStatus('تعذرت استعادة المشروع المحفوظ؛ يمكنك رفعه مجدداً من نسخة ZIP.');}
      finally{if(active)setProjectReady(true);}
    })();
    return()=>{active=false;};
  },[]);
  useEffect(()=>{
    if(!projectReady)return;
    setSaveState(projectFiles.length?'saving':'idle');
    const timer=window.setTimeout(()=>{
      if(projectFiles.length){
        saveProjectDraft({files:projectFiles,entryFile,updatedAt:Date.now()}).then(()=>{
          try{localStorage.removeItem('codeforge:source');}catch{}
          setSaveState('saved');
        }).catch(()=>{setSaveState('error');setStatus('تعذر حفظ نسخة العمل تلقائياً؛ نزّل ZIP للاحتفاظ بالتغييرات.');});
      }else{
        saveProjectDraft(null).then(()=>setSaveState('idle')).catch(()=>{setSaveState('error');setStatus('تعذر تحديث التخزين المحلي.');});
      }
    },650);
    return()=>window.clearTimeout(timer);
  },[projectFiles,entryFile,projectReady]);
  useEffect(()=>{
    if(!projectReady||projectFiles.length)return;
    try{
      if(source) localStorage.setItem('codeforge:source',source);
      else localStorage.removeItem('codeforge:source');
    }catch{setStatus('المسودة كبيرة على مساحة التخزين المحلية؛ نزّل نسخة للاحتفاظ بها.');}
  },[source,projectFiles.length,projectReady]);

  // Load the StackBlitz SDK only when an npm-style project is present, ahead of the click so the popup is not blocked.
  useEffect(()=>{
    if(!['next','react-vite','vite','react','node'].includes(framework.kind)||sdkRef.current)return;
    let active=true;
    import('@stackblitz/sdk').then(m=>{if(active)sdkRef.current=m.default;}).catch(()=>{});
    return()=>{active=false;};
  },[framework.kind]);
  useEffect(()=>{
    if(!showInput)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=previous;};
  },[showInput]);

  function askPrompt(title:string,value=''){return new Promise<string|null>(resolve=>setAsk({kind:'prompt',title,value,resolve:v=>resolve(v as string|null)}));}
  function askConfirm(title:string,message?:string,danger=false){return new Promise<boolean>(resolve=>setAsk({kind:'confirm',title,message,value:'',danger,resolve:v=>resolve(Boolean(v))}));}
  function closeAsk(result:string|boolean|null){ask?.resolve(result);setAsk(null);}

  async function handleUpload(file?:File){
    if(!file)return;
    setError('');setBusy(true);
    try{
      if(file.size>MAX_SIZE) throw new Error('حجم الملف يتجاوز الحد المسموح (100 ميجابايت).');
      if(file.name.toLowerCase().endsWith('.zip')){
        const {default:JSZip}=await import('jszip');
        const zip=await JSZip.loadAsync(file,{checkCRC32:true});
        const entries=(Object.values(zip.files) as Array<{name:string;dir:boolean;unsafeOriginalName?:string;async:(type:'base64')=>Promise<string>}>).filter(f=>!f.dir&&!f.name.startsWith('__MACOSX/')&&!f.name.split('/').some(part=>['.git','.next','node_modules'].includes(part))&&!f.name.split('/').pop()!.startsWith('.DS_Store'));
        if(!entries.length) throw new Error('الأرشيف لا يحتوي على ملفات قابلة للقراءة.');
        if(entries.length>MAX_FILES) throw new Error(`الأرشيف يحتوي على أكثر من ${MAX_FILES} ملف.`);
        let loaded:ProjectFile[]=[];
        let extractedBytes=0;
        const seenPaths=new Set<string>();
        for(const entry of entries){
          const meta=(entry as any)._data;
          if((entry as any).unixPermissions && (((entry as any).unixPermissions & 0o170000)===0o120000)) continue;
          if(meta?.uncompressedSize>MAX_SINGLE_FILE_SIZE) throw new Error(`الملف ${entry.name} يتجاوز الحد الفردي المسموح (25 ميجابايت).`);
          const original=(entry as any).unsafeOriginalName||entry.name;
          if(original.startsWith('/')||original.startsWith('\\\\')||/^[a-z]:[/\\]/i.test(original)||original.split(/[\\/]/).some((part:string)=>part==='..')||original.includes('\0')){
            throw new Error('الأرشيف يحتوي على مسار ملف غير آمن، لذلك أوقفنا رفعه لحماية المشروع.');
          }
          const name=normalizePath(entry.name);
          if(!name)continue;
          if(seenPaths.has(name)) throw new Error(`يوجد مساران متكرران بعد تنظيم الأسماء: ${name}`);
          seenPaths.add(name);
          const content=await entry.async('base64');
          const fileBytes=Math.floor(content.length*3/4);
          if(fileBytes>MAX_SINGLE_FILE_SIZE) throw new Error(`الملف ${name} يتجاوز الحد الفردي المسموح (25 ميجابايت).`);
          extractedBytes+=fileBytes;
          if(extractedBytes>MAX_SIZE) throw new Error('الحجم الإجمالي بعد فك الضغط يتجاوز 100 ميجابايت.');
          loaded.push({name,content,type:mimeType(name)});
        }
        // Strip a single common wrapper directory often added by ZIP tools.
        if(!loaded.length) throw new Error('لم يتبق أي ملف آمن قابل للاستيراد داخل الأرشيف.');
        const roots=new Set(loaded.map(f=>f.name.split('/')[0]));
        if(roots.size===1&&loaded.every(f=>f.name.includes('/'))){
          const root=[...roots][0]+'/';
          loaded=loaded.map(f=>({...f,name:f.name.slice(root.length)}));
        }
        const htmlFiles=loaded.filter(f=>/\.(html?|xhtml)$/i.test(f.name));
        const hasPackage=loaded.some(f=>f.name==='package.json');

        const frameworkCandidates=['src/app/page.tsx','app/page.tsx','src/pages/index.tsx','pages/index.tsx','src/main.tsx','src/main.jsx','src/index.tsx','src/index.jsx','index.tsx','index.jsx','package.json'];
        const detected=detectFramework(loaded);
        const chosen=detected.kind==='html'
          ? (htmlFiles.find(f=>f.name.toLowerCase()==='index.html')||htmlFiles.find(f=>f.name.toLowerCase().endsWith('/index.html'))||htmlFiles[0])
          : detected.kind==='python'
            ? (loaded.find(f=>f.name.toLowerCase().endsWith('.py'))||loaded.find(f=>/(^|\/)requirements\.txt$/i.test(f.name)||/(^|\/)pyproject\.toml$/i.test(f.name))||loaded[0])
            : (frameworkCandidates.map(name=>loaded.find(f=>f.name===name)).find(Boolean)||loaded.find(f=>f.name==='package.json')||loaded.find(f=>TEXT_EXTENSIONS.test(f.name))||loaded[0]);
        const text=TEXT_EXTENSIONS.test(chosen.name)?decodeBase64(chosen.content):'';
        try{localStorage.removeItem('codeforge:source');}catch{}
        setProjectFiles(loaded);setEntryFile(chosen.name);setSelectedPath(chosen.name);setSource(text);setPreviewDoc('');setBuilt(false);setShowInput(true);
        setStatus(`تم اكتشاف ${detected.label} واستخراج ${loaded.length} ملفاً. ${detected.kind==='html'?'يمكن معاينته داخل CODEFORGE.':detected.kind==='python'?'تم تحليل ملفات Python ومتطلبات المشروع دون تنفيذ الكود.':'حدد وضع التشغيل المتاح أدناه.'} نزّل ZIP للاحتفاظ بالمشروع.`);
      }else{
        const text=await file.text();
        if(/\.py$/i.test(file.name)){
          const encoded=btoa(unescape(encodeURIComponent(text)));
          const single={name:file.name,content:encoded,type:mimeType(file.name)};
          setProjectFiles([single]);setEntryFile(file.name);setSelectedPath(file.name);setSource(text);setPreviewDoc('');setBuilt(false);setShowInput(true);
          setStatus('تم التعرف على ملف Python. سيتم تحليل الملف دون تنفيذ الكود.');
        }else{
          setProjectFiles([]);setEntryFile('');setSelectedPath(file.name);setSource(text);setPreviewDoc('');setBuilt(false);setShowInput(true);
          setStatus(`تم تحميل ${file.name}`);
        }
      }
    }catch(e){
      setError(e instanceof Error?e.message:'تعذر قراءة الملف.');
    }finally{setBusy(false);}
  }


  function clearProject(){
    setProjectFiles([]);setEntryFile('');setSelectedPath('');setSource('');setPreviewDoc('');setBuilt(false);setShowInput(true);setError('');setStatus('تم إفراغ مساحة العمل. يمكنك رفع مشروع جديد.');
    try{localStorage.removeItem('codeforge:source');}catch{}
  }

  function updateEditor(value:string){
    setSource(value);setPreviewDoc('');setBuilt(false);
    if(projectFiles.length&&selectedPath){
      setProjectFiles(current=>current.map(f=>f.name===selectedPath?{...f,content:btoa(unescape(encodeURIComponent(value)))}:f));
    }
  }
  async function createProjectFile(){
    if(!projectFiles.length)return;
    const raw=await askPrompt('اسم ومسار الملف الجديد (مثال: src/styles.css)');
    if(!raw)return;
    const name=normalizePath(raw.trim());
    if(!name||name.startsWith('../')||name.split('/').some(part=>part==='..')||name.includes('\0')){setError('اسم الملف أو مساره غير صالح.');return;}
    if(projectFiles.some(f=>f.name===name)){setError('يوجد ملف بهذا المسار بالفعل.');return;}
    const file={name,content:btoa(''),type:mimeType(name)};
    setProjectFiles(current=>[...current,file]);setSelectedPath(name);setEntryFile(current=>current||name);setSource('');setPreviewDoc('');setBuilt(false);setError('');setStatus(`تم إنشاء الملف ${name}`);
  }
  async function renameSelectedFile(){
    if(!selectedPath||!projectFiles.length)return;
    const raw=await askPrompt('الاسم أو المسار الجديد للملف',selectedPath);
    if(!raw||raw.trim()===selectedPath)return;
    const name=normalizePath(raw.trim());
    if(!name||name.split('/').some(part=>part==='..')||name.includes('\0')){setError('اسم الملف أو مساره غير صالح.');return;}
    if(projectFiles.some(file=>file.name===name)){setError('يوجد ملف بهذا المسار بالفعل.');return;}
    setProjectFiles(current=>current.map(file=>file.name===selectedPath?{...file,name,type:mimeType(name)}:file));
    if(entryFile===selectedPath)setEntryFile(name);
    setSelectedPath(name);setError('');setStatus(`تم تغيير اسم الملف إلى ${name}.`);
  }
  function markEntryFile(){if(!selectedPath)return;setEntryFile(selectedPath);setStatus(`تم تعيين ${selectedPath} ملفاً رئيسياً للمشروع.`);}
  async function deleteSelectedFile(){
    if(!selectedPath||!projectFiles.length)return;
    if(!(await askConfirm('حذف الملف؟',`سيُحذف ${selectedPath} من المشروع. لا يمكن التراجع عن ذلك إلا بإعادة رفع نسختك.`,true)))return;
    const remaining=projectFiles.filter(f=>f.name!==selectedPath);
    setProjectFiles(remaining);const next=remaining[0];setSelectedPath(next?.name||'');setSource(next&&TEXT_EXTENSIONS.test(next.name)?decodeBase64(next.content):'');
    if(entryFile===selectedPath)setEntryFile(next?.name||'');setPreviewDoc('');setBuilt(false);setError('');setStatus('تم حذف الملف من مساحة العمل.');
  }

  function selectProjectFile(file:ProjectFile){
    setSelectedPath(file.name);
    const textLike=TEXT_EXTENSIONS.test(file.name);
    if(!textLike){setSource(`// هذا الملف غير نصي ولا يمكن تحريره كنص هنا.\n// المسار: ${file.name}`);return;}
    setSource(decodeBase64(file.content));
  }
  async function createProjectPreview(){
    if(projectFiles.length&&framework.kind!=='html'){setError('هذه ليست صفحة HTML مستقلة. اختر الإجراء المناسب لنوع المشروع من لوحة التشغيل.');return;}
    const entrySource=projectFiles.length
      ? (()=>{const f=projectFiles.find(x=>x.name===entryFile);if(!f)return source;return decodeBase64(f.content);})()
      : source;
    if(!entrySource.trim()){setError('أدخل كوداً أولاً لإنشاء المعاينة.');return;}
    setBusy(true);setError('');
    try{
      if(!projectFiles.length){setPreviewDoc(buildHtml(entrySource));setBuilt(true);setShowInput(false);setStatus('تم إنشاء الصفحة.');return;}
      const files=new Map<string,ProjectFile>(projectFiles.map(f=>[f.name,f] as const));
      const dataFor=async(path:string)=>{const f=files.get(path);return f?toDataUrl(f):'';};
      let output=entrySource;
      const base=entryFile;
      // Inline local stylesheets and scripts so the preview remains self-contained.
      const linkPattern=/<link\b([^>]*?)href=(["'])(.*?)\2([^>]*)>/gi;
      const links=[...output.matchAll(linkPattern)];
      for(const match of links){
        const path=resolvePath(base,match[3]);
        if(path&&files.has(path)&&/stylesheet/i.test(match[1]+match[4])){
          const cssFile=files.get(path)!;
          let css=decodeBase64(cssFile.content);
          const urls=[...css.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi)];
          for(const u of urls){
            const assetPath=resolvePath(path,u[2]);
            if(assetPath&&files.has(assetPath)) css=css.replace(u[0],`url("${await dataFor(assetPath)}")`);
          }
          output=output.replace(match[0],`<style>\n${css.replace(/<\/style/gi,'<\\/style')}\n</style>`);
        }
      }
      const scriptPattern=/<script\b([^>]*?)src=(["'])(.*?)\2([^>]*)>\s*<\/script>/gi;
      const scripts=[...output.matchAll(scriptPattern)];
      for(const match of scripts){
        const path=resolvePath(base,match[3]);
        if(path&&files.has(path)){
          const js=decodeBase64(files.get(path)!.content);
          output=output.replace(match[0],`<script${match[1]}>\n${js.replace(/<\/script/gi,'<\\/script')}\n</script>`);
        }
      }
      // Embed local images, fonts, media and other referenced assets.
      const attrPattern=/\b(src|href|poster)=(["'])(.*?)\2/gi;
      const attrs=[...output.matchAll(attrPattern)];
      for(const match of attrs){
        const path=resolvePath(base,match[3]);
        if(path&&files.has(path)){
          const data=await dataFor(path);
          if(data) output=output.replace(match[0],`${match[1]}=${match[2]}${data}${match[2]}`);
        }
      }
      setPreviewDoc(output);setPreviewVersion(v=>v+1);setBuilt(true);setShowInput(false);setStatus(`تم تجهيز المشروع (${projectFiles.length} ملفاً) للمعاينة.`);
    }catch(e){setError(e instanceof Error?e.message:'تعذر تجهيز المعاينة.');}
    finally{setBusy(false);}
  }

  async function openInStackBlitz(){
    if(!projectFiles.length)return;
    const confirmed=await askConfirm('تشغيل المشروع في StackBlitz؟','سيتم إرسال ملفات المشروع النصية إلى StackBlitz لتشغيلها خارج CODEFORGE. لن نرسل ملفات البيئة والمفاتيح الخاصة المعروفة.');
    if(!confirmed)return;
    setLaunching(true);setError('');
    try{
      const manifestFile=projectFiles.find(f=>f.name==='package.json');
      if(!manifestFile)throw new Error('لتشغيل React أو Next.js يجب أن يحتوي المشروع على package.json.');
      const manifest=JSON.parse(decodeBase64(manifestFile.content));
      const files:Record<string,string>={};
      let skipped=0;
      let secretsSkipped=0;
      for(const file of projectFiles){
        if(SENSITIVE_FILE.test(file.name)){secretsSkipped++;continue;}
        if(TEXT_EXTENSIONS.test(file.name)){
          files[file.name]=decodeBase64(file.content);
        }else skipped++;
      }
      if(!files['package.json'])throw new Error('تعذر قراءة package.json.');
      const scripts=manifest.scripts||{};
      const startScript=scripts.dev?'dev':scripts.start?'start':scripts.serve?'serve':null;
      if(!startScript)throw new Error('لم أجد script للتشغيل في package.json. أضف scripts.dev أو scripts.start.');
      manifest.stackblitz={...(manifest.stackblitz||{}),installDependencies:true,startCommand:`npm run ${startScript}`};
      files['package.json']=JSON.stringify(manifest,null,2);
      const opened=projectFiles.find(f=>/\.(tsx|jsx|ts|js)$/i.test(f.name)&&!SENSITIVE_FILE.test(f.name))?.name||'package.json';
      // The SDK is preloaded (see effect above) so this call stays synchronous after the confirm click and the new tab is not blocked.
      const sdk=sdkRef.current||(await import('@stackblitz/sdk')).default;
      const launch=sdk.openProject({
        title:(manifest.name||'CODEFORGE Project').slice(0,60),
        description:`Project launched from CODEFORGE · ${framework.label}${skipped?` · ${skipped} binary files omitted`:''}${secretsSkipped?' · environment files omitted':''}`,
        template:'node',
        files,
      },{newWindow:true,openFile:opened});
      await launch;
      setStatus(`تم إرسال المشروع إلى StackBlitz. ${skipped?`لم تُرسل ${skipped} ملفات ثنائية.`:''}${secretsSkipped?` تم استثناء ${secretsSkipped} ملفات بيئة لحماية الأسرار.`:''}`);
    }catch(e){setError(e instanceof Error?e.message:'تعذر فتح المشروع في StackBlitz.');}
    finally{setLaunching(false);}
  }

  function downloadPage(){
    const finalHtml=previewDoc||html;
    if(!finalHtml)return;
    const blob=new Blob([finalHtml],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='index.html';
    document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  async function downloadProject(){
    if(!projectFiles.length){downloadPage();return;}
    setBusy(true);setError('');
    try{
      const {default:JSZip}=await import('jszip');
      const zip=new JSZip();
      projectFiles.forEach(f=>zip.file(f.name,Uint8Array.from(atob(f.content),c=>c.charCodeAt(0))));
      const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'},meta=>setStatus(`جارٍ تجهيز ZIP… ${Math.round(meta.percent)}٪`));
      const url=URL.createObjectURL(blob);const a=document.createElement('a');
      a.href=url;a.download='codeforge-project.zip';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
      setStatus('تم تجهيز وتنزيل نسخة ZIP من المشروع المعدّل.');
    }catch(e){setError(e instanceof Error?`تعذر إنشاء ZIP: ${e.message}`:'تعذر إنشاء نسخة ZIP.');}
    finally{setBusy(false);}
  }

  function handleEditorKeyDown(event:KeyboardEvent<HTMLTextAreaElement>){
    const isMac=typeof navigator!=='undefined'&&/Mac|iPhone|iPad/.test(navigator.platform);
    const mod=isMac?event.metaKey:event.ctrlKey;
    if(event.key==='Escape'){
      // First Esc releases the Tab key so keyboard users can leave the editor; a second Esc closes the dialog.
      if(!tabEscape.current){tabEscape.current=true;event.stopPropagation();}
      return;
    }
    if(event.key==='Tab'){
      if(tabEscape.current){tabEscape.current=false;return;}
      event.preventDefault();
      const target=event.currentTarget;
      const start=target.selectionStart,end=target.selectionEnd;
      if(event.shiftKey){
        const lineStart=source.lastIndexOf('\n',Math.max(0,start-1))+1;
        const blockEnd=end>start?source.indexOf('\n',end-1):source.indexOf('\n',start);
        const lineEnd=blockEnd===-1?source.length:blockEnd;
        const block=source.slice(lineStart,lineEnd);
        const removed=block.replace(/^(?:  |\t)/gm,'');
        const delta=block.length-removed.length;
        updateEditor(source.slice(0,lineStart)+removed+source.slice(lineEnd));
        requestAnimationFrame(()=>{target.selectionStart=Math.max(lineStart,start-Math.min(2,start-lineStart));target.selectionEnd=Math.max(target.selectionStart,end-delta);});
      }else if(start!==end){
        const lineStart=source.lastIndexOf('\n',Math.max(0,start-1))+1;
        const nextLine=source.indexOf('\n',end);
        const lineEnd=nextLine===-1?source.length:nextLine;
        const block=source.slice(lineStart,lineEnd);
        const lines=block.split('\n');
        const indented=lines.map(line=>'  '+line).join('\n');
        updateEditor(source.slice(0,lineStart)+indented+source.slice(lineEnd));
        const added=lines.length*2;
        requestAnimationFrame(()=>{target.selectionStart=start+2;target.selectionEnd=end+added;});
      }else{
        updateEditor(source.slice(0,start)+'  '+source.slice(end));
        requestAnimationFrame(()=>{target.selectionStart=target.selectionEnd=start+2;});
      }
      return;
    }
    if(mod&&event.key==='Enter'){
      event.preventDefault();
      if(projectFiles.length&&framework.kind!=='generic'&&framework.kind!=='invalid') void openInStackBlitz();
      else void createProjectPreview();
    }
    if(mod&&event.key.toLowerCase()==='s'){
      event.preventDefault();
      void downloadProject();
    }
  }

  return <>
    <header className="site-header workspace-header"><div className="container header-inner">
      <Link className="brand" href="/" aria-label="CODEFORGE — الصفحة الرئيسية"><span className="brand-mark"><Code2 size={19} aria-hidden="true"/></span><span>CODEFORGE</span></Link>
      <div className="header-actions"><ThemeToggle/><Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true"/> الرئيسية</Link></div>
    </div></header>
    <main id="main" className="container workspace-page">
      <div className="workspace-title"><span className="eyebrow">محرر الويب · بيئة عمل محلية</span><h1>مساحة العمل</h1><p className="workspace-subtitle">استورد مشروعك، حرّر ملفاته، عاين ما يدعمه المتصفح، ثم نزّل النسخة المعدّلة.</p></div>
      {built&&(previewDoc||html)?<section className="workspace-result">
        <div className="result-toolbar"><div><span className="result-file"><FileCode2 size={17}/> {entryFile||'index.html'}</span><span className="result-status" role="status"><Check size={14} aria-hidden="true"/>{status||'تم إنشاء الصفحة'}</span></div>
          <div className="result-actions"><button className="button button-light" onClick={()=>setShowInput(true)}>تعديل الكود</button><button className="button button-dark" onClick={projectFiles.length?downloadProject:downloadPage}><Download size={16}/> {projectFiles.length?'تنزيل المشروع ZIP':'تنزيل HTML'}</button></div>
        </div><div className="preview-frame"><div className="preview-frame-tools"><span>معاينة آمنة داخل المتصفح</span><div className="viewport-switch" role="group" aria-label="عرض المعاينة">{([['full','كامل'],['tablet','لوحي'],['mobile','جوال']] as const).map(([k,l])=><button type="button" key={k} className={`viewport-btn${viewport===k?' active':''}`} aria-pressed={viewport===k} onClick={()=>setViewport(k)}>{l}</button>)}</div><button type="button" className="preview-refresh" onClick={()=>setPreviewVersion(v=>v+1)}><RefreshCw size={12}/> تحديث المعاينة</button></div><iframe key={previewVersion} className={`preview-${viewport}`} title="معاينة صفحة الويب" sandbox="allow-scripts allow-forms allow-modals" referrerPolicy="no-referrer" srcDoc={previewDoc||html}/></div>
      </section>:!showInput?<section className="workspace-empty"><span className="workspace-empty-icon"><FileCode2 size={30}/></span><h2>ابدأ بكودك</h2><button className="button button-dark" onClick={()=>setShowInput(true)}>إدخال الكود <Code2 size={16}/></button></section>:null}
    </main>
    <footer className="workspace-footer"><div className="container"><Link href="/privacy">الخصوصية</Link><Link href="/contact">اتصل بنا</Link><span>© <CopyrightYear/> CODEFORGE</span></div></footer>
    {showInput&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowInput(false);}} onKeyDown={e=>{if(e.key==='Escape')setShowInput(false);}}><section className="code-modal" role="dialog" aria-modal="true" aria-labelledby="input-title">
      <div className="modal-head"><h2 id="input-title">أدخل الكود أو ارفع مشروعاً</h2><button type="button" className="close-button" aria-label="إغلاق" title="إغلاق (Esc)" onClick={()=>setShowInput(false)}><X size={19}/></button></div>
      <div className="upload-project">
        <label className={`upload-project-button${dragging?' dragging':''}`} onDragOver={e=>{e.preventDefault();if(!busy)setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);if(!busy)void handleUpload(e.dataTransfer.files?.[0]);}}><Upload size={18} aria-hidden="true"/><span>{busy?'جارٍ تجهيز الملفات…':dragging?'أفلت الملف هنا':'رفع ملف منفرد أو مشروع ZIP (أو اسحبه وأفلته هنا)'}</span><input type="file" accept=".zip,.html,.htm,.txt,.css,.js,.jsx,.ts,.tsx,.json,.py,.toml" disabled={busy} onChange={e=>{const file=e.target.files?.[0];void handleUpload(file);e.currentTarget.value='';}}/></label>
        {!projectFiles.length&&!source.trim()&&<button type="button" className="button button-light starter-button" onClick={()=>{updateEditor(STARTER);editorRef.current?.focus();}}>أو ابدأ بمثال جاهز</button>}
        <span className="upload-hint">ZIP حتى 100 ميجابايت و500 ملف. تُحفظ ملفات المشروع تلقائياً على هذا الجهاز؛ ويمكنك تنزيل ZIP كنسخة احتياطية.</span>
        {projectFiles.length>0&&<div className="project-summary"><FolderArchive size={16}/><span>{projectFiles.length} ملفاً داخل المشروع</span><span>ملف البداية: {entryFile}</span><span className={`save-indicator save-${saveState}`} aria-live="polite">{saveState==='saving'?'جارٍ الحفظ…':saveState==='saved'?'تم الحفظ محلياً':saveState==='error'?'تعذر الحفظ':'محلي'}</span><button type="button" className="project-clear" onClick={clearProject} title="إفراغ مساحة العمل ورفع مشروع آخر"><Trash2 size={14}/> إفراغ</button></div>}
        {projectFiles.length>0&&<div className="runtime-panel"><div className="runtime-meta"><Package size={16}/><span>اكتشاف المشروع: <b>{framework.label}</b></span></div>
          {framework.kind==='html'?<button type="button" className="button button-dark runtime-launch" onClick={createProjectPreview} disabled={busy}><Play size={15}/>{busy?'جارٍ إعداد المعاينة…':'معاينة HTML داخل CODEFORGE'}</button>
          :['next','react-vite','vite','react','node'].includes(framework.kind)?<button type="button" className="button button-dark runtime-launch" onClick={openInStackBlitz} disabled={launching}><Play size={15}/>{launching?'جارٍ تجهيز بيئة التشغيل…':'تشغيل المشروع في Sandbox'}<ExternalLink size={14}/></button>
          :framework.kind==='python'?<div className="runtime-analysis"><strong>تحليل بيئة Python (بدون تنفيذ)</strong><p>تم اكتشاف {framework.manifest?.pythonFiles?.length||0} ملف Python{framework.manifest?.requirements?' وملف requirements.txt':''}{framework.manifest?.pyproject?' وملف pyproject.toml':''}.</p>{framework.manifest?.packages?.length>0?<p dir="ltr">المكتبات: {framework.manifest.packages.join(', ')}</p>:<p>لم يتم العثور على قائمة متطلبات واضحة. راجع ملفات المشروع لتحديد المكتبات المطلوبة.</p>}<p>CODEFORGE لا ينفّذ Python حالياً؛ يمكنك استعراض الملفات وتنزيل المشروع ZIP لتشغيله في بيئة Python مناسبة.</p></div>
          :<div className="runtime-analysis"><strong>مشروع عام — وضع استعراض الملفات</strong><p>لم يتم التعرف على بيئة تشغيل مدعومة. يمكنك استعراض الملفات وتنزيل المشروع كاملاً بصيغة ZIP.</p></div>}
          <button type="button" className="button button-light runtime-launch" onClick={downloadProject}><Download size={15}/> تنزيل المشروع ZIP</button><p>المعاينة أو التشغيل يعتمد على نوع المشروع. لا يتم اعتبار تحليل الملفات تشغيلًا فعليًا.</p></div>}
        {status&&<p className="upload-status" role="status">{status}</p>}
        {error&&<p className="upload-error" role="alert">{error}</p>}
      </div>
      {projectFiles.length>0&&<div className="project-explorer">
        <div className="project-explorer-head"><FolderArchive size={16}/><strong>ملفات المشروع</strong><span>{projectFiles.length} ملف · حفظ تلقائي</span><button type="button" className="project-file-action" onClick={createProjectFile} title="إضافة ملف"><FilePlus size={15}/> جديد</button><button type="button" className="project-file-action" onClick={renameSelectedFile} disabled={!selectedPath} title="إعادة تسمية الملف"><FilePenLine size={15}/> تسمية</button><button type="button" className="project-file-action" onClick={markEntryFile} disabled={!selectedPath} title="تعيين الملف المحدد كبداية"><Flag size={15}/> بداية</button><button type="button" className="project-file-action danger" onClick={deleteSelectedFile} disabled={!selectedPath} title="حذف الملف المحدد"><FileX2 size={15}/> حذف</button></div>
        <input className="project-search" type="search" value={projectSearch} onChange={e=>setProjectSearch(e.target.value)} placeholder="ابحث عن ملف أو مسار…" aria-label="البحث في ملفات المشروع" />
        <div className="project-file-tree" role="list" aria-label="شجرة ملفات المشروع">
          {projectFiles.filter(file=>file.name.toLowerCase().includes(projectSearch.trim().toLowerCase())).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(file=>{
            const active=file.name===selectedPath;
            const isEntry=file.name===entryFile;
            const ext=file.name.split('.').pop()?.toLowerCase()||'';
            const isText=/^(html?|xhtml|css|js|mjs|cjs|ts|tsx|jsx|json|txt|md|xml|svg|yml|yaml|toml|ini|csv|sh|py|java|c|cpp|h|php|sql)$/i.test(ext);
            return <button type="button" key={file.name} className={`project-file-item${active?' active':''}`} style={{paddingInlineStart:9+(file.name.split('/').length-1)*14}} onClick={()=>selectProjectFile(file)} title={file.name}>
              <FileCode2 size={14}/><span>{file.name}</span>{isEntry&&<small>بداية</small>}{!isText&&<small>ثنائي</small>}
            </button>;
          })}
        </div>
        <div className="project-editor-label">تحرير الملف: <b dir="ltr">{selectedPath||entryFile}</b></div>
      </div>}
      <textarea ref={editorRef} className="code-input" value={source} onChange={e=>updateEditor(e.target.value)} onKeyDown={handleEditorKeyDown} onBlur={()=>{tabEscape.current=false;}} spellCheck={false} autoFocus disabled={!selectedFileEditable} placeholder={selectedFileEditable?"اكتب أو الصق كود HTML أو CSS أو JavaScript هنا…":"هذا ملف ثنائي للمعاينة والاستخدام ضمن المشروع، ولا يُحرر كنص."} dir="auto" aria-label="محرر الكود"/>
      <div className="modal-foot"><div className="editor-meta"><span className="character-count">{source.length.toLocaleString()} حرف</span><span className="shortcut-hint">Tab للمسافة · Esc ثم Tab للخروج · Ctrl/⌘ + Enter للتشغيل · Ctrl/⌘ + S للتنزيل</span></div>{projectFiles.length>0&&['next','react-vite','vite','react','node'].includes(framework.kind)?<button className="button button-dark" onClick={openInStackBlitz} disabled={launching||busy}>{launching?'جارٍ فتح بيئة التشغيل…':'تشغيل المشروع'} <Play size={16}/></button>:<button className="button button-dark" onClick={createProjectPreview} disabled={!source.trim()||busy||projectFiles.length>0&&framework.kind!=='html'}>{busy?'جارٍ التحضير…':framework.kind==='html'?'إنشاء المعاينة':'عرض الملف'} <ArrowLeft size={16}/></button>}</div>
    </section></div>}
    {ask&&<div className="modal-backdrop ask-backdrop" role="presentation" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();closeAsk(ask.kind==='prompt'?null:false);}}}>
      <form className="ask-dialog" role="alertdialog" aria-modal="true" aria-labelledby="ask-title" onSubmit={e=>{e.preventDefault();closeAsk(ask.kind==='prompt'?ask.value:true);}}>
        <h2 id="ask-title">{ask.title}</h2>
        {ask.message&&<p>{ask.message}</p>}
        {ask.kind==='prompt'&&<input autoFocus dir="ltr" value={ask.value} onChange={e=>setAsk({...ask,value:e.target.value})} aria-labelledby="ask-title" spellCheck={false}/>}
        <div className="ask-actions">
          <button type="button" className="button button-light" onClick={()=>closeAsk(ask.kind==='prompt'?null:false)}>إلغاء</button>
          <button type="submit" autoFocus={ask.kind==='confirm'} className={`button ${ask.danger?'button-danger':'button-dark'}`}>{ask.kind==='prompt'?'تأكيد':ask.danger?'حذف':'متابعة'}</button>
        </div>
      </form>
    </div>}
  </>;
}
