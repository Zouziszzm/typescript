'use client';

import React, { useId, useState } from 'react';
import { DEFAULT_STAGER_CONFIG, DEFAULT_STAGER_ROLL_ITEMS } from './parts/data';
import {
  ArrowIcon,
  DateLabel,
  FigureTile,
  HolderBox,
  ImagesStrip,
  MetaInfo,
  RowAnchor,
  RowHeader,
  RowIndex,
  RowTitle,
  ShowcaseLi,
  ShowcaseList,
  ShowcaseSection,
  ThumbImg,
  TrackGroup,
  TrackSvg,
  TrackWrap,
} from './parts/styles';
import type { StagerRollConfig, StagerRollProjProps } from './parts/types';

const SLASH_OFFSETS = Array.from({ length: 21 }, (_, i) => i * 72);

export default function StagerRollProj({
  items = DEFAULT_STAGER_ROLL_ITEMS,
  dateLabel = 'Project Date:',
  accentColor,
  defaultActiveId,
  activeId: controlledActiveId,
  onActiveIdChange,
  config: configOverrides,
  className,
}: StagerRollProjProps) {
  const [internalActiveId, setInternalActiveId] = useState<string | null>(defaultActiveId ?? null);
  const uid = useId().replace(/:/g, '');

  const activeId = controlledActiveId !== undefined ? controlledActiveId : internalActiveId;
  const setActiveId = (next: string | null | ((prev: string | null) => string | null)) => {
    const resolved = typeof next === 'function' ? next(activeId) : next;
    if (controlledActiveId === undefined) {
      setInternalActiveId(resolved);
    }
    onActiveIdChange?.(resolved);
  };

  const config: StagerRollConfig = {
    ...DEFAULT_STAGER_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_STAGER_CONFIG.theme,
      ...configOverrides?.theme,
      ...(accentColor ? { accent: accentColor } : {}),
    },
  };

  const handleRowClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      e.preventDefault();
      setActiveId((prev) => (prev === id ? null : id));
    }
  };

  return (
    <ShowcaseSection
      className={className}
      $surface={config.theme.surface}
      $ink={config.theme.ink}
      aria-label="Staggered rollover projects list"
    >
        <ShowcaseList>
          {items.map((item) => {
            const isActive = activeId === item.id;
            const patternId = `slashes-${uid}-${item.id}`;
            const clipId = `clip-${uid}-${item.id}`;

            return (
              <ShowcaseLi key={item.id}>
                <RowAnchor
                  href={item.href ?? `#${item.id}`}
                  onClick={(e) => handleRowClick(e, item.id)}
                  $active={isActive}
                  $accent={config.theme.accent}
                  $hoverInk={config.theme.hoverInk}
                  $rowPadY={config.rowPadY}
                  $hoverPadY={config.hoverPadY}
                >
                  <RowHeader>
                    <RowIndex>{item.index}</RowIndex>
                    <RowTitle>{item.title}</RowTitle>
                    <ArrowIcon
                      viewBox="0 0 10 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.25 3.75L5 6.5L7.75 3.75"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </ArrowIcon>
                  </RowHeader>

                  <HolderBox>
                    <ImagesStrip $thumbGap={config.thumbGap} aria-hidden={!isActive}>
                      {item.images.slice(0, 5).map((img, imgIdx) => (
                        <FigureTile
                          key={imgIdx}
                          $index={imgIdx}
                          $staggerMs={config.staggerMs}
                          $revealDuration={config.revealDuration}
                          $thumbWidth={config.thumbWidth}
                        >
                          <ThumbImg
                            src={img.src}
                            alt={img.alt}
                            width={192}
                            height={130}
                            loading="lazy"
                          />
                        </FigureTile>
                      ))}
                    </ImagesStrip>

                    <MetaInfo>
                      <DateLabel>{dateLabel}</DateLabel>
                      <div>{item.date}</div>
                    </MetaInfo>
                  </HolderBox>

                  <TrackWrap $accent={config.theme.accent} aria-hidden="true">
                    <TrackSvg
                      viewBox="0 0 1440 71"
                      preserveAspectRatio="none"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <clipPath id={clipId}>
                          <rect width="1440" height="71" fill="white" />
                        </clipPath>
                        <g id={patternId} clipPath={`url(#${clipId})`}>
                          <rect width="1440" height="71" fill={config.theme.accent} />
                          {SLASH_OFFSETS.map((x) => (
                            <path
                              key={x}
                              opacity={config.stripeOpacity}
                              d={`M${x} 0H${x + 36}L${x} 71H${x - 36}L${x} 0Z`}
                              fill="white"
                            />
                          ))}
                        </g>
                      </defs>
                      <TrackGroup $direction={config.direction} $duration={config.trackDuration}>
                        <use href={`#${patternId}`} />
                        <use href={`#${patternId}`} x="1440" />
                      </TrackGroup>
                    </TrackSvg>
                  </TrackWrap>
                </RowAnchor>
              </ShowcaseLi>
            );
          })}
      </ShowcaseList>
    </ShowcaseSection>
  );
}
