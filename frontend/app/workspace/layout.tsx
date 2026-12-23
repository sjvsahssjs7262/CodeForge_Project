import type {ReactNode} from 'react';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'محرر صفحات الويب',description:'أدخل كود HTML أو CSS أو JavaScript، أنشئ صفحة ويب، عاينها ونزّل ملف HTML.',robots:{index:false,follow:true},alternates:{canonical:'/workspace'}};
export default function WorkspaceLayout({children}:{children:ReactNode}){return children;}
