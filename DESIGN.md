# Design system

Tokens live in `src/app/globals.css`. Components use semantic tokens only
(`bg-primary`, never a hex value).

## Colour

Forest `#174C3C` leads, on cream `#F7F5EF`. Ember `#E89A55` marks the one
selected or primary thing in view: the active pin, a route stop, the hero
action. Body-size muted text uses `--muted-foreground`, a darkened Stone,
because `#78817B` falls below 4.5:1 on cream. Both themes define every token.

## Type

- **Eczar** for headings and place names. It draws Latin and Devanagari as one
  design, so a name and its Nepali form match.
- **Geist** for everything else. Numbers use tabular figures.

## Shape and depth

Radii of 4 to 8 px. Hairline borders and rules separate content; shadows are
kept for floating layers. Photographs carry the page, and icons support it.

## Signature

- **Province map:** real boundaries, projected in `src/lib/maps/projection.ts`.
- **Ascent:** photographs in columns whose height is true elevation.

## Motion

One authored moment: the Ascent columns rise as they scroll into view. All else
is a short hover or colour transition. Reduced motion turns it off.

## Avoid

Small labels above headings, gradient text, icon-card grids, glass effects,
nested cards, and photographs without a credit on the sources page.
