import styled, { css } from 'styled-components';
import type { NavDockAlign, NavVariantTheme } from './types';

export const FixedPageNavbar = styled.div<{ $align: NavDockAlign }>`
  position: fixed;
  top: 20px;
  left: 0;
  right: 0;
  z-index: 500;
  pointer-events: none;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  justify-content: ${({ $align }) =>
    $align === 'center'
      ? 'center'
      : $align === 'right'
        ? 'flex-end'
        : 'flex-start'};

  @media (min-width: 640px) {
    padding: 0 40px;
  }

  @media (min-width: 1024px) {
    padding: 0 48px;
  }
`;

export const HeaderBox = styled.header<{
  $theme: NavVariantTheme;
  $width: number;
  $height: number;
}>`
  pointer-events: auto;
  position: relative;
  display: flex;
  width: 100%;
  max-width: ${({ $width }) => $width}px;
  height: ${({ $height }) => $height}px;
  border: 1px solid ${({ $theme }) => $theme.border};
  background: ${({ $theme }) => $theme.surface};
  color: ${({ $theme }) => $theme.ink};
  z-index: 500;
  font-family: var(--font-mono), 'PPSupplyMono-Medium', ui-monospace, SFMono-Regular, Menlo, monospace;
  user-select: none;
`;

export const LogoCell = styled.a<{
  $theme: NavVariantTheme;
  $logoWidth: number;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  max-width: ${({ $logoWidth }) => $logoWidth}px;
  border-right: 1px solid ${({ $theme }) => $theme.border};
  color: ${({ $theme }) => $theme.ink};
  text-decoration: none;
  padding: 0 12px;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.78;
  }

  svg {
    width: 100%;
    max-width: 80px;
    height: auto;
    fill: currentColor;
  }
`;

export const ActionsCol = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
`;

export const ActionItemButton = styled.button<{
  $theme: NavVariantTheme;
  $isBurger?: boolean;
  $isActive?: boolean;
}>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  height: 50%;
  padding: 0 10px;
  border: none;
  border-bottom: ${({ $isBurger, $theme }) =>
    $isBurger ? `1px solid ${$theme.border}` : 'none'};
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  cursor: pointer;
  overflow: hidden;
  transition:
    background-color 0.45s cubic-bezier(0.455, 0.03, 0.515, 0.955),
    color 0.45s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  ${({ $isBurger, $isActive, $theme }) => {
    if ($isBurger) {
      return $isActive
        ? css`
            background-color: ${$theme.burgerActiveBg};
            color: ${$theme.burgerActiveInk};
          `
        : css`
            background-color: ${$theme.burgerBg};
            color: ${$theme.burgerInk};
          `;
    }
    return $isActive
      ? css`
          background-color: ${$theme.burgerActiveBg};
          color: ${$theme.burgerActiveInk};
        `
      : css`
          background-color: ${$theme.surface};
          color: ${$theme.ink};
        `;
  }}

  &:hover .hover-text__current {
    transform: translateY(-100%);
  }

  &:hover .hover-text__next {
    transform: translateY(0%);
  }
`;

export const HoverTextViewport = styled.span`
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  line-height: 1.2;
`;

export const HoverTextInner = styled.span`
  position: relative;
  display: block;
  width: 100%;
`;

export const HoverTextRow = styled.span<{ $isNext?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  transition: transform 0.4s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  ${({ $isNext }) =>
    $isNext
      ? css`
          position: absolute;
          top: 0;
          left: 0;
          transform: translateY(100%);
        `
      : css`
          transform: translateY(0%);
        `}
`;

export const BurgerIconWrap = styled.span<{ $isOpen: boolean }>`
  position: relative;
  display: flex;
  width: 10px;
  height: 10px;
  margin-left: auto;

  svg.arrow-svg {
    width: 100%;
    height: 100%;
  }

  svg.arrow-svg g path {
    stroke-dasharray: 14;
    stroke-dashoffset: ${({ $isOpen }) => ($isOpen ? -14 : 0)};
    transition: stroke-dashoffset 0.55s cubic-bezier(0.455, 0.03, 0.515, 0.955);
    transition-delay: ${({ $isOpen }) => ($isOpen ? '0s' : '0.12s')};
  }

  svg.close-svg {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100%;
    height: 100%;
    transform: translate(-50%, -50%);
  }

  svg.close-svg path {
    stroke-dasharray: 9;
    stroke-dashoffset: ${({ $isOpen }) => ($isOpen ? 0 : 9)};
    transition: stroke-dashoffset 0.55s cubic-bezier(0.455, 0.03, 0.515, 0.955);
    transition-delay: ${({ $isOpen }) => ($isOpen ? '0.25s' : '0s')};
  }
`;

export const CartMetaText = styled.span<{ $mutedColor: string }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  color: ${({ $mutedColor }) => $mutedColor};
  font-size: 11px;
  letter-spacing: -0.02em;
`;
