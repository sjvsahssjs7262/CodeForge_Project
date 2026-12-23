/** Static export for GitHub Pages. */
const basePath=process.env.NEXT_PUBLIC_BASE_PATH||'';
/** @type {import('next').NextConfig} */
export default {
  output:'export',
  basePath,
  trailingSlash:true,
  poweredByHeader:false,
  reactStrictMode:true,
  images:{unoptimized:true},
  experimental:{optimizePackageImports:['lucide-react']}
};
