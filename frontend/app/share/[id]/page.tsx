import {BASE_PATH} from '../../../lib/site';
export function generateStaticParams(){return [{id:'legacy'}];}
export default function LegacyRoute(){return <meta httpEquiv="refresh" content={`0;url=${BASE_PATH}/`}/>;}
