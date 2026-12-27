# ABSENT · Major 500-improvement overhaul
Requested 27 December 2026 after the 350-resource expansion was complete. Build the foundation first, preserve existing saves and progress, and only count distinct implemented improvements after actual release tests. Native work and appropriately licensed free resources may both be useful. No purchased content, speculative resource counts, or duplicate credits. A release number denotes the tested batch containing the change, not an arbitrary count of code lines or UI buttons.

## Tested delivery ledger

| # | Improvement actually delivered | Implementation | Verification | Source |
|---:|---|---|---|---|
| 1 | Red Pine base dashboard: four mutually exclusive Supplies, People, Upgrades, and Rest sections, real stock/resident/perimeter summary and context | `src/game-core.js` baseLayout, choiceMarkup; `index.html` | Actual iPhone-sized browser tap journeys, existing base stock/transfer regression | Original native implementation, 0.84 |
| 2 | Direct visual pack: all carried equipment and finite resources shown without first navigating a redundant inventory menu; contextual use/drop/equip via the same ownership ledger | `src/game-core.js` packItemRows, stackMenu, itemMenu | Actual mobile item consumption, picture loading, search and offline save | Original native implementation with previously credited source art, 0.84 |
| 3 | Equipment-slot view: actual worn pack, weapon, head, torso, feet, belt and empty placements distinguished from carried items | `src/game-core.js` packSlotRows, packLayout | Actual mobile selection and displayed slot checks | Original native implementation with previously credited source art, 0.84 |
| 4 | Shared compact dashboard interaction architecture: one scrollable body, fixed action dock, section tabs, keyboard navigation and responsive safe-area landscape/portrait layout | `src/game-core.js` selectPanelTab, choiceMarkup, show; `index.html` | Actual mobile viewport bounds, section visibility, navigation, resume, save/reload and broad regression | Original native implementation, 0.84 |

| 5 | Live inline pack search and category filtering, retaining input focus and the actual carried item buttons | `src/game-core.js` packFilterMarkup, attachPackFilter; `index.html` | Actual mobile search, category, no-match, retained focus, long-list scroll, prior search tests | Original native interface using previously integrated search library, 0.85 |
| 6 | Choose equipment from a real compatible empty slot without searching another menu; reject broken, stored, incompatible and stale selections | `src/game-core.js` slotEligible, slotPicker, packSlotRows | Native ownership and stale-data fixture, actual mobile equipped hammer and empty footwear slot | Original native implementation, 0.85 |
| 7 | Consolidated condition view puts injury, equipment restrictions, fatigue, load, weather and resident status under the correct tab rather than a duplicate pack disclosure | `src/game-core.js` fieldPack; `index.html` field-condition | Mobile Condition tab and legacy shortage/weather/save checks | Original native implementation, 0.85 |

| 8 | Shared locker workspace: actual shared/pack stock side-by-side, separate take/store/fresh tabs, persistent bulk transfer action | `src/game-core.js` locker, storageLayout; `index.html` locker-overview | Mobile real transfers and bulk/fresh routes, stock conservation | Original native implementation, 0.86 |
| 9 | Workbench workspace: separate craft and repair surfaces with original recipe requirements and persistent back action | `src/game-core.js` benchLayout, workbench | Actual mobile finite dressing craft and damaged pack repair | Original native implementation, 0.86 |
| 10 | Community workspace: readable real roster, duties and records sections; optional long explanatory rules remain accessible | `src/game-core.js` residentLayout, communityMenu; `index.html` resident-overview | Actual resident assignment, breakfast and rota regression, offline save | Original native implementation, 0.86 |

| 11 | Version-coherent offline deployment: install rejects a mixed HTML/core build; active worker never serves another release's HTML with its cached resources | `index.html`, `src/game-core.js` ABSENT_BUILD_ID, `sw.js`, release audit | Native mixed-install and navigation tests; actual staged mobile release test | Original native implementation, 0.87 |
| 12 | Non-disruptive update availability and safe save/refresh: current checkpoint must be confirmed before restarting; never reset storage | `src/game-core.js` prepareOffline, offerGameUpdate, saveAndRefresh | Actual mobile controller change, voluntary save-refresh and offline checkpoint preservation | Original native implementation, 0.87 |

| 13 | Enterable Orchard packing shed with independent produce crates and tool cupboard | `src/game-core.js` countyRooms[1], drawCountyRoom | Physical doorway/wall path, finite distinct loot and revisit; actual mobile Orchard | Original native geometry and previously credited textures, 0.88 |
| 14 | Enterable Signal Hill service hut with service desk and drinking station | `src/game-core.js` countyRooms[2] | Physical room entry, two finite independent fixtures, saved persistence | Original native geometry and previously credited textures, 0.88 |
| 15 | Enterable South Mill workshop with workshop bench and lunch cabinet | `src/game-core.js` countyRooms[3] | Physical room entry, two finite independent fixtures, saved persistence | Original native geometry and previously credited textures, 0.88 |
| 16 | Enterable Mercy Field aid station with medicine cabinet and staff table | `src/game-core.js` countyRooms[4] | Physical doorway/wall path, finite distinct loot and revisit; actual mobile Mercy | Original native geometry and previously credited textures, 0.88 |
| 17 | Enterable Ash Freight dispatch office with dispatch counter and freight crate | `src/game-core.js` countyRooms[5] | Physical room entry, two finite independent fixtures, saved persistence | Original native geometry and previously credited textures, 0.88 |
| 18 | Enterable Nine Pines forester hut with ration chest and maintenance rack | `src/game-core.js` countyRooms[6] | Physical room entry, two finite independent fixtures, saved persistence | Original native geometry and previously credited textures, 0.88 |
| 19 | Enterable Red Hollow caretaker room with pantry shelves and first-aid drawer | `src/game-core.js` countyRooms[7] | Physical room entry, two finite independent fixtures, saved persistence | Original native geometry and previously credited textures, 0.88 |
| 20 | Enterable Coldwater boathouse with fishing locker and dry cabinet | `src/game-core.js` countyRooms[8] | Physical room entry, two finite independent fixtures, saved persistence | Original native geometry and previously credited textures, 0.88 |
| 21 | Actual county interior scavenging loop: contextual noisy/timed search, two finite inventories per room that stay depleted across travel and saves, and stale/remote transfer checks | `src/game-core.js` countyRoomFocus, countyInteriorStock, countyRoomSearch, checkSearch, fieldAction | Native all 16 containers conservation/revisit, real mobile single/bulk loot and offline reload, legacy geometry unchanged | Original native implementation, 0.88 |

## Priorities, not yet counted

- Validate responsive mobile movement, touch targeting, save and update/reload reliability across the existing game.
- Extend the interface architecture to genuinely simplify crafting, storage, community, map and status flows, preserving all existing actions.
- Improve the visual identity with original or verified free game-ready assets and coherent environments, not disconnected decorations.
- Create more meaningful and enterable county destinations, persistent finite supplies and distinct route risks.
- Deepen character survival, skills, resource production, injuries, weather, fatigue, safehouse development, survivor interactions and community consequences.
- Improve animation, sound design, interaction feedback and performance without weakening simulation or copying another title.
- Keep a reproducible test and licence record for every published batch. Additional items are inserted here only when implemented and tested.
