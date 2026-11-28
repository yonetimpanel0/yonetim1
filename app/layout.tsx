import type { Metadata } from 'next';
import './globals.css';
import { loadSiteData } from '@/lib/server/site';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await loadSiteData();
  const name = settings?.site_title || 'ETİC';
  return {
    title: `${name} - Kurumsal Tanıtım`,
    description: 'Kurumsal tanıtım, projeler ve iletişim platformu',
  };
}

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="antialiased selection:bg-white/20">{children}</body>
    </html>
  );
}
