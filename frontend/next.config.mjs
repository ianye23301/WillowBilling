/** @type {import('next').NextConfig} */
const nextConfig = {
  
  async redirects() {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: true,
      },
    ];

    
  },


  // Proxies through the nextJS server to avoid CORS errors.
  async rewrites() {
    return [
      {
        source: '/api/clinsight/edi/json/upload',
        destination: 'http://localhost:5080/clinsight/api/edi/json/upload',
      },
    ]
  },
};

export default nextConfig;
