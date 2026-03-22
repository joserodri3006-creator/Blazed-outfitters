'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

const CELLS = [
  {
    src: '/photos/lb1.jpg',
    alt: 'The Collection – featured look',
    label: 'Spring Statement',
    className: 'aspect-[2/3] lg:aspect-auto lg:col-start-1 lg:row-start-1 lg:row-span-2',
    delay: 0,
  },
  {
    src: '/photos/lb2.jpg',
    alt: 'The Collection – urban drift',
    label: 'Urban Drift',
    className: 'aspect-[16/9] lg:aspect-auto lg:col-start-2 lg:col-span-2 lg:row-start-1',
    delay: 120,
  },
  {
    src: '/photos/lb3.jpg',
    alt: 'The Collection – night presence',
    label: 'Night Presence',
    className: 'aspect-square lg:aspect-auto lg:col-start-2 lg:row-start-2',
    delay: 240,
  },
  {
    src: '/photos/lb4.jpg',
    alt: 'The Collection – street minimal',
    label: 'Street Minimal',
    className: 'aspect-square lg:aspect-auto lg:col-start-3 lg:row-start-2',
    delay: 360,
  },
];

export default function LookbookGrid() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add('lb-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="space-y-2">
      {/* Asymmetric 3-col grid: lb1 left (tall), lb2 top-right (wide), lb3+lb4 bottom-right split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 lookbook-grid">
        {CELLS.map((cell, i) => (
          <div
            key={cell.src}
            ref={(el) => { refs.current[i] = el; }}
            className={`relative overflow-hidden bg-paper3 group lb-cell ${cell.className}`}
            style={{ transitionDelay: `${cell.delay}ms` }}
          >
            <Image
              src={cell.src}
              alt={cell.alt}
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-500" />
            <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out p-5 lg:p-8">
              <p className="font-heading italic text-white text-2xl lg:text-3xl leading-none tracking-wide">
                {cell.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Full-width bottom strip: lb5 */}
      <div
        ref={(el) => { refs.current[4] = el; }}
        className="relative overflow-hidden bg-paper3 group lb-cell"
        style={{ height: '34vh', transitionDelay: '480ms' }}
      >
        <Image
          src="/photos/lb5.jpg"
          alt="The Collection – panoramic"
          fill
          sizes="100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-500" />
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out p-5 lg:p-8">
          <p className="font-heading italic text-white text-2xl lg:text-3xl leading-none tracking-wide">
            The Full Look
          </p>
        </div>
      </div>
    </div>
  );
}
