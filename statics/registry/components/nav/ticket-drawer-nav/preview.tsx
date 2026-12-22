'use client';

import React, { useEffect, useState } from 'react';
import { pickRandomDotaHeroLines } from '@/lib/preview-quotes';
import TicketDrawerNav from './component';
import { DEFAULT_NAV_ITEMS, DEFAULT_NEWS_ITEMS } from './parts/data';
import type { NavLinkItem, NewsTicketItem } from './parts/types';

const SAMPLE_DATES = [
  'Sep. 20',
  'Jun. 7',
  'May. 5',
  'Apr. 20',
  'Mar. 6',
  'Feb. 14',
  'Jan. 28',
];

export default function TicketDrawerNavPreview() {
  const [ready, setReady] = useState(false);
  const [navItems, setNavItems] = useState<NavLinkItem[]>(DEFAULT_NAV_ITEMS);
  const [activeRoute, setActiveRoute] = useState(DEFAULT_NAV_ITEMS[0].label);
  const [newsItems, setNewsItems] =
    useState<NewsTicketItem[]>(DEFAULT_NEWS_ITEMS);

  useEffect(() => {
    const picks = pickRandomDotaHeroLines(7);
    if (picks.length >= 4) {
      const heroNav: NavLinkItem[] = picks.slice(0, 4).map((p) => ({
        label: p.hero,
        href: `#${p.hero.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      }));
      setNavItems(heroNav);
      setActiveRoute(heroNav[0].label);
    }

    setNewsItems(
      picks.map((p, idx) => ({
        id: `ticket-${idx}`,
        source: p.hero,
        date: SAMPLE_DATES[idx % SAMPLE_DATES.length],
        year: '2026',
        summary: p.line,
        tag: '(Dota 2)',
        href: `#ticket-${idx}`,
        imageSrc: DEFAULT_NEWS_ITEMS[idx % DEFAULT_NEWS_ITEMS.length].imageSrc,
      }))
    );
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <TicketDrawerNav
      navItems={navItems}
      activeLabel={activeRoute}
      newsItems={newsItems}
      showSoundToggle={false}
      defaultOpen={true}
      onNavigate={(item) => setActiveRoute(item.label)}
    />
  );
}
