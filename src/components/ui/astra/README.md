# Astra Icons

Original linear SVGs from https://github.com/uiastra/astraicons, pinned to commit
`9a71f9279b98860e8dca554c2d3a30ab9c4f121f`. See `source.json` for each source file's
SHA-256 and `LICENSE` for the upstream MIT license.

The storefront imports named React components from `@/components/ui/icons`.
Their geometry comes from these SVGs; the original fixed colors become
`currentColor`, and size/stroke width are configurable. Icons are decorative by
default; accessible names stay on the containing button or link. Set an
`aria-label` to expose a standalone icon.

Semantic export names keep existing storefront imports readable. `BadgeCheck`
and `CheckCircle2` both use Astra's `check-circle`; `ShoppingBag` uses `bag`,
`UserRound` uses `profile-1`, and `SlidersHorizontal` uses `filter-2`.

To add an icon, retain the upstream SVG and license, update the provenance
manifest, and export its React equivalent from `icons.tsx`. The project ships
only the icons it uses and does not fetch icon assets at runtime.
