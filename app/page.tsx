import SiteView from '@/components/SiteView';
import { loadSiteData } from '@/lib/server/site';

// Yönetim panelinde yapılan değişiklikler önbelleğe takılmadan hemen görünsün.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { settings, slides, projects } = await loadSiteData();
  return <SiteView settings={settings} slides={slides} projects={projects} />;
}
