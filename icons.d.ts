// The types of the icon set, `icons.js`.
export declare const ICONS: Record<
  string,
  { name: string; replaces: string; group: string; d: string[]; spin?: boolean }
>;
/** The icon as an `<svg>`, `px` wide, in the color of the words around it; `classes` join its own. */
export declare function icon(id: string, px: number, classes?: string): string;
/** The line weight, in grid units, at a size. */
export declare function ICON_STROKE(px: number): number;
