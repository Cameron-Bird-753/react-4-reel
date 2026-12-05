// Shared parts of the r01 tour (docs/architecture/lessons-m8-spec.md section
// r01): the Shop file tree and the read-only file viewer. Both variants show
// the same project, so the two pieces live here; only the way a variant picks
// the file to open differs.

import type { FixtureFile } from './fixtures';

type TreeNode = {
  name: string;
  // Set on a file node; a folder node has children instead.
  path?: string;
  children: TreeNode[];
};

function buildTree(files: readonly FixtureFile[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const file of files) {
    const segments = file.path.split('/');
    let level = root;
    let prefix = '';

    segments.forEach((segment, index) => {
      prefix = prefix === '' ? segment : `${prefix}/${segment}`;
      const isFile = index === segments.length - 1;
      let node = level.find((candidate) => candidate.name === segment);
      if (!node) {
        node = { name: segment, children: [] };
        level.push(node);
      }
      if (isFile) {
        node.path = file.path;
      } else {
        level = node.children;
      }
    });
  }

  return root;
}

type TreeNodesProps = {
  nodes: TreeNode[];
  openedPath: string;
  onOpen: (path: string) => void;
};

function TreeNodes({ nodes, openedPath, onOpen }: TreeNodesProps) {
  return (
    <ul>
      {nodes.map((node) => {
        const path = node.path;
        return (
          <li key={path ?? node.name}>
            {path !== undefined ? (
              <button
                type="button"
                aria-current={path === openedPath ? 'page' : undefined}
                onClick={() => onOpen(path)}
              >
                {node.name}
              </button>
            ) : (
              <span>{node.name}</span>
            )}
            {node.children.length > 0 && (
              <TreeNodes nodes={node.children} openedPath={openedPath} onOpen={onOpen} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export type FileTreeProps = {
  files: readonly FixtureFile[];
  openedPath: string;
  onOpen: (path: string) => void;
};

export function FileTree({ files, openedPath, onOpen }: FileTreeProps) {
  const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const tree = buildTree(sorted);

  return (
    <nav aria-label="Shop file tree">
      <h3>File tree</h3>
      <TreeNodes nodes={tree} openedPath={openedPath} onOpen={onOpen} />
    </nav>
  );
}

export type FileViewerProps = {
  file: FixtureFile;
  note?: string;
};

export function FileViewer({ file, note }: FileViewerProps) {
  return (
    <section aria-label="File viewer">
      <h3>Opened file</h3>
      <p>
        <code>{file.path}</code>
      </p>
      {note !== undefined && <p>{note}</p>}
      <pre>
        <code>{file.content}</code>
      </pre>
    </section>
  );
}
