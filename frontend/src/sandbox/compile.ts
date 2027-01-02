// Compiles the learner's TSX to CommonJS with the installed `typescript`
// (docs/architecture/sandbox-spec.md section 1). Transpile only: no type check.
// `typescript` is loaded lazily, once per page; nothing imports it as a value.
import type * as TS from 'typescript';

export type CompileError = { line: number; column: number; message: string };
export type CompileResult = { ok: true; code: string } | { ok: false; errors: CompileError[] };

export const MAX_SOURCE_LENGTH = 20_000;

const ALLOWED_IMPORTS = ['react', 'react-dom', 'react-dom/client'];

let tsPromise: Promise<typeof TS> | null = null;

function loadTypeScript(): Promise<typeof TS> {
  tsPromise ??= import('typescript').then(
    (mod) => ((mod as { default?: typeof TS }).default ?? mod) as typeof TS,
  );
  return tsPromise;
}

// One of the app's own files for the frame (mapSources.ts): no checks.
export async function compileOwn(source: string): Promise<string> {
  const ts = await loadTypeScript();
  return ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
}

export async function compile(source: string): Promise<CompileResult> {
  if (source.length > MAX_SOURCE_LENGTH) {
    return {
      ok: false,
      errors: [{ line: 0, column: 0, message: 'The sandbox takes at most 20,000 characters.' }],
    };
  }
  const ts = await loadTypeScript();

  const output = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSXDev,
    },
    fileName: 'App.tsx',
    reportDiagnostics: true,
  });

  const syntaxErrors: CompileError[] = (output.diagnostics ?? []).map((d) => {
    const message = ts.flattenDiagnosticMessageText(d.messageText, ' ');
    if (d.file && d.start !== undefined) {
      const pos = d.file.getLineAndCharacterOfPosition(d.start);
      return { line: pos.line + 1, column: pos.character + 1, message };
    }
    return { line: 0, column: 0, message };
  });
  if (syntaxErrors.length > 0) {
    return { ok: false, errors: syntaxErrors };
  }

  const sourceFile = ts.createSourceFile(
    'App.tsx',
    source,
    ts.ScriptTarget.ES2022,
    true,
    ts.ScriptKind.TSX,
  );

  const importErrors: CompileError[] = [];
  for (const imported of ts.preProcessFile(source, true, true).importedFiles) {
    if (!ALLOWED_IMPORTS.includes(imported.fileName)) {
      const pos = sourceFile.getLineAndCharacterOfPosition(imported.pos);
      importErrors.push({
        line: pos.line + 1,
        column: pos.character + 1,
        message: `Only react, react-dom and react-dom/client can be imported here (no packages, no network): "${imported.fileName}".`,
      });
    }
  }
  if (importErrors.length > 0) {
    return { ok: false, errors: importErrors };
  }

  const hasDefaultExport = sourceFile.statements.some((statement) => {
    if (ts.isExportAssignment(statement)) {
      return !statement.isExportEquals;
    }
    const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined;
    return (
      !!modifiers &&
      modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
      modifiers.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)
    );
  });
  if (!hasDefaultExport) {
    return {
      ok: false,
      errors: [
        {
          line: 1,
          column: 1,
          message:
            'Export the component to show with export default, for example: export default function App() { ... }',
        },
      ],
    };
  }

  return { ok: true, code: output.outputText };
}
