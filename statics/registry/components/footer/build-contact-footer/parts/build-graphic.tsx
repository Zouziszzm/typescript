import React from 'react';

export const BUILD_VIEWBOX = {
  width: 1360,
  height: 470,
} as const;

/**
 * Exact percentage box for the "I" stem inside the BUILD SVG coordinate space.
 * The interactive CTA element sits in this exact slot at scroll progress 0.
 */
export const I_STEM_SLOT = {
  leftPct: (648 / BUILD_VIEWBOX.width) * 100,
  topPct: (148 / BUILD_VIEWBOX.height) * 100,
  widthPct: (58 / BUILD_VIEWBOX.width) * 100,
  heightPct: (304 / BUILD_VIEWBOX.height) * 100,
} as const;

interface BuildGraphicProps {
  foregroundColor?: string;
  backgroundColor?: string;
  className?: string;
}

const ECHO_STEPS = [5, 4, 3, 2, 1] as const;

export function BuildGraphic({
  foregroundColor = '#434343',
  className,
}: BuildGraphicProps) {
  return (
    <svg
      viewBox={`0 0 ${BUILD_VIEWBOX.width} ${BUILD_VIEWBOX.height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* 1. B — 5 thin receding L-bracket echo slices + front letter */}
      <g>
        {ECHO_STEPS.map((i) => {
          const lx = 162 - i * 29.5;
          const ty = 148 - i * 26.8;
          const by = 452 - i * 6.5;
          const vw = 19.5 - i * 2.3;
          const th = 11.2 - i * 1.6;
          const rx = 310 - i * 23;
          return (
            <path
              key={`b-echo-${i}`}
              data-echo-step={i}
              data-collapse-x={i * 29.5}
              data-collapse-y={i * 26.8}
              d={`M ${lx} ${ty} H ${rx - 28} C ${rx - 6} ${ty} ${rx + 6} ${ty + th * 0.4} ${rx + 12} ${ty + th} H ${lx + vw} V ${by} H ${lx} Z`}
              fill={foregroundColor}
            />
          );
        })}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M 162 148 H 286 C 336 148 362 174 362 218 C 362 252 344 276 318 287 C 352 298 374 326 374 368 C 374 420 338 452 278 452 H 162 Z M 214 190 V 268 H 276 C 300 268 312 253 312 229 C 312 205 300 190 276 190 Z M 214 310 V 410 H 282 C 310 410 324 391 324 360 C 324 329 310 310 282 310 Z"
          fill={foregroundColor}
        />
      </g>

      {/* 2. U — 5 thin receding top bars above left & right arms + front letter */}
      <g>
        {ECHO_STEPS.map((i) => {
          const ty = 148 - i * 26.8;
          const th = 11.2 - i * 1.6;
          const leftDx = -i * 15.5;
          const rightDx = i * 2.2;
          return (
            <g key={`u-echo-${i}`}>
              <rect
                data-echo-step={i}
                data-collapse-x={-leftDx}
                data-collapse-y={i * 26.8}
                x={406 + leftDx}
                y={ty}
                width={52}
                height={th}
                fill={foregroundColor}
              />
              <rect
                data-echo-step={i}
                data-collapse-x={-rightDx}
                data-collapse-y={i * 26.8}
                x={546 + rightDx}
                y={ty}
                width={52}
                height={th}
                fill={foregroundColor}
              />
            </g>
          );
        })}
        <path
          d="M 406 148 H 458 V 342 C 458 386 476 410 502 410 C 528 410 546 386 546 342 V 148 H 598 V 346 C 598 418 558 458 502 458 C 446 458 406 418 406 346 Z"
          fill={foregroundColor}
        />
      </g>

      {/* 3. I — 5 thin receding top bars above the stem (stem itself is the interactive CTA) */}
      <g>
        {ECHO_STEPS.map((i) => {
          const ty = 148 - i * 26.8;
          const th = 11.2 - i * 1.6;
          return (
            <rect
              key={`i-echo-${i}`}
              data-echo-step={i}
              data-collapse-x={0}
              data-collapse-y={i * 26.8}
              x={648}
              y={ty}
              width={58}
              height={th}
              fill={foregroundColor}
            />
          );
        })}
      </g>

      {/* 4. L — 5 thin receding top bars above stem + front letter */}
      <g>
        {ECHO_STEPS.map((i) => {
          const ty = 148 - i * 26.8;
          const th = 11.2 - i * 1.6;
          const dx = i * 7.5;
          return (
            <rect
              key={`l-echo-${i}`}
              data-echo-step={i}
              data-collapse-x={-dx}
              data-collapse-y={i * 26.8}
              x={748 + dx}
              y={ty}
              width={54}
              height={th}
              fill={foregroundColor}
            />
          );
        })}
        <path
          d="M 748 148 H 802 V 404 H 904 V 452 H 748 Z"
          fill={foregroundColor}
        />
      </g>

      {/* 5. D — 5 thin receding top bars + 5 thin right crescents + front letter */}
      <g>
        {ECHO_STEPS.map((i) => {
          const ty = 148 - i * 26.8;
          const th = 11.2 - i * 1.6;
          const bx = 942 + i * 16.5;
          const bw = 150;

          // Right curved crescent parameters — uniform offset (i*29.5, -i*18) so slices never cross
          const dx = i * 29.5;
          const dy = -i * 18;
          const outerX = 1168 + dx;
          const cw = 14 - i * 1.8;
          const cTopY = 184 + dy;
          const cBotY = 416 + dy;
          const cMidY = 300 + dy;
          const cLeftX = outerX - 34;

          return (
            <g key={`d-echo-${i}`}>
              {/* Top horizontal tapered bar */}
              <path
                data-echo-step={i}
                data-collapse-x={-i * 16.5}
                data-collapse-y={i * 26.8}
                d={`M ${bx} ${ty} H ${bx + bw - 34} C ${bx + bw - 10} ${ty} ${bx + bw + 4} ${ty + th * 0.4} ${bx + bw + 12} ${ty + th} H ${bx} Z`}
                fill={foregroundColor}
              />
              {/* Right curved crescent */}
              <path
                data-echo-step={i}
                data-collapse-x={-dx}
                data-collapse-y={-dy}
                d={`M ${cLeftX} ${cTopY} C ${outerX - 6} ${cTopY + 38} ${outerX} ${cMidY - 28} ${outerX} ${cMidY} C ${outerX} ${cMidY + 28} ${outerX - 6} ${cBotY - 38} ${cLeftX} ${cBotY} C ${outerX - cw - 8} ${cBotY - 38} ${outerX - cw} ${cMidY + 24} ${outerX - cw} ${cMidY} C ${outerX - cw} ${cMidY - 24} ${outerX - cw - 8} ${cTopY + 38} ${cLeftX} ${cTopY} Z`}
                fill={foregroundColor}
              />
            </g>
          );
        })}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M 942 148 H 1044 C 1122 148 1168 206 1168 300 C 1168 394 1122 452 1044 452 H 942 Z M 996 194 V 406 H 1042 C 1088 406 1112 368 1112 300 C 1112 232 1088 194 1042 194 Z"
          fill={foregroundColor}
        />
      </g>
    </svg>
  );
}
