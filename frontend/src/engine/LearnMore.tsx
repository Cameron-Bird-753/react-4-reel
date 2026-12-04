// "Want to know more?" prompt: docs/architecture/engine-spec.md section 10.
// The prompt is a read-only block with a Copy prompt button. If the clipboard
// is unavailable or fails, select the text and say "Press Ctrl+C" in words, so
// the fallback does not depend on colour or a native alert.

import { useRef, useState } from 'react';
import './engine.css';

export type LearnMoreProps = {
  prompt: string;
};

export function LearnMore({ prompt }: LearnMoreProps) {
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const [fallback, setFallback] = useState(false);

  async function copyPrompt() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard is not available');
      }
      await navigator.clipboard.writeText(prompt);
      setFallback(false);
    } catch {
      promptRef.current?.select();
      setFallback(true);
    }
  }

  return (
    <div className="learn-more">
      <textarea
        ref={promptRef}
        className="learn-more-prompt"
        aria-label="Prompt text"
        readOnly
        rows={8}
        value={prompt}
      />
      <button type="button" onClick={() => void copyPrompt()}>
        Copy prompt
      </button>
      {fallback && (
        <p className="copy-fallback" role="status">
          Press Ctrl+C
        </p>
      )}
    </div>
  );
}
