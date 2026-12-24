const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';
import '../styles/theme.css';
import '../styles/app.css';

export const metadata = {
  title: {
    default: 'ولوفان — اطراف دانشگاهت رو کشف کن',
    template: '%s | ولوفان',
  },
  description: 'کلاس تموم شد، حالا کجا بریم؟ ولوفان جاهای خوب اطراف دانشگاه رو پیدا می‌کنه. (نسخهٔ نمایشی)',
  icons: { icon: `${BASE_PATH}/favicon.svg` },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#FAF8F3',
};

// Applies the saved look (light by default) before the first paint, so there is no flash.
const boot = `try{var s=JSON.parse(localStorage.getItem('velofun.v4')||'{}');var d=document.documentElement;d.dataset.theme=s.theme||'light';d.dataset.palette=s.palette||'pastel';d.dataset.accent=s.accent||'blue';}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" data-theme="light" data-palette="pastel" data-accent="blue" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
