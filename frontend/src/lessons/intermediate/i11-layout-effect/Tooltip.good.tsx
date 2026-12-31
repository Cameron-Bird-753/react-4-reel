// Lesson i11, Good variant: the tooltip measures its own height in
// useLayoutEffect and chooses above or below the message before the browser
// paints (docs/architecture/lessons-m14-spec.md section i11). A slow loop
// opens and closes the tooltip, so the correction happens again and again
// while the browser-only frame probe counts frames shown in the wrong place.
import { useEffect, useLayoutEffect, useRef, useState } from '@lab/react';
import type { RefObject } from 'react';

// The tooltip's fixed height, taller than the room above the message, so it has
// to go below. A measured height of 0 only happens where there is no layout at
// all (the test environment); this value keeps the demo deterministic there.
const DESIGN_TOOLTIP_HEIGHT = 80;
const TOOLTIP_HEIGHT = `${DESIGN_TOOLTIP_HEIGHT}px`;
const TOOLTIP_GAP = 6;
const LOOP_MS = 1500;

type Placement = 'above' | 'below';

function TooltipBubble() {
  const tooltipRef = useRef<HTMLDivElement>(null);
  // The first guess is above the message. The layout effect measures and
  // corrects it before the browser paints, so the guess never reaches a frame.
  const [placement, setPlacement] = useState<Placement>('above');

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    // The message row is the tooltip's parent. A ref on that row would still be
    // null here on the first mount: React runs a child's layout effects before
    // it attaches the parent's ref.
    const message = tooltip?.parentElement;
    if (!tooltip || !message) {
      return;
    }
    const height = tooltip.offsetHeight || DESIGN_TOOLTIP_HEIGHT;
    const roomAbove = message.offsetTop - height - TOOLTIP_GAP;
    const next: Placement = roomAbove >= 0 ? 'above' : 'below';
    setPlacement((current) => (current === next ? current : next));
  }, []);

  return (
    <div
      ref={tooltipRef}
      className="tooltip-bubble"
      data-role="tooltip"
      data-placement={placement}
      style={
        placement === 'above'
          ? { position: 'absolute', left: '12px', height: TOOLTIP_HEIGHT, bottom: '100%' }
          : { position: 'absolute', left: '12px', height: TOOLTIP_HEIGHT, top: '100%' }
      }
    >
      Sent at 09:41
    </div>
  );
}

// A browser-only probe: on every animation frame before a paint it checks
// whether the tooltip has a real box above the top of the chat window, which is
// the wrong place the layout effect exists to avoid. jsdom has no layout
// (every box is 0), so the counter stays at 0 there and tests do not read it.
function useWrongPlaceFrames(panelRef: RefObject<HTMLDivElement | null>): number {
  const [wrongFrames, setWrongFrames] = useState(0);

  useEffect(() => {
    if (typeof requestAnimationFrame !== 'function') {
      return;
    }
    let frame = 0;
    let cancelled = false;
    const probe = () => {
      if (cancelled) {
        return;
      }
      const panel = panelRef.current;
      const tooltip = panel?.querySelector<HTMLElement>('[data-role="tooltip"]');
      if (panel && tooltip) {
        const panelBox = panel.getBoundingClientRect();
        const tooltipBox = tooltip.getBoundingClientRect();
        if (tooltipBox.height > 0 && tooltipBox.top < panelBox.top) {
          setWrongFrames((count) => count + 1);
        }
      }
      frame = requestAnimationFrame(probe);
    };
    frame = requestAnimationFrame(probe);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [panelRef]);

  return wrongFrames;
}

export function Tooltip() {
  const [open, setOpen] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);

  // The slowed loop: the tooltip appears and disappears again, so the
  // measurement and the correction repeat and a wrong frame would be easy to
  // see.
  useEffect(() => {
    const id = window.setInterval(() => setOpen((value) => !value), LOOP_MS);
    return () => window.clearInterval(id);
  }, []);

  const wrongFrames = useWrongPlaceFrames(panelRef);

  return (
    <div>
      <h3>The tooltip measures before the browser paints</h3>
      <p>
        The message sits near the top of the chat window, so the tooltip
        belongs below it. The tooltip measures its height in useLayoutEffect,
        corrects its own placement, and only then does the browser paint: no
        frame shows it above the message.
      </p>
      <div
        ref={panelRef}
        className="chat-window"
        style={{
          position: 'relative',
          height: '200px',
          overflow: 'hidden',
          border: '1px solid #888',
          padding: '8px',
        }}
      >
        <h4 style={{ margin: '0 0 6px' }}>Room: the north wall</h4>
        <ol style={{ margin: 0, paddingLeft: '1.25rem' }}>
          <li>
            <span>Rin: are we still on for the review?</span>
          </li>
          <li
            style={{ listStyle: 'none', marginLeft: '-1.25rem', position: 'relative', paddingTop: '4px' }}
          >
            <span>Mira: yes, at noon.</span>
            {open && <TooltipBubble />}
          </li>
        </ol>
      </div>
      <p>Frames shown in the wrong place: {wrongFrames}</p>
      <p>The tooltip is placed below the message before the paint.</p>
      <p>The tooltip opens and closes every 1.5 s on its own, so the correction repeats.</p>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Show or hide the tooltip now
      </button>
    </div>
  );
}
