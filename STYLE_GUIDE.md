# Five Dice Collection — Style Guide (Five Letters)

Five Letters shares its exact visual foundation with **Five Dice** so every game in the collection feels cohesive, calm, and high-contrast.

## Color Tokens

| Token | Value | Usage |
| :--- | :--- | :--- |
| Deep Slate (`--color-bg`) | `#0F172A` | Application background |
| Elevated Slate (`--color-surface`) | `#1E293B` | Cards, panels, inactive keys & tiles |
| Border (`--color-border`) | `#334155` | Hairline dividers, card borders, absent tiles |
| Felt Emerald (`--color-primary`) | `#10B981` | Primary CTAs, exact letter match, active player badge |
| Emerald Hover (`--color-primary-hover`) | `#059669` | Primary button hover state |
| Emerald Active (`--color-primary-active`) | `#047857` | Primary button pressed state |
| Focus Ring (`--color-focus-ring`) | `#34D399` | 2px keyboard focus ring |
| Warm Amber (`--color-amber`) | `#F59E0B` | Letter in wrong spot, bonuses, winner highlights, `NEW` badge |
| Ivory (`--color-ivory`) | `#F8FAFC` | Primary text and die/tile highlights |
| Muted Slate (`--color-muted`) | `#94A3B8` | Secondary text, metadata, subtitles |
| Crimson (`--color-crimson`) | `#EF4444` | Errors, invalid guesses, missed words, reset confirmation |

## Typography

- **Display / Headings**: Space Grotesk Bold — Display `32px / 1.15`, H1 `24px / 1.25`, H2 `20px / 1.3`.
- **Body**: Inter Regular — `16px / 1.5`.
- **Tile Letters & Scores**: JetBrains Mono Medium with `font-variant-numeric: tabular-nums`.

## Buttons

- **Primary**: `#10B981` fill, `#0F172A` text, hover `#059669`, active `scale(0.97)` + `#047857`, focus `2px` ring `#34D399`, disabled `40%` opacity.
- **Secondary**: `#1E293B` fill, `1px #334155` border, `#F8FAFC` text.
- **Ghost**: Transparent background, hover `#1E293B`.

## Icons & Logo

- **Icons**: `2px` uniform stroke, rounded caps and joins, `24px` viewBox grid.
- **Logo (`public/logo.svg`)**: Flat vector mark depicting 5 stylized rounded letter tiles matching Five Dice geometry in Ivory (`#F8FAFC`), Felt Emerald (`#10B981`), and Warm Amber (`#F59E0B`) on Deep Slate (`#0F172A`).
