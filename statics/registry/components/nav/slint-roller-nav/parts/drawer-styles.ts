import styled, { css } from 'styled-components';
import { createSlantedStripeDataUri } from './data';
import type { NavVariantTheme } from './types';

export const HolderOuter = styled.div<{ $theme: NavVariantTheme }>`
  position: absolute;
  top: 100%;
  left: -1px;
  width: calc(100% + 2px);
  height: 0;
  margin-top: 1px;
  overflow: hidden;
  background: transparent;
  z-index: 90;
`;

export const HolderInner = styled.div<{ $theme: NavVariantTheme }>`
  position: relative;
  height: 0;
  border-left: 1px solid ${({ $theme }) => $theme.border};
  border-right: 1px solid ${({ $theme }) => $theme.border};
  background: ${({ $theme }) => $theme.surface};
  overflow: hidden;
`;

export const MenuNav = styled.nav`
  width: 100%;
  padding-top: 1px;
`;

export const MenuUl = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const MenuItemAnchor = styled.a<{
  $theme: NavVariantTheme;
  $paddingY: number;
  $indentHover: number;
  $isActive?: boolean;
}>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ $paddingY }) => $paddingY}px 10px;
  color: ${({ $theme }) => $theme.ink};
  text-decoration: none;
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: -0.024rem;
  line-height: 1.2;
  transition:
    padding-left 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955),
    background-color 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955),
    color 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  svg.item-corner-arrow {
    position: absolute;
    top: 50%;
    left: 10px;
    width: 10px;
    height: 10px;
    transform: translateY(-50%);
  }

  svg.item-corner-arrow g path {
    stroke-dasharray: 14;
    stroke-dashoffset: 14;
    transition: stroke-dashoffset 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);
  }

  ${({ $isActive, $theme, $indentHover }) =>
    $isActive &&
    css`
      background: ${$theme.itemHoverBg};
      color: ${$theme.itemHoverInk};
      padding-left: ${$indentHover}px;

      svg.item-corner-arrow g path {
        stroke-dashoffset: 0;
      }
    `}

  &:hover {
    background: ${({ $theme }) => $theme.itemHoverBg};
    color: ${({ $theme }) => $theme.itemHoverInk};
    padding-left: ${({ $indentHover }) => $indentHover}px;

    svg.item-corner-arrow g path {
      stroke-dashoffset: 0;
    }
  }
`;

export const RollerTrackContainer = styled.div<{
  $theme: NavVariantTheme;
  $trackHeight: number;
}>`
  position: relative;
  width: 100%;
  height: ${({ $trackHeight }) => $trackHeight}px;
  border: 1px solid ${({ $theme }) => $theme.border};
  background-color: ${({ $theme }) => $theme.stripePrimary};
  overflow: hidden;
  z-index: 2;
`;

export const RollerTrackStrip = styled.div<{
  $theme: NavVariantTheme;
  $pitch: number;
}>`
  position: absolute;
  top: 0;
  left: -360px;
  width: calc(100% + 720px);
  height: 100%;
  background-color: ${({ $theme }) => $theme.stripePrimary};
  background-image: ${({ $theme, $pitch }) =>
    createSlantedStripeDataUri($theme.stripeSecondary, $pitch)};
  background-repeat: repeat-x;
  background-size: ${({ $pitch }) => `${$pitch}px ${$pitch}px`};
  will-change: transform;
`;

export const CartContainer = styled.div<{ $theme: NavVariantTheme }>`
  padding: 14px 12px;
  font-family: var(--font-mono), ui-monospace, monospace;
  color: ${({ $theme }) => $theme.ink};
`;
