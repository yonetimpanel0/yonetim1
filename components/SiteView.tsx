'use client';

import { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  MessageCircle,
  Instagram,
  MapPin,
  Target,
  Compass,
  Info,
} from 'lucide-react';
import type { SiteSettings, HeroSlide, ProjectItem } from '@/lib/types';
import HeroSlider from '@/components/HeroSlider';
import ProjectCard from '@/components/ProjectCard';

interface SiteViewProps {
  settings: SiteSettings | null;
  slides: HeroSlide[];
  projects: ProjectItem[];
}

export default function SiteView({ settings, slides, projects }: SiteViewProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (localStorage.getItem('etic_theme') === 'light') setIsDark(false);
  }, []);

  const toggleTheme = () => {
    const nextTheme = !isDark;
    setIsDark(nextTheme);
    localStorage.setItem('etic_theme', nextTheme ? 'dark' : 'light');
  };

  const cleanWhatsapp = (settings?.whatsapp_number || '').replace(/[^0-9]/g, '');
  const cleanInstagram = (settings?.instagram_username || '')
    .replace(/^@/, '')
    .replace(/^https?:\/\/(www\.)?instagram\.com\//, '')
    .replace(/\/$/, '');

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-[#09090b] text-zinc-100' : 'bg-zinc-100 text-zinc-900'
      }`}
    >
      {/* Üst Menü (Admin butonu yok, sadece URL sonuna /admin yazınca girilir) */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
          isDark ? 'bg-[#09090b]/80 border-white/10' : 'bg-white/80 border-zinc-200'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="#" className="text-xl sm:text-2xl font-extrabold tracking-wider">
            {settings?.site_title || 'ETİC'}
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium opacity-85">
            <a href="#hakkimizda" className="hover:opacity-100 transition">Hakkımızda</a>
            <a href="#misyon-vizyon" className="hover:opacity-100 transition">Misyon & Vizyon</a>
            <a href="#projeler" className="hover:opacity-100 transition">İşlerimiz</a>
            <a href="#ulasim" className="hover:opacity-100 transition">Ulaşım</a>
          </nav>

          <button
            onClick={toggleTheme}
            aria-label="Tema Değiştir"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              isDark
                ? 'bg-zinc-900 border-white/15 text-zinc-200 hover:border-white/35 shadow-[0_0_15px_rgba(255,255,255,0.08)]'
                : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-50 shadow-sm'
            }`}
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Açık Tema</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Koyu Tema</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-20">
        {/* 1. Ana Ekran Dönen Fotoğraflar */}
        {slides.length > 0 && (
          <section>
            <HeroSlider slides={slides} isDark={isDark} />
          </section>
        )}

        {/* 2. Hakkımızda */}
        {settings?.about_text && (
          <section id="hakkimizda" className="scroll-mt-24">
            <div className={`p-7 sm:p-10 rounded-2xl ${isDark ? 'led-panel-dark' : 'led-panel-light'}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2.5 rounded-xl ${isDark ? 'bg-white/10' : 'bg-zinc-900/5'}`}>
                  <Info className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Hakkımızda</h2>
              </div>
              <p
                className={`text-base sm:text-lg leading-relaxed whitespace-pre-line ${
                  isDark ? 'text-zinc-300' : 'text-zinc-700'
                }`}
              >
                {settings.about_text}
              </p>
            </div>
          </section>
        )}

        {/* 3. Misyon & Vizyon */}
        {(settings?.mission_text || settings?.vision_text) && (
          <section id="misyon-vizyon" className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-6">
            {settings?.mission_text && (
              <div className={`p-7 sm:p-8 rounded-2xl ${isDark ? 'led-panel-dark' : 'led-panel-light'}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2.5 rounded-xl ${isDark ? 'bg-white/10' : 'bg-zinc-900/5'}`}>
                    <Target className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold">Misyonumuz</h2>
                </div>
                <p className={`leading-relaxed whitespace-pre-line ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {settings.mission_text}
                </p>
              </div>
            )}

            {settings?.vision_text && (
              <div className={`p-7 sm:p-8 rounded-2xl ${isDark ? 'led-panel-dark' : 'led-panel-light'}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2.5 rounded-xl ${isDark ? 'bg-white/10' : 'bg-zinc-900/5'}`}>
                    <Compass className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold">Vizyonumuz</h2>
                </div>
                <p className={`leading-relaxed whitespace-pre-line ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  {settings.vision_text}
                </p>
              </div>
            )}
          </section>
        )}

        {/* 4. İşler: devam edenler ve bitenler ayrı ayrı */}
        {projects.length > 0 && (
          <div id="projeler" className="scroll-mt-24 space-y-16">
            {[
              { title: 'Devam Eden İşler', items: projects.filter((p) => p.status === 'devam') },
              { title: 'Bitmiş İşler', items: projects.filter((p) => p.status !== 'devam') },
            ]
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <section key={group.title} className="space-y-8">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{group.title}</h2>
                    <p className={`text-sm mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      Görselleri yana kaydırarak veya okları kullanarak inceleyebilirsiniz.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {group.items.map((project) => (
                      <ProjectCard key={project.id} project={project} isDark={isDark} />
                    ))}
                  </div>
                </section>
              ))}
          </div>
        )}

        {/* 5. En Altta Ulaşım & Otomatik WhatsApp / Instagram Butonları */}
        <footer id="ulasim" className="scroll-mt-24 pt-4 pb-12">
          <div className={`p-7 sm:p-10 rounded-2xl ${isDark ? 'led-panel-dark' : 'led-panel-light'}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <h2 className="text-2xl font-bold">Ulaşım & İletişim</h2>
                {settings?.address_text && (
                  <p
                    className={`flex items-start gap-2.5 text-sm sm:text-base ${
                      isDark ? 'text-zinc-300' : 'text-zinc-700'
                    }`}
                  >
                    <MapPin className="w-5 h-5 shrink-0 mt-0.5 opacity-80" />
                    <span>{settings.address_text}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>WhatsApp ile Ulaş</span>
                  </a>
                )}

                {cleanInstagram && (
                  <a
                    href={`https://instagram.com/${cleanInstagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:opacity-90 text-white shadow-lg shadow-fuchsia-600/20 transition"
                  >
                    <Instagram className="w-5 h-5" />
                    <span>@{cleanInstagram}</span>
                  </a>
                )}
              </div>
            </div>

            <div
              className={`mt-8 pt-6 border-t text-xs flex justify-between items-center ${
                isDark ? 'border-white/10 text-zinc-500' : 'border-zinc-200 text-zinc-500'
              }`}
            >
              <span>© {new Date().getFullYear()} {settings?.site_title || 'ETİC'}. Tüm hakları saklıdır.</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
