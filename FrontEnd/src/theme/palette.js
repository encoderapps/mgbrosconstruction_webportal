/**
 * MG Bros Subcontractor Portal — colour palette (from the Figma designs).
 * Mirrors the Tailwind tokens in src/styles/index.css. Use this file when you
 * need colours in JS (charts, canvas, inline styles).
 */
export const palette = {
  // Warm taupe-brown — primary brand (buttons, table headers, active nav)
  brand: {
    50: '#FAF7F4', 100: '#F3EDE7', 200: '#EADFD5', 300: '#D6C7BB', 400: '#B6A398',
    500: '#9C887E', 600: '#877169', 700: '#6E5B53', 800: '#574841', 900: '#3F3430',
  },
  // Text & surfaces
  ink: '#2B2523',        // headings / body text
  muted: '#6F6661',      // secondary text
  line: '#E9E3DD',       // borders & dividers
  field: '#F8F6F3',      // input background
  link: '#2563EB',       // links (PO numbers, emails)
  // Status
  success: { bg: '#E7F3E8', text: '#2E7D32', border: '#BFDCC1' },
  info:    { bg: '#E6EEFD', text: '#2563EB' },
  warning: { bg: '#FDF3DC', text: '#B7791F' },
  danger:  { bg: '#FDE8E8', text: '#DC2626', border: '#F7C3C3' },
  neutral: { bg: '#EFEAE6', text: '#6B605A' },
};

export default palette;
