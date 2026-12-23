'use client';
export default function GlobalError({reset}:{error:Error&{digest?:string};reset:()=>void}){
  return <html lang="ar" dir="rtl"><body style={{fontFamily:'system-ui,Tahoma,sans-serif',display:'grid',placeItems:'center',minHeight:'100vh',margin:0,textAlign:'center'}}>
    <div role="alert"><h1>حدث خطأ غير متوقع</h1><p>تعذر تحميل الموقع. حاول مرة أخرى.</p><button type="button" onClick={()=>reset()} style={{padding:'10px 18px',borderRadius:10,border:'1px solid #ccc',cursor:'pointer'}}>إعادة المحاولة</button></div>
  </body></html>;
}
