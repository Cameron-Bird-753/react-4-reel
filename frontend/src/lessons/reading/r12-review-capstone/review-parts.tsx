// Shared viewer parts for lesson r12 (docs/architecture/lessons-m11-spec.md
// section r12): the file list and the read-only file viewer that both variants
// use. The files are fixture text, never imported as code. The viewer marks a
// line when one of the revealed snippets occurs in it, so the reviewer can see
// exactly where a finding lives. Dumb components only: no hooks, no state.

import type { FixtureFile } from './fixtures';

export type FileListProps = {
  files: readonly FixtureFile[];
  openedPath: string;
  onOpen: (path: string) => void;
};

export function FileList({ files, openedPath, onOpen }: FileListProps) {
  return (
    <nav aria-label="Code base files">
      <h3>Files</h3>
      <ul>
        {files.map((file) => (
          <li key={file.path}>
            <button
              type="button"
              aria-current={file.path === openedPath ? 'page' : undefined}
              onClick={() => onOpen(file.path)}
            >
              {file.path}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export type FileViewerProps = {
  file: FixtureFile;
  // Lines containing one of these snippets are marked.
  markedSnippets?: readonly string[];
};

export function FileViewer({ file, markedSnippets = [] }: FileViewerProps) {
  const lines = file.content.split('\n');

  return (
    <section aria-label="File viewer">
      <h3>Opened file</h3>
      <p>
        <code>{file.path}</code>
      </p>
      <pre>
        {lines.map((line, index) => {
          const marked = markedSnippets.some(
            (snippet) => snippet.trim() !== '' && line.includes(snippet),
          );
          return (
            <span key={`${index}`} data-line={index + 1}>
              {marked ? <mark>{line === '' ? ' ' : line}</mark> : line}
              {index < lines.length - 1 ? '\n' : ''}
            </span>
          );
        })}
      </pre>
    </section>
  );
}
