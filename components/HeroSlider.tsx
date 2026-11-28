'use client';

import { useState, useEffect, useCallback, TouchEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '@/lib/types';

interface HeroSliderProps {
  slides: HeroSlide[];
  isDark: boolean;
}

const INTERVAL_MS = 5000;

export default function HeroSlider({ slides, isDark }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const total = slides.length;
  // Slayt silindiğinde/eklendiğinde indeks sınırda kalsın.
  const active = total ? Math.min(current, total - 1) : 0;

  const go = useCallback(
    (delta: number) => setCurrent((prev) => (total ? (prev + delta + total) % total : 0)),
    [total]
  );

  // Kendiliğinden döner: fare üstündeyken ya da sekme gizliyken durur.
  // `active` bağımlılıkta olduğu için elle geçişten sonra süre yeniden başlar.
  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') go(1);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [total, paused, active, go]);

  if (total === 0) return null;

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => setTouchStartX(e.touches[0].clientX);
  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 40) go(1);
    if (diff < -40) go(-1);
    setTouchStartX(null);
  };

  const caption = slides[active]?.caption?.trim();

  return (
    <div className={`rounded-2xl overflow-hidden ${isDark ? 'led-panel-dark' : 'led-panel-light'}`}>
      <div
        className="relative w-full h-[320px] sm:h-[460px] md:h-[540px] bg-black/40 select-none"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Tüm görseller üst üste durur; yalnızca sıradaki görünür (yumuşak geçiş, anında yükleme). */}
        {slides.map((slide, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={slide.id}
            src={slide.image_url}
            alt={slide.caption || 'Tanıtım Görseli'}
            draggable={false}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
              i === active ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={i !== active}
          />
        ))}

        {total > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Önceki"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/80 backdrop-blur-md transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Sonraki"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/80 backdrop-blur-md transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrent(idx)}
                  aria-label={`Görsel ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === active ? 'w-7 bg-white' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Alt yazı girildiyse görünür, boş bırakıldıysa hiç çıkmaz */}
      {caption && (
        <div
          className={`px-6 py-4 text-center font-medium text-base sm:text-lg border-t ${
            isDark
              ? 'bg-zinc-950/90 text-zinc-100 border-white/10'
              : 'bg-white text-zinc-800 border-zinc-200'
          }`}
        >
          {caption}
        </div>
      )}
    </div>
  );
}
