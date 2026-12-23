import type {ReactNode} from 'react';
import type {Metadata} from 'next';
import '../../components/studio/studio.css';
export const metadata:Metadata={title:'Forge Studio — محرر مشاريع الويب',description:'محرر ملفات متعددة مع معاينة فورية وإدارة المشاريع واستيراد ZIP وطرفية ذكية تعمل بالكامل في متصفحك.',alternates:{canonical:'/studio'},robots:{index:false,follow:true}};
export default function StudioLayout({children}:{children:ReactNode}){return children;}
