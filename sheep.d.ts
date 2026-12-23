// What a site draws with `sheep.js`. Its other names are the drawing's own parts, for the brand's figures and film.
export type Size = 'large' | 'small';
export interface State {
  id: string;
  name: string;
  when: string;
  /** The moment to hold with reduced motion, in seconds. */
  key: number;
  /** The state at `t` seconds: SVG contents for the frame. */
  draw(t: number, id: string, size?: Size): string;
}
/** Half the frame: every drawing's viewBox is `-FRAME -FRAME 2×FRAME 2×FRAME`. */
export declare const FRAME: number;
export declare const STATES: State[];
/** The size to draw at, for a Charlie `px` wide. */
export declare function sizeFor(px: number): Size;
/** The publish animation at `t` seconds. */
export declare function publish(t: number, id: string, size?: Size): { svg: string; phase: string };
/** Ink, white and Coral. */
export declare const INK: string;
export declare const W: string;
export declare const CORAL: string;
