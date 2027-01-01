// The drawing kit for scenes: a few SVG shapes with classes from visuals.css.
// Position changes go through `transform`, so CSS can animate them. Colours
// come from the classes only, and a tone always adds a word or a mark too.
import type { ReactNode } from 'react';

export const WIDTH = 480;
export const HEIGHT = 300;

export type Tone = 'plain' | 'active' | 'ok' | 'bad' | 'warn' | 'dim';

export function Canvas({ children }: { children: ReactNode }) {
  return (
    <svg className="v-canvas" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

type Placed = { x: number; y: number; hidden?: boolean };

// A group that slides and fades between steps.
export function Move({ x, y, hidden = false, children }: Placed & { children: ReactNode }) {
  return (
    <g
      className={hidden ? 'v-move is-hidden' : 'v-move'}
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      {children}
    </g>
  );
}

export type BoxProps = Placed & {
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  tone?: Tone;
  // Dashed outline: a description, a plan, something not real yet.
  ghost?: boolean;
};

// `x`/`y` is the top-left corner.
export function Box({ x, y, w = 96, h = 40, label, sub, tone = 'plain', ghost, hidden }: BoxProps) {
  return (
    <Move x={x} y={y} hidden={hidden}>
      <rect className={`v-box v-${tone}${ghost ? ' v-ghost' : ''}`} width={w} height={h} rx={7} />
      <text className="v-text" x={w / 2} y={sub ? h / 2 - 3 : h / 2 + 5} textAnchor="middle">
        {label}
      </text>
      {sub && (
        <text className="v-text v-small" x={w / 2} y={h / 2 + 14} textAnchor="middle">
          {sub}
        </text>
      )}
    </Move>
  );
}

export function Words({
  x,
  y,
  children,
  tone = 'plain',
  anchor = 'start',
  hidden,
  small,
}: Placed & {
  children: string;
  tone?: Tone;
  anchor?: 'start' | 'middle' | 'end';
  small?: boolean;
}) {
  return (
    <Move x={x} y={y} hidden={hidden}>
      <text className={`v-text v-word-${tone}${small ? ' v-small' : ''}`} textAnchor={anchor}>
        {children}
      </text>
    </Move>
  );
}

export function Line({
  from,
  to,
  tone = 'dim',
  arrow,
  hidden,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  tone?: Tone;
  arrow?: boolean;
  hidden?: boolean;
}) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wing = (turn: number) =>
    `${to[0] - 9 * Math.cos(angle + turn)},${to[1] - 9 * Math.sin(angle + turn)}`;
  return (
    <g className={hidden ? 'v-fade is-hidden' : 'v-fade'}>
      <line className={`v-line v-stroke-${tone}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
      {arrow && (
        <polygon className={`v-fill-${tone}`} points={`${to[0]},${to[1]} ${wing(0.45)} ${wing(-0.45)}`} />
      )}
    </g>
  );
}

// A horizontal bar whose length changes by scaling, so it can be animated.
export function Bar({
  x,
  y,
  w,
  h = 18,
  tone = 'active',
  hidden,
}: Placed & { w: number; h?: number; tone?: Tone }) {
  return (
    <Move x={x} y={y} hidden={hidden}>
      <rect
        className={`v-bar v-fill-${tone}`}
        width={100}
        height={h}
        style={{ transform: `scaleX(${w / 100})` }}
      />
    </Move>
  );
}

export function Dot({ x, y, r = 8, tone = 'active', hidden }: Placed & { r?: number; tone?: Tone }) {
  return (
    <Move x={x} y={y} hidden={hidden}>
      <circle className={`v-fill-${tone}`} r={r} />
    </Move>
  );
}
