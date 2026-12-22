'use client';

import React, { useId } from 'react';
import { SAFDS_LOGO_PATH } from './data';
import { CartContainer } from './drawer-styles';
import type { CartItemData, NavVariantTheme } from './types';

export function SafdsLogoSvg() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      xmlSpace="preserve"
      viewBox="0 0 2556.67 1197.11"
      aria-hidden="true"
    >
      <path d={SAFDS_LOGO_PATH} />
    </svg>
  );
}

export function BurgerCornerArrowSvg({ color }: { color: string }) {
  const maskId = useId();
  return (
    <svg
      className="arrow-svg"
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <mask
        id={maskId}
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="10"
        height="10"
      >
        <path
          d="M3.81344 5.89645C3.61818 6.09171 3.61818 6.40822 3.81344 6.60348L5.89645 8.68649C6.09171 8.88175 6.40822 8.88175 6.60348 8.68649L8.68746 6.60348C8.88251 6.40826 8.88251 6.09167 8.68746 5.89645C8.49226 5.70124 8.17571 5.70135 7.98043 5.89645L6.24996 7.62594L4.52047 5.89645C4.32521 5.70118 4.0087 5.70118 3.81344 5.89645Z"
          fill="#121212"
        />
        <path
          d="M4.58398 1.16699L1.66699 1.16699C1.39085 1.16699 1.16699 1.39085 1.16699 1.66699C1.16699 1.94313 1.39085 2.16699 1.66699 2.16699L4.58398 2.16699C4.89321 2.16708 5.1895 2.29018 5.4082 2.50879C5.627 2.72758 5.75 3.02457 5.75 3.33398L5.75 8.33398C5.75018 8.60987 5.97412 8.83381 6.25 8.83398C6.52603 8.83398 6.74982 8.60998 6.75 8.33398L6.75 3.33398C6.75 2.7595 6.52234 2.20806 6.11621 1.80176C5.70996 1.39551 5.1585 1.16708 4.58398 1.16699Z"
          fill="#121212"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path
          d="M1.06738 -0.498047L4.41895 -0.498047C4.9764 1.14519 6.09131 4.47047 6.09131 4.62572C6.09131 4.78097 6.13326 7.01214 6.15424 8.10831L6.15424 9.194"
          stroke={color}
          strokeWidth="6"
        />
      </g>
    </svg>
  );
}

export function CloseCrossSvg({ color }: { color: string }) {
  return (
    <svg
      className="close-svg"
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M2 8L8 2" stroke={color} strokeWidth="1.2" />
      <path d="M8 8L2 2" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

export function MenuCornerArrowSvg({ color }: { color: string }) {
  const maskId = useId();
  return (
    <svg
      className="item-corner-arrow"
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <mask
        id={maskId}
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="10"
        height="10"
      >
        <path
          d="M5.89645 3.81344C6.09171 3.61818 6.40822 3.61818 6.60348 3.81344L8.68649 5.89645C6.09175 6.09171 8.88175 6.40822 8.68649 6.60348L6.60348 8.68746C6.40826 8.88251 6.09167 8.88251 5.89645 8.68746C5.70124 8.49225 5.70135 8.17571 5.89645 7.98043L7.62594 6.24996L5.89645 4.52047C5.70118 4.32521 5.70118 4.0087 5.89645 3.81344Z"
          fill="#121212"
        />
        <path
          d="M1.16699 4.58398L1.16699 1.66699C1.16699 1.39085 1.39085 1.16699 1.66699 1.16699C1.94313 1.16699 2.16699 1.39085 2.16699 1.66699L2.16699 4.58398C2.16708 4.89321 2.29018 5.1895 2.50879 5.4082C2.72758 5.627 3.02457 5.75 3.33398 5.75L8.33398 5.75C8.60987 5.75018 8.83381 5.97412 8.83398 6.25C8.83398 6.52603 8.60998 6.74982 8.33398 6.75L3.33398 6.75C2.7595 6.75 2.20806 6.52234 1.80176 6.11621C1.39551 5.70996 1.16708 5.1585 1.16699 4.58398Z"
          fill="#121212"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path
          d="M-0.498047 1.06738V4.41895C1.14519 4.9764 4.47047 6.09131 4.62572 6.09131C4.78097 6.09131 7.01214 6.13326 8.10831 6.15424H9.194"
          stroke={color}
          strokeWidth="6"
        />
      </g>
    </svg>
  );
}

export function CartManifestView({
  theme,
  items,
  onUpdateQty,
}: {
  theme: NavVariantTheme;
  items: CartItemData[];
  onUpdateQty: (id: string, delta: number) => void;
}) {
  const totalQty = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  return (
    <CartContainer $theme={theme}>
      <div
        className="mb-2.5 flex justify-between pb-2 text-[10px] tracking-[0.06em]"
        style={{ borderBottom: `1px solid ${theme.border}` }}
      >
        <span>CART ({String(totalQty).padStart(2, '0')})</span>
        <span>USD ${subtotal}</span>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 p-2 text-[10px]"
            style={{ background: theme.itemHoverBg }}
          >
            <div className="min-w-0">
              <div className="truncate font-semibold">{item.title}</div>
              <div style={{ color: theme.mutedInk }}>
                {item.code} — ${item.price}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, -1)}
                className="h-5 w-5 cursor-pointer text-[11px]"
                style={{ border: `1px solid ${theme.border}`, background: theme.surface, color: theme.ink }}
              >
                -
              </button>
              <span className="min-w-[16px] text-center">{String(item.qty).padStart(2, '0')}</span>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, 1)}
                className="h-5 w-5 cursor-pointer text-[11px]"
                style={{ border: `1px solid ${theme.border}`, background: theme.surface, color: theme.ink }}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </CartContainer>
  );
}
