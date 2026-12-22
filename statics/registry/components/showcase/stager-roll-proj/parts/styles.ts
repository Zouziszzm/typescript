import styled, { css, keyframes } from 'styled-components';

const moveTrackRtl = keyframes`
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-1440px);
  }
`;

const moveTrackLtr = keyframes`
  0% {
    transform: translateX(-1440px);
  }
  100% {
    transform: translateX(0);
  }
`;

export const ShowcaseSection = styled.section<{
  $surface: string;
  $ink: string;
}>`
  width: 100%;
  background: ${({ $surface }) => $surface};
  color: ${({ $ink }) => $ink};
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
`;

export const ShowcaseList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
`;

export const ShowcaseLi = styled.li`
  position: relative;
  border-top: 1px solid rgba(20, 20, 20, 0.12);

  &:last-child {
    border-bottom: 1px solid rgba(20, 20, 20, 0.12);
  }
`;

export const FigureTile = styled.figure<{
  $index: number;
  $staggerMs: number;
  $revealDuration: number;
  $thumbWidth: number;
}>`
  margin: 0;
  min-width: 112px;
  max-width: 112px;
  aspect-ratio: 192 / 130;
  background: #1a1a1a;
  overflow: hidden;
  clip-path: inset(0 0 100% 0);
  transition-property: clip-path;
  transition-duration: ${({ $revealDuration }) => $revealDuration}s;
  transition-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transition-delay: ${({ $index, $staggerMs }) => ($index + 1) * $staggerMs}ms;

  @media (min-width: 640px) {
    min-width: ${({ $thumbWidth }) => $thumbWidth}px;
    max-width: ${({ $thumbWidth }) => $thumbWidth}px;
  }
`;

export const ImagesStrip = styled.div<{ $thumbGap: number }>`
  display: flex;
  gap: 6px;
  z-index: 2;

  @media (max-width: 639.98px) {
    width: calc(100% + 32px);
    margin: 14px -16px 4px;
    padding: 0 16px;
    overflow-x: auto;
    overflow-y: hidden;
    -ms-overflow-style: none;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  @media (min-width: 640px) {
    gap: ${({ $thumbGap }) => $thumbGap}px;
    position: absolute;
    top: 50%;
    right: 6px;
    transform: translateY(-50%);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);
  }
`;

export const MetaInfo = styled.div`
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.35;
  transition: opacity 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  @media (max-width: 639.98px) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 8px;
  }
`;

export const TrackWrap = styled.div<{ $accent: string }>`
  position: absolute;
  inset: 0;
  z-index: 0;
  opacity: 0;
  pointer-events: none;
  background: ${({ $accent }) => $accent};
  transition: opacity 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  @media (max-width: 639.98px) {
    display: none;
  }
`;

export const TrackGroup = styled.g<{
  $direction: 'rtl' | 'ltr';
  $duration: number;
}>`
  animation-name: ${({ $direction }) => ($direction === 'ltr' ? moveTrackLtr : moveTrackRtl)};
  animation-duration: ${({ $duration }) => $duration}s;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-play-state: paused;
`;

export const ArrowIcon = styled.svg`
  width: 12px;
  height: 12px;
  margin-left: auto;
  flex-shrink: 0;
  transition: transform 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  @media (min-width: 640px) {
    display: none;
  }
`;

export const HolderBox = styled.div`
  position: relative;
  z-index: 1;
  width: 100%;

  @media (max-width: 639.98px) {
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.35s cubic-bezier(0.455, 0.03, 0.515, 0.955);
  }

  @media (min-width: 640px) {
    width: 190px;
    flex-shrink: 0;
    margin-left: 16px;
  }
`;

export const RowAnchor = styled.a<{
  $active: boolean;
  $accent: string;
  $hoverInk: string;
  $rowPadY: number;
  $hoverPadY: number;
}>`
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 14px 16px;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  transition:
    padding 0.4s cubic-bezier(0.455, 0.03, 0.515, 0.955),
    color 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955),
    background-color 0.25s cubic-bezier(0.455, 0.03, 0.515, 0.955);

  @media (min-width: 640px) {
    flex-wrap: nowrap;
    align-items: center;
    padding: ${({ $rowPadY }) => $rowPadY}px 20px;

    &:hover {
      padding: ${({ $hoverPadY }) => $hoverPadY}px 24px;
      color: ${({ $hoverInk }) => $hoverInk};

      ${MetaInfo} {
        opacity: 0;
      }

      ${ImagesStrip},
      ${TrackWrap} {
        opacity: 1;
      }

      ${FigureTile} {
        clip-path: inset(0 0 0 0);
      }

      ${TrackGroup} {
        animation-play-state: running;
      }
    }
  }

  ${({ $active, $accent, $hoverInk, $hoverPadY }) =>
    $active &&
    css`
      color: ${$hoverInk};

      @media (max-width: 639.98px) {
        background: ${$accent};

        ${HolderBox} {
          max-height: 220px;
        }
      }

      @media (min-width: 640px) {
        padding: ${$hoverPadY}px 24px;

        ${MetaInfo} {
          opacity: 0;
        }

        ${ImagesStrip},
        ${TrackWrap} {
          opacity: 1;
        }

        ${TrackGroup} {
          animation-play-state: running;
        }
      }

      ${ArrowIcon} {
        transform: scaleY(-1);
      }

      ${FigureTile} {
        clip-path: inset(0 0 0 0);
      }
    `}
`;

export const RowHeader = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
  z-index: 1;

  @media (min-width: 640px) {
    display: contents;
  }
`;

export const RowIndex = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.02em;
  width: 36px;
  flex-shrink: 0;

  @media (min-width: 640px) {
    width: 120px;
    font-size: 12px;
  }
`;

export const RowTitle = styled.h3`
  margin: 0;
  margin-right: auto;
  font-size: clamp(18px, 16px + 0.75vw, 27px);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  position: relative;
  z-index: 1;
`;

export const DateLabel = styled.div`
  opacity: 0.72;
`;

export const ThumbImg = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const TrackSvg = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
`;

