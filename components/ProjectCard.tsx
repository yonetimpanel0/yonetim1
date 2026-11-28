'use client';

import { useState, TouchEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProjectItem } from '@/lib/types';

interface ProjectCardProps {
  project: ProjectItem;
  isDark: boolean;
}

export default function ProjectCard({ project, isDark }: ProjectCardProps) {
  const [index, setIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const images = project.images || [];
  const total = images.length;

  const next = () => {
    if (total <= 1) return;
    setIndex((prev) => (prev + 1) % total);
  };

  const prev = () => {
    if (total <= 1) return;
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 40) next();
    if (diff < -40) prev();
    setTouchStartX(null);
  };

  return (
    <div
      className={`rounded-2xl overflow-hidden flex flex-col ${
        isDark ? 'led-panel-dark' : 'led-panel-light'
      }`}
    >
      {/* Instagram tarzı kaydırmalı görsel alanı */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-[4/3] bg-zinc-900 select-none overflow-hidden group"
      >
        {total > 0 ? (
          <img
            src={images[index]}
            alt={`${project.title} - ${index + 1}`}
            className="w-full h-full object-cover transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm">
            Görsel Eklenmemiş
          </div>
        )}

        {/* Sağ Üst Sayaç: Örn 3/10 */}
        {total > 0 && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-semibold tracking-wider backdrop-blur-md border border-white/15">
            {index + 1}/{total}
          </div>
        )}

        {/* Sol / Sağ Ok Butonları */}
        {total > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Önceki Görsel"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-black/80 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              aria-label="Sonraki Görsel"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-black/80 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/45'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Proje Başlığı ve Açıklaması */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-zinc-900'}`}>
          {project.title}
        </h3>
        {project.description && (
          <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            {project.description}
          </p>
        )}
      </div>
    </div>
  );
}
