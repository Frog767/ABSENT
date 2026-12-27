# ABSENT · Major 500-improvement overhaul
Requested 27 December 2026 after the 350-resource expansion was complete. Build the foundation first, preserve existing saves and progress, and only count distinct implemented improvements after actual release tests. Native work and appropriately licensed free resources may both be useful. No purchased content, speculative resource counts, or duplicate credits. A release number denotes the tested batch containing the change, not an arbitrary count of code lines or UI buttons.

## Tested delivery ledger

| # | Improvement actually delivered | Implementation | Verification | Source |
|---:|---|---|---|---|
| 1 | Red Pine base dashboard: four mutually exclusive Supplies, People, Upgrades, and Rest sections, real stock/resident/perimeter summary and context | `src/game-core.js` baseLayout, choiceMarkup; `index.html` | Actual iPhone-sized browser tap journeys, existing base stock/transfer regression | Original native implementation, 0.84 |
| 2 | Direct visual pack: all carried equipment and finite resources shown without first navigating a redundant inventory menu; contextual use/drop/equip via the same ownership ledger | `src/game-core.js` packItemRows, stackMenu, itemMenu | Actual mobile item consumption, picture loading, search and offline save | Original native implementation with previously credited source art, 0.84 |
| 3 | Equipment-slot view: actual worn pack, weapon, head, torso, feet, belt and empty placements distinguished from carried items | `src/game-core.js` packSlotRows, packLayout | Actual mobile selection and displayed slot checks | Original native implementation with previously credited source art, 0.84 |
| 4 | Shared compact dashboard interaction architecture: one scrollable body, fixed action dock, section tabs, keyboard navigation and responsive safe-area landscape/portrait layout | `src/game-core.js` selectPanelTab, choiceMarkup, show; `index.html` | Actual mobile viewport bounds, section visibility, navigation, resume, save/reload and broad regression | Original native implementation, 0.84 |

## Priorities, not yet counted

- Validate responsive mobile movement, touch targeting, save and update/reload reliability across the existing game.
- Extend the interface architecture to genuinely simplify crafting, storage, community, map and status flows, preserving all existing actions.
- Improve the visual identity with original or verified free game-ready assets and coherent environments, not disconnected decorations.
- Create more meaningful and enterable county destinations, persistent finite supplies and distinct route risks.
- Deepen character survival, skills, resource production, injuries, weather, fatigue, safehouse development, survivor interactions and community consequences.
- Improve animation, sound design, interaction feedback and performance without weakening simulation or copying another title.
- Keep a reproducible test and licence record for every published batch. Additional items are inserted here only when implemented and tested.
