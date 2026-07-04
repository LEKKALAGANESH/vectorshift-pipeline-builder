/**
 * Minimal inline-SVG icon set. Icons inherit `currentColor` and a 1em size so
 * they scale with surrounding text and adopt node accent colors for free.
 * Keeping them inline avoids an icon-library dependency for ~10 glyphs.
 */

const PATHS = {
  input: 'M5 12h14M13 6l6 6-6 6',
  output: 'M19 12H5M11 6l-6 6 6 6',
  llm: 'M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z',
  text: 'M4 6h16M4 12h16M4 18h10',
  filter: 'M3 5h18l-7 8v5l-4 2v-7z',
  math: 'M5 12h14M12 5v14',
  api: 'M4 7h16M4 12h16M4 17h16M8 4v16',
  note: 'M5 4h10l4 4v12H5zM15 4v4h4',
  conditional: 'M6 3v6a6 6 0 006 6h6M18 3v18',
  play: 'M6 4l14 8-14 8z',
  check: 'M4 12l5 5L20 6',
  alert: 'M12 3l9 16H3zM12 10v4M12 17h.01',
  close: 'M6 6l12 12M18 6L6 18',
  spinner: 'M12 3a9 9 0 100 18 9 9 0 000-18',
  trash: 'M4 7h16M10 7V5h4v2M7 7l1 13h8l1-13M10 11v6M14 11v6',
  download: 'M12 3v12M8 11l4 4 4-4M5 21h14',
  upload: 'M12 21V9M8 13l4-4 4 4M5 3h14',
};

export function Icon({ name, size = 16, strokeWidth = 2, ...props }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={d} />
    </svg>
  );
}
