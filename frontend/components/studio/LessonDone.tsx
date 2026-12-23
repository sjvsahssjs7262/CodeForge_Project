"use client";
import {useDone} from '../../lib/forge/progress';

export default function LessonDone({id}:{id:string}){
  const [done,toggle]=useDone();const on=done.includes(id);
  return <button type="button" className={'button '+(on?'button-light':'button-dark')} aria-pressed={on} onClick={()=>toggle(id)}>{on?'✓ منجز':'علّم كمنجز'}</button>;
}
