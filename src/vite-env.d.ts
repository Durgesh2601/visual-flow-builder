/// <reference types="vite/client" />

declare module '*.css' {
  const src: string;
  export default src;
}

declare module '@xyflow/react/dist/style.css' {
  const src: string;
  export default src;
}
