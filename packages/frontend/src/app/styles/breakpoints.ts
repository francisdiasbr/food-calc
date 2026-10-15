export const bp = {
  xs: '0px',
  sm: '600px',
  md: '900px',
  lg: '1200px',
  xl: '1536px',
} as const;

export const up = (breakpoint: string) => `@media (min-width: ${breakpoint})`;
