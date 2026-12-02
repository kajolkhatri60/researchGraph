# Design system (mandatory for every UI change)

## Feel
Calm, precise, high-trust professional tool. Reference quality: Linear, Vercel dashboard, Notion.
Never playful. No emojis anywhere in the UI. No gradients on surfaces. No rainbow colors.
No exclamation marks. Sentence-case copy, concise and factual.

## Tokens (define as CSS variables, support light and dark)
Light: bg #FAFAF9, surface #FFFFFF, surface-2 #F4F4F2, border #E4E4E0,
  text #1C1917, text-muted #6B6B66, accent #1F4FD8 (cobalt, the ONLY accent).
Dark: bg #0E0F11, surface #151719, surface-2 #1B1E21, border #25282C,
  text #E8EAEC, text-muted #9A9FA5, accent #5B86F0.
Status (muted): success #1E7F5C, warning #B7791F, danger #B42318, info = accent.
Node-type colors are low-saturation tints used ONLY as a thin left bar or small icon chip:
paper blue, dataset teal, code slate-violet, note amber, result green, claim neutral.

## Type
Inter for UI, JetBrains Mono for code/ids/numbers. Sizes 12/13/14/16/20/28.
Weights 400/500/600 only. Headings slightly tight tracking. Tabular numbers for metrics.

## Spacing and shape
4px grid. Radius: 6 controls, 10 cards, 14 panels. 1px hairline borders.
Shadows only for popovers, menus and dragged nodes. Dense but breathable layout.

## Layout
Left icon rail (56px) | top bar (workspace name, view switcher as segmented control,
search that opens a command palette with Cmd/Ctrl+K) | center canvas | right inspector
(360px, tabs: Details, Agents, Runs, Memory). Resizable and collapsible panels.

## Canvas
Subtle dot grid, minimap, small zoom controls bottom-left. Nodes are compact cards with
type icon, title, one-line preview, status chip. Edges 1.25px slate; suggested edges are dashed
with a small inline accept / edit / reject control. Selection uses an accent ring.

## Components
- Status chips: Reproduced, Partial, Failed, Untested; each with a lucide icon and muted color.
- Agent activity: a timeline feed. Each item shows agent monogram, action, reason, source,
  status chip, and Approve / Reject / Pause buttons when applicable.
- Leaderboard: minimal table with score and a small sparkline.
- Empty, loading (skeleton) and error states are REQUIRED for every panel and list.

## Motion and accessibility
120-180ms ease-out, no bounce. Respect prefers-reduced-motion.
WCAG AA contrast, visible focus rings, full keyboard navigation, aria labels on icon buttons.
Icons: lucide only, 16px, 1.5 stroke.
