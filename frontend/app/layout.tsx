import type {ReactNode} from 'react';
import './globals.css';
import './motion.css';
import MotionInit from '../components/MotionInit';
import ServiceWorkerRegister from '../components/ServiceWorkerRegister';
import {SITE_URL,BASE_PATH} from '../lib/site';
import type {Metadata,Viewport} from 'next';
import {IBM_Plex_Sans_Arabic} from 'next/font/google';

const arabicFont=IBM_Plex_Sans_Arabic({subsets:['arabic','latin'],weight:['400','500','600','700'],display:'swap',variable:'--font-arabic'});

const siteUrl=SITE_URL;
const publisherId=process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID||'';
const validPublisher=/^ca-pub-\d{10,}$/.test(publisherId);

export const metadata:Metadata={
  metadataBase:new URL(siteUrl),
  title:{default:'CODEFORGE — مساحة عملك لبناء الويب',template:'%s | CODEFORGE'},
  description:'مساحة عمل عربية للمطورين: ارفع مشاريع الويب، استعرض الملفات، حرّر الأكواد، عاين صفحاتك وشغّل مشاريع React وNext.js.',
  alternates:{canonical:`${siteUrl}/`},
  applicationName:'CODEFORGE',
  category:'developer tools',
  keywords:['محرر أكواد','معاينة HTML','تشغيل React','Next.js','StackBlitz','محرر ويب عربي','Forge Studio','كاشف أخطاء الكود','تعلّم HTML وCSS','أدوات JSON وCSS','CODEFORGE'],
  formatDetection:{telephone:false,email:false,address:false},
  authors:[{name:'CODEFORGE'}],
  creator:'CODEFORGE',
  publisher:'CODEFORGE',
  openGraph:{
    type:'website',locale:'ar_AR',url:siteUrl,siteName:'CODEFORGE',
    title:'CODEFORGE — مساحة عملك لبناء الويب',
    description:'ارفع مشاريع الويب وحرّر ملفاتها وعاين النتائج وشغّل مشاريع React وNext.js من المتصفح.',
    images:[{url:'/og-codeforge.png',width:1200,height:630,alt:'CODEFORGE — مساحة عملك لبناء الويب'}]
  },
  twitter:{card:'summary_large_image',title:'CODEFORGE — مساحة عملك لبناء الويب',description:'ارفع مشاريع الويب وحرّر ملفاتها وعاين النتائج وشغّل مشاريع React وNext.js من المتصفح.',images:['/og-codeforge.png']},
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},
};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:[{media:'(prefers-color-scheme: light)',color:'#ffffff'},{media:'(prefers-color-scheme: dark)',color:'#17191e'}]};

const structuredData={
  '@context':'https://schema.org',
  '@graph':[
    {'@type':'Organization','@id':`${siteUrl}/#org`,name:'CODEFORGE',url:siteUrl,logo:`${siteUrl}/icon-512.png`},
    {'@type':'WebSite','@id':`${siteUrl}/#website`,url:siteUrl,name:'CODEFORGE',inLanguage:'ar',publisher:{'@id':`${siteUrl}/#org`}},
    {'@type':'SoftwareApplication','@id':`${siteUrl}/#app`,name:'CODEFORGE',applicationCategory:'DeveloperApplication',operatingSystem:'Any',browserRequirements:'Requires a modern web browser',inLanguage:'ar',description:'ارفع مشاريع الويب وحرّر ملفاتها وعاين النتائج وشغّل مشاريع React وNext.js من المتصفح.',url:siteUrl,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},featureList:['رفع مشاريع ZIP متعددة الملفات','استعراض وتحرير ملفات المشروع','معاينة صفحات HTML','تشغيل مشاريع React وNext.js عبر StackBlitz','تنزيل المشاريع بصيغة ZIP','Forge Studio: محرر متعدد الملفات ومشاريع محفوظة','طرفية ذكية محلية: تطوير المشروع بالأوامر وكاشف أخطاء','Forge Tools وForge Preview','Forge Learn: دروس وقوالب']}
  ]
};

export default function RootLayout({children}:{children:ReactNode}){
  return <html lang="ar" dir="rtl" className={arabicFont.variable}>
    <head>
      <link rel="icon" href={`${BASE_PATH}/icon.svg`} type="image/svg+xml"/>
      <link rel="manifest" href={`${BASE_PATH}/site.webmanifest`}/>
      <link rel="dns-prefetch" href="//bauval.org"/>
      <meta name="referrer" content="strict-origin-when-cross-origin"/>
      <meta name="color-scheme" content="light dark"/>
      <link rel="apple-touch-icon" href={`${BASE_PATH}/apple-touch-icon.png`}/>
      {validPublisher&&<script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`} crossOrigin="anonymous"/>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData)}}/>
    </head>
    <body>
      <a className="skip-link" href="#main">انتقل إلى المحتوى</a>
      <MotionInit/>
      <ServiceWorkerRegister/>
      {children}
    </body>
  </html>;
}
