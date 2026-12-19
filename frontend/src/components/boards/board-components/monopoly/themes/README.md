# Monopoly board themes

To **register a new Monopoly theme**, update these places (same theme `id` everywhere):

| # | Where | What to do |
|---|--------|------------|
| 1 | **Backend** `backend/data/monopolyThemeData.go` | Define theme struct (e.g. `MyTheme = MonopolyTheme{...}` with `DirectionCards` for top/right/bottom/left/corner). Add to `Themes` map: `"mytheme": MyTheme`. |
| 2 | **Frontend card data** `frontend/src/data/monopolyThemes.ts` | Add theme object (same card names/prices/icons as backend). Add to `themes`: `mytheme: myMonopolyTheme`. |
| 3 | **Picker UI** `frontend/src/components/CustomizationDialog/options.ts` | Add one entry to `MONOPOLY_THEME_OPTIONS`: `id`, `title`, `description`, `thumbnail`, optional `previewMedia`. |
| 4 | **Custom styling (optional)** — this folder | Only if you want a different board look: create `<id>.ts` (export `<id>Theme` implementing `MonopolyThemeConfig`). In `index.ts`: add to `themeRegistry` and `monopolyThemeIds`. In `types.ts`: add the id to the `MonopolyThemeId` union. **If you skip this, the theme uses default styling.** |

Use **default** and **ancient** as references for card layout and (for step 4) theme config shape.
