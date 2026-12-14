import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono, Noto_Sans_Arabic, Noto_Sans_Devanagari, Noto_Sans_Kannada, Noto_Sans_Malayalam, Noto_Sans_Tamil, Noto_Sans_Telugu } from 'next/font/google';
import { AuthProvider } from '@/components/auth';
import { LangProvider } from '@/components/lang';
import Shell from '@/components/Shell';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--f-display' });
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body', adjustFontFallback: false });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--f-mono' });
// Script fonts are not preloaded: the browser fetches one only when its characters appear.
const ml = Noto_Sans_Malayalam({ subsets: ['malayalam'], variable: '--f-ml', preload: false, adjustFontFallback: false });
const ta = Noto_Sans_Tamil({ subsets: ['tamil'], variable: '--f-ta', preload: false, adjustFontFallback: false });
const hi = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--f-hi', preload: false, adjustFontFallback: false });
const te = Noto_Sans_Telugu({ subsets: ['telugu'], variable: '--f-te', preload: false, adjustFontFallback: false });
const kn = Noto_Sans_Kannada({ subsets: ['kannada'], variable: '--f-kn', preload: false, adjustFontFallback: false });
const ar = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--f-ar', preload: false, adjustFontFallback: false });

export const metadata = {
  title: { default: 'Math Made Easy: mental math, step by step', template: '%s | Math Made Easy' },
  description: 'Animated Vedic and mental math tricks with step-by-step playback and practice, in nine languages.',
};
export const viewport = { themeColor: '#0b1026', colorScheme: 'dark', viewportFit: 'cover' };

export default function RootLayout({ children }) {
  const fonts = [display, body, mono, ml, ta, hi, te, kn, ar].map((f) => f.variable).join(' ');
  return (
    <html lang="en" dir="ltr" className={fonts}>
      <body>
        <LangProvider>
          <AuthProvider>
            <Shell>{children}</Shell>
          </AuthProvider>
        </LangProvider>
      </body>
    </html>
  );
}
