declare module 'smiles-drawer' {
  const SmilesDrawer: {
    Drawer: new (options: { compactDrawing?: boolean; height: number; width: number }) => {
      draw: (tree: unknown, canvas: HTMLCanvasElement, theme: string, invert?: boolean) => void;
    };
    SvgDrawer: new (options: { height: number; width: number }) => {
      draw: (tree: unknown, target: string | SVGElement, theme: string, invert?: boolean) => void;
    };
    parse: (
      smiles: string,
      success: (tree: unknown) => void,
      error?: (err: Error) => void,
    ) => void;
  };
  export default SmilesDrawer;
}
