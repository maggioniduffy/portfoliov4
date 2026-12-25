import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  agentRules: false,
  images: { formats: ["image/avif", "image/webp"] },
  // Files of the previous design that were public URLs.
  redirects: async () => [
    { source: "/og-image.png", destination: "/og/en/welcome.png", permanent: true },
    { source: "/og_image_preview.svg", destination: "/og/en/welcome.png", permanent: true },
    { source: "/apple-touch-icon.png", destination: "/apple-icon.png", permanent: true },
    { source: "/android-chrome-:size(192|512)x:rest(.*).png", destination: "/icon-:size.png", permanent: true },
    { source: "/favicon-:rest(16x16|32x32).png", destination: "/favicon.ico", permanent: true },
    { source: "/videos/kkapp.mp4", destination: "/software#kkapp", permanent: true },
    { source: "/videos/testimonial-kkapp.mp4", destination: "/software#kkapp", permanent: true },
    { source: "/videos/colchoncito.mp4", destination: "/software#colchoncito", permanent: true },
    { source: "/images/thingteca.png", destination: "/projects/thingteca-en.png", permanent: true },
    { source: "/images/cosateca.png", destination: "/projects/thingteca-es.png", permanent: true },
    { source: "/images/fire-calendar:rest(.*)", destination: "/projects/fire-calendar.png", permanent: true },
    { source: "/images/kkapp-:rest(.*)", destination: "/projects/kk-map.webp", permanent: true },
    { source: "/images/colchoncito.png", destination: "/projects/colchoncito-es.webp", permanent: true },
  ],
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
