// Lesson i11, Bad variant: the same tooltip measures in a plain useEffect
// (docs/architecture/lessons-m14-spec.md section i11). The effect runs after
// the browser has painted, so one frame shows the tooltip in the wrong place;
// the browser-only frame probe counts it, and the slowed loop makes it a
// visible flicker.
import { useEffect, useRef, useState } from '@lab/react';
import type { RefObject } from 'react';

const DESIGN_TOOLTIP_HEIGHT = 44;
const TOOLTIP_GAP = 6;
const LOOP_MS = 1500;

type Placement = 'above' | 'below';

type BubbleProps = {
  messageRef: RefObject<HTMLLIElement | null>;
};

function TooltipBubble({ messageRef }: BubbleProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  // bad on purpose: the first guess (above) is painted before the effect runs.
  const [placement, setPlacement] = useState<Placement>('above');

  // This is the only change from the Good variant: a passive effect instead of
  // a layout effect, so the browser paints the guess first.
  useEffect(() => {
    const tooltip = tooltipRef.current;
    const message = messageRef.current;
    if (!tooltip || !message) {
      return;
    }
    const height = tooltip.offsetHeight || DESIGN_TOOLTIP_HEIGHT;
    const roomAbove = message.offsetTop - height - TOOLTIP_GAP;
    const next: Placement = roomAbove >= 0 ? 'above' : 'below';
    setPlacement((current) => (current === next ? current : next));
  }, [messageRef]);

  return (
    <div
      ref={tooltipRef}
      className="tooltip-bubble"
      data-role="tooltip"
      data-placement={placement}
      style={
        placement === 'above'
          ? { position: 'absolute', left: '12px', bottom: '100%' }
          : { position: 'absolute', left: '12px', top: '100%' }
      }
    >
      Sent at 09:41
    </div>
  );
}

// The browser-only probe, unchanged from the Good variant: it counts the frames
// in which the tooltip is painted outside the top of the chat window. jsdom has
// no layout, so the counter stays at 0 there and tests do not read it.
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

export function MeasureInEffect() {
  const [open, setOpen] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setOpen((value) => !value), LOOP_MS);
    return () => window.clearInterval(id);
  }, []);

  const wrongFrames = useWrongPlaceFrames(panelRef);

  return (
    <div>
      <h3>The tooltip measures after the browser paints</h3>
      <p>
        The message sits near the top of the chat window, so the tooltip
        belongs below it. This version measures in useEffect, which runs after
        the paint: the browser shows the tooltip in its first guess above the
        message for one frame, then it jumps down.
      </p>
      <div
        ref={panelRef}
        className="chat-window"
        style={{
          position: 'relative',
          height: '150px',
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
            ref={messageRef}
            style={{ listStyle: 'none', marginLeft: '-1.25rem', position: 'relative', paddingTop: '4px' }}
          >
            <span>Mira: yes, at noon.</span>
            {open && <TooltipBubble messageRef={messageRef} />}
          </li>
        </ol>
      </div>
      <p>Frames shown in the wrong place: {wrongFrames}</p>
      <p>The tooltip opens and closes every 1.5 s on its own, so the flicker repeats.</p>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Show or hide the tooltip now
      </button>
    </div>
  );
}
