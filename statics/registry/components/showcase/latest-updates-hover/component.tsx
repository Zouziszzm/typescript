'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from './styles.module.css';
import { DEFAULT_UPDATES } from './parts/data';
import { ArrowPill } from './parts/arrow-pill';
import type { LatestUpdatesHoverProps, UpdateItem } from './parts/types';

export default function LatestUpdatesHover({
  heading = 'Latest updates',
  items = DEFAULT_UPDATES,
  ctaLabel = 'All news',
  ctaHref = '#latest',
  onItemClick,
  onCtaClick,
  className = '',
}: LatestUpdatesHoverProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    const container = imageContainerRef.current;
    if (!section || !list || !container) return;

    const isTouch =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    gsap.set(container, { yPercent: -50 });
    const quickY = gsap.quickTo(container, 'y', {
      duration: 0.5,
      ease: 'power4.out',
    });

    const handleListEnter = () => {
      if (window.innerWidth < 768) return;
      container.classList.add(styles.isOn);
      gsap.killTweensOf(container, 'opacity');
      gsap.fromTo(container, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    };

    const handleListLeave = () => {
      gsap.killTweensOf(container, 'opacity');
      gsap.to(container, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          container.classList.remove(styles.isOn);
          while (container.firstChild) {
            container.removeChild(container.firstChild);
          }
        },
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      const rect = section.getBoundingClientRect();
      const relativeY = e.clientY - rect.top + container.offsetHeight * 0.08;
      quickY(relativeY);
    };

    list.addEventListener('mouseenter', handleListEnter);
    list.addEventListener('mouseleave', handleListLeave);
    list.addEventListener('mousemove', handleMouseMove);

    return () => {
      list.removeEventListener('mouseenter', handleListEnter);
      list.removeEventListener('mouseleave', handleListLeave);
      list.removeEventListener('mousemove', handleMouseMove);
      gsap.killTweensOf(container);
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
  }, [items]);

  const revealImage = (item: UpdateItem) => {
    const container = imageContainerRef.current;
    if (!container || window.innerWidth < 768 || !item.imageSrc) return;

    const slide = document.createElement('div');
    slide.className = styles.imageSlide;

    const img = document.createElement('img');
    img.src = item.imageSrc;
    img.alt = item.imageAlt ?? item.title;

    slide.appendChild(img);
    container.appendChild(slide);

    gsap.to([slide, img], {
      y: 0,
      duration: 0.6,
      ease: 'expo.inOut',
    });

    while (container.children.length > 20) {
      container.removeChild(container.children[0]);
    }
  };

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} px-6 py-16 md:px-12 lg:px-16 bg-[#f7f6f3] ${className}`}
    >
      <div className="mx-auto max-w-6xl">
        <h2 className={styles.heading}>{heading}</h2>

        <ul ref={listRef} className={styles.list}>
          {items.map((item) => (
            <li
              key={item.id}
              className={styles.listItem}
              onMouseEnter={() => revealImage(item)}
            >
              <a
                href={item.href ?? '#'}
                className={styles.listLink}
                aria-label={`Read more about ${item.title}`}
                onClick={(e) => {
                  if (onItemClick) {
                    e.preventDefault();
                    onItemClick(item);
                  }
                }}
              >
                <h3 className={styles.itemTitle}>{item.title}</h3>
                <p className={styles.itemExcerpt}>{item.excerpt}</p>
                <span className={styles.itemDate}>{item.date}</span>
                <div className={styles.itemButton}>
                  <ArrowPill />
                </div>
              </a>
            </li>
          ))}
        </ul>

        <div ref={imageContainerRef} className={styles.imageContainer} aria-hidden="true" />

        <a
          href={ctaHref}
          className={styles.ctaLink}
          onClick={(e) => {
            if (onCtaClick) {
              e.preventDefault();
              onCtaClick();
            }
          }}
        >
          <ArrowPill label={ctaLabel} />
        </a>
      </div>
    </section>
  );
}
