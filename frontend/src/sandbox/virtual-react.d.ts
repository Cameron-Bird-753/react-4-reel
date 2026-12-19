// Types for the virtual module served by the inline Vite plugin
// `react-4-reel:sandbox-react` in vite.config.ts (sandbox-spec section 2).
declare module 'virtual:r4r-sandbox-react' {
  export type SandboxModuleId =
    | 'react'
    | 'react/jsx-runtime'
    | 'react/jsx-dev-runtime'
    | 'react-dom'
    | 'react-dom/client'
    | 'scheduler';
  export const reactSources: Record<SandboxModuleId, string>;
  export const reactVersion: string;
}
