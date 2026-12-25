// What a site draws with `logo.js`: each returns a whole `<svg>`.
/** The logo, `px` tall, its word in `ink`. */
export declare function lockup(px: number, ink?: string, id?: string): string;
/** The logo for square spaces, its sheep `px` tall. */
export declare function stacked(px: number, ink?: string, id?: string): string;
/** The sheep alone. */
export declare function logoMark(id: string, attrs?: string): string;
/** The sheep alone, corrected for a browser tab: hand-placed at 16, the vector at any other size. */
export declare function favicon(px?: number, id?: string): string;
