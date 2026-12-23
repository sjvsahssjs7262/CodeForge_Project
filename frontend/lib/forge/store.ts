// Local project storage (IndexedDB). Projects never leave the browser.
import {Project} from './core';
const DB='codeforge-studio',ST='projects';
function open():Promise<IDBDatabase>{return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(ST))r.result.createObjectStore(ST,{keyPath:'id'});};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
async function tx<T>(mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const db=await open();try{return await new Promise<T>((res,rej)=>{const t=db.transaction(ST,mode);const q=fn(t.objectStore(ST));t.oncomplete=()=>res(q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}finally{db.close();}}
export const saveProject=(p:Project)=>tx('readwrite',s=>s.put(p)).then(()=>undefined);
export const deleteProject=(id:string)=>tx('readwrite',s=>s.delete(id)).then(()=>undefined);
export const getProject=(id:string)=>tx<Project|undefined>('readonly',s=>s.get(id));
export const listProjects=()=>tx<Project[]>('readonly',s=>s.getAll()).then(a=>a.sort((x,y)=>y.updatedAt-x.updatedAt));
