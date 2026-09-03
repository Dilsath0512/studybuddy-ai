/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tell Next.js to treat these CJS-only packages as external Node.js modules
  // rather than bundling them — this avoids ESM/CJS interop issues.
  serverExternalPackages: ['pdf-parse', 'mammoth'],

  // Increase server action body size limit for file uploads
  experimental: {
    serverActions: {
      bodySizeLimit: '11mb',
    },
  },
};

export default nextConfig;
