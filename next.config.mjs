import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** Origin of a configured URL, or null when it is unset or invalid. */
const originOf = (url) => {
  try {
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
};

// Back-end origins the browser talks to directly (Django API, nearby-vets service).
const apiOrigins = [process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL, process.env.NEXT_PUBLIC_API_URL]
  .map(originOf)
  .filter(Boolean);

/** @param {string} phase @returns {import('next').NextConfig} */
export default function config(phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  // FE-06: one content security policy for every page. It allows only what the app uses:
  // the API, Google Maps, Firebase, Stripe and YouTube (disease-prevention videos).
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://maps.googleapis.com https://maps.gstatic.com https://js.stripe.com https://www.youtube.com https://s.ytimg.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    [
      "connect-src 'self'",
      ...apiOrigins,
      'https://maps.googleapis.com https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebasedatabase.app wss://*.firebasedatabase.app https://api.stripe.com',
      isDev ? 'ws: http://localhost:* http://127.0.0.1:*' : '',
    ].filter(Boolean).join(' '),
    'frame-src https://js.stripe.com https://checkout.stripe.com https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com',
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com",
    "frame-ancestors 'none'",
    isDev ? '' : 'upgrade-insecure-requests',
  ].filter(Boolean).join('; ');

  const securityHeaders = [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), payment=(self "https://js.stripe.com"), interest-cohort=()' },
    ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
  ];

  const nextConfig = {
    poweredByHeader: false,
    // /Login and /login are different paths: without this, the old-URL redirects below would also match the new routes and loop.
    experimental: { caseSensitiveRoutes: true },
    // FE-08: no console output in production bundles, except errors.
    compiler: {
      removeConsole: isDev ? false : { exclude: ['error'] },
    },
    async headers() {
      return [{ source: '/:path*', headers: securityHeaders }];
    },
    // FE-15: old public URLs keep working after the move to the new routes.
    async redirects() {
      return [
        { source: '/Login', destination: '/login', permanent: true },
        { source: '/Signup', destination: '/signup', permanent: true },
        { source: '/ContactUs', destination: '/contact', permanent: true },
        { source: '/forgotPassword', destination: '/forgot-password', permanent: true },
        { source: '/Myblogs/:id', destination: '/blog/:id', permanent: true },
      ];
    },
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'storage.googleapis.com',
          port: '',
          pathname: '/**',
        },
      ],
    },
    webpack(config) {
      // Grab the existing rule that handles SVG imports
      const fileLoaderRule = config.module.rules.find((rule) =>
        rule.test?.test?.('.svg')
      );

      config.module.rules.push(
        // Reapply the existing rule, but only for svg imports ending in ?url
        {
          ...fileLoaderRule,
          test: /\.svg$/i,
          resourceQuery: /url/, // *.svg?url
        },
        // Convert all other *.svg imports to React components
        {
          test: /\.svg$/i,
          issuer: fileLoaderRule.issuer,
          resourceQuery: { not: [...fileLoaderRule.resourceQuery.not, /url/] }, // exclude if *.svg?url
          use: ['@svgr/webpack'],
        }
      );

      // Modify the file loader rule to ignore *.svg, since we have it handled now.
      fileLoaderRule.exclude = /\.svg$/i;

      return config;
    },
    // ...other config
  };

  return nextConfig;
}
