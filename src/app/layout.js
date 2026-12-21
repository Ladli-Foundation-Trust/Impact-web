import './globals.css';
import { Poppins } from 'next/font/google';
import { AuthProvider } from '@/components/AuthProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollProgress from '@/components/fx/ScrollProgress';
import StickyCta from '@/components/fx/StickyCta';
import { AnalyticsScripts, AnalyticsNoScript } from '@/components/Analytics';
import { IMPACT_SITE_URL } from '@/config/site';
import { ageRange } from '@/config/content';
import { getAgeBand } from '@/lib/campaign';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-poppins',
});

// Description carries the live age band from the admin settings.
export async function generateMetadata() {
  const band = await getAgeBand();
  return {
    metadataBase: new URL(IMPACT_SITE_URL),
    title: {
      default: 'Skill for All Challenge · Learn free, skill others, earn rewards',
      template: '%s · Skill for All Challenge',
    },
    description:
      `Learn a free Adobe course, earn a certificate, then skill others or make the best reel. Badges, certificates, trophies and cash prizes at 2,000+ and 10,000+ people skilled, by Ladli Foundation Trust. Ages ${ageRange(band)}. Closes 31 Mar 2027.`,
    openGraph: {
      title: 'Skill for All Challenge · Learn free, skill others, earn rewards',
      description: 'Tum seekho. Doston ko sikhao. 2,000+ logon ko sikhao, ₹10,000 pakka. Free Adobe courses by Ladli Foundation.',
      siteName: 'Skill for All Challenge',
      type: 'website',
    },
    referrer: 'no-referrer',
  };
}

export const viewport = { themeColor: '#813287' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="flex min-h-screen flex-col">
        <AnalyticsNoScript />
        <AnalyticsScripts />
        <AuthProvider>
          <ScrollProgress />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <StickyCta />
        </AuthProvider>
      </body>
    </html>
  );
}
