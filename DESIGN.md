# DESIGN.md — B&W Arcade

## 1. Visual Philosophy
Pure, high-contrast **Monochrome Arcade** aesthetic. Every pixel is strictly black (`#000000`), white (`#FFFFFF`), or crisp grayscale (`#111111`, `#222222`, `#888888`, `#E5E5E5`) for subtle depth and dithering. Zero distractions, instant playability, keyboard + touch/on-screen D-pad support.

## 2. Color Tokens
- `--bg-primary`: `#000000` (Pure Black)
- `--bg-surface`: `#0A0A0A` (Obsidian)
- `--bg-elevated`: `#141414` (Charcoal)
- `--fg-primary`: `#FFFFFF` (Pure White)
- `--fg-muted`: `#999999` (Ash Gray)
- `--border-crisp`: `#FFFFFF` (1px–2px solid)
- `--border-subtle`: `#333333`

## 3. Typography
- Primary UI & HUD: `'Space Mono', 'Courier New', monospace`
- Display / Title: `'Space Grotesk', system-ui, sans-serif`

## 4. Accessibility & Controls
- WCAG AAA contrast (`#FFFFFF` on `#000000` = 21:1).
- Minimum 44×44px touch targets for all buttons and mobile D-pad controls.
- Full keyboard navigation (`Arrow` keys / `WASD`, `Space` for action/pause, `Esc` to return to menu).
- Clear focus rings (`2px solid #FFFFFF`, `outline-offset: 2px`).
