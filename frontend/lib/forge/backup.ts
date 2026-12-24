// Full backup of every local project, so clearing the browser never means losing work.
import {Project,SFile,normPath,pickEntry,uid} from './core';
import {listProjects,saveProject} from './store';
const LIMIT=150*1024*1024;

export async function createBackup():Promise<Blob>{
  return new Blob([JSON.stringify({app:'codeforge',version:1,projects:await listProjects()})],{type:'application/json'});
}

const validFile=(f:SFile)=>!!f&&typeof f.data==='string'&&(f.kind==='text'||f.kind==='bin')&&typeof f.path==='string'&&normPath(f.path)===f.path&&!f.path.split('/').includes('..');

/** Adds the backed-up projects as new copies. Existing projects are never overwritten. */
export async function restoreBackup(file:File):Promise<number>{
  if(file.size>LIMIT)throw new Error('ملف النسخة الاحتياطية كبير جداً.');
  let data:{app?:string;version?:number;projects?:Project[]};
  try{data=JSON.parse(await file.text());}catch{throw new Error('الملف ليس نسخة احتياطية صالحة.');}
  if(data?.app!=='codeforge'||data.version!==1||!Array.isArray(data.projects))throw new Error('الملف ليس نسخة احتياطية من CODEFORGE.');
  const good=data.projects.filter(p=>p&&typeof p.name==='string'&&Array.isArray(p.files)&&p.files.every(validFile));
  if(!good.length)throw new Error('لا توجد مشاريع صالحة في الملف.');
  for(const p of good){
    const entry=p.files.some(f=>f.path===p.entry)?p.entry:pickEntry(p.files);
    await saveProject({id:uid(),name:p.name,files:p.files,entry,updatedAt:Number(p.updatedAt)||Date.now()});
  }
  return good.length;
}
