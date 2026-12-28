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

| 22 | Sixteen county-room fixtures dressed with correctly fitted, previously credited furniture meshes rather than plain rectangular placeholders, preserving physical collision footprints | `src/game-core.js` countyFurniture, drawCountyRoom | Real fitted models, unchanged collision and native/mobile room traversal | Original native implementation, existing Poly Haven CC0 credited geometry, 0.89 |
| 23 | Physical stock presentation: individual tins, bottles, first aid, fuses and scrap correspond to remaining inventory, visibly disappear after single or bulk looting and stay depleted after travel or reload | `src/game-core.js` countySurfaceItems, countySurface, refreshCountyRoom | Actual mesh vertex reduction and stock conservation, isolated district buffer refresh, mobile search/transfer and offline tests | Original native implementation and previously credited art, 0.89 |

| 24 | Operable county doors with physical opening/closing, occupancy checks and individually saved positions at every enterable district room | `src/game-core.js` countyDoorState, countyDoorMenu, drawCountyRoom | Actual collision and traversal, mobile interaction, independent offline state | Original native implementation, 0.90 |
| 25 | County door threat pressure: an infected with an observed target can pound, damage and ultimately breach the door; no remote or unobserved knowledge | `src/game-core.js` countyDoorBreach, infected | Native awareness, real AI damage and breach, actual mobile live pursuit test | Original native implementation, 0.90 |
| 26 | Repair damaged or restore splintered county doors from inside only with actual scrap, elapsed game time and a quiet clear work area | `src/game-core.js` countyDoorMenu, countyDoorWrite | Finite repair materials, time, noisy interaction and save behavior | Original native implementation, 0.90 |

| 27 | Weather shelter at five intact county roofs; the other three damaged buildings remain exposed, using actual wetness/drying and outdoor fatigue rules | `src/game-core.js` countyWeatherCovered, weatherSheltered, fieldSlice | Native all eight roof conditions, real mobile interior/outdoor weather state and drying | Original native implementation, 0.91 |
| 28 | Roof cutaway on physical approach: full roof from outside, open visibility near or inside, only affected static cell rebuilt | `src/game-core.js` countyRoofCutSite, stream, drawCountyRoom | Native cell identity/roof change and actual mobile outside/inside screenshots | Original native implementation, 0.91 |
| 29 | Temporary county shelter rest: 15/30/60 minute choices, real fatigue and stamina recovery, thirst/hunger/time consequences, requires intact shut door and nearby safety | `src/game-core.js` countyRoomMenu, countyRestReason, advanceField | Native safety/time/needs and real mobile closed-door rest, exposed-room block and offline save | Original native implementation, 0.91 |

| 30 | County atlas with separate Districts and Buildings navigation; responsive map, fixed back/layer controls and readable room cards | `src/game-core.js` countyMapLayout, countyRoomBrief, county; `index.html` county-map-shell | Actual mobile portrait/landscape and existing map regression | Original native implementation, 0.92 |
| 31 | Physical building discovery and known-only survey records: room conditions and searched stock are retained without revealing unsearched supplies or enemies | `src/game-core.js` observeCountyRoom, countyRoomKnown, countyRoomRecord | Native all districts, actual physical visit and depleted summary, offline save | Original native implementation, 0.92 |
| 32 | Optional county building entrance waypoints and bounded local walk paths; travel to district then mark an actual doorway, no automatic movement or combat marker | `src/game-core.js` countyLocalPath, markCountyRoom, countyRoomBearing, travel | Native all eight navigable paths and obstacle samples; mobile real travel, route, clear and reload | Original native implementation, 0.92 |

| 33 | All sixteen county containers also work as persistent, reversible supply caches, with bounded physical load, distinct district stock and real visible stored supplies | `src/game-core.js` countyFixtureCapacity, countyRoomSearch, countySurfaceItems | Native mixed storage and retrieval conservation, actual mobile store/take, revisit and offline save | Original native implementation, 0.93 |
| 34 | County cache quantity chooser with weighted capacity, actual remaining carry stock, projected load and stale/remote confirmation checks | `src/game-core.js` countyStoreLimit, countyStoreQuote, countyCacheLayout | Native weighted scrap, full/stale rejection and genuine mobile batch transfer and tab navigation | Original native implementation, 0.93 |

| 35 | Six finite county materials/equipment finds in the ordinary equipment ownership ledger, seeded once for sandbox saves and never reissued after use | `src/game-core.js` ensureCountyFieldGear, countyGearPlace, countyRoomSearch | Native migration/no duplicate, actual mobile cloth retrieval and offline persistence | Original native placement using previously credited equipment art, 0.94 |
| 36 | Real Mercy Field aid station for dressings only; clean cloth, water, time and current handwork skill remain authoritative | `src/game-core.js` countyBenchKind, workbench | Native recipe restrictions, costs, remote rejection; actual mobile timed dressing craft | Original native implementation, 0.94 |
| 37 | South Mill local workshop provides the existing basic craft and patch recipes from a physical county bench with finite inputs and skill progression | `src/game-core.js` countyBenchKind, workbench | Native and actual mobile canvas pack crafting, input ownership and reload | Original native implementation, 0.94 |

| 38 | County-to-Red Pine collection orders: trusted June can undertake one real daily trip from a known fixture, using an actual spare locker ration and a bounded carry load | `src/game-core.js` countyCourierMenu, countyCourierItems, countyCourierQuote | Actual mobile collection selection and time preview, native finite ration and daily trip constraint | Original native implementation, 0.95 |
| 39 | Separate persisted pickup and return events reconcile actual cache stock at arrival; competing player withdrawals reduce the cargo, observed danger can abort pickup, and delivery cannot gain generated bonus items | `src/game-core.js` advanceField, fieldSlice, routeName, meetJune, talkJune | Native contention, danger and no bonus; actual mobile in-transit save/offline and exact locker deposit | Original native implementation, 0.95 |

| 40 | Four rare original county survivors appear physically in distinct rooms during deterministic two-day staggered windows | `src/game-core.js` countyContactDefs, countyContactWindow, countyContactActor, person renderer | Native nonoverlapping windows, actual mobile NPC appearance and physical conversation, legacy unchanged | Original native character and schedule implementation, 0.96 |
| 41 | Separate finite survivor-owned packs with explicit one-time barter and optional uncompensated aid, recorded trust and persistent choices | `src/game-core.js` countyContactRecord, countyContactTalk | Native stock conservation, stale rejection, no repeated trade; actual mobile aid/barter and offline save | Original native implementation, 0.96 |
| 42 | Observed nearby infected suppress conversation; contact retreats from a visible threat, can abandon the location via a clear open exit, but cannot vanish through a shut door | `src/game-core.js` countyContactStep, countyContactNear | Native observed threat and door/escape restrictions, actual mobile interaction suppression | Original native implementation, 0.96 |
| 43 | Helping or trading can reveal an explicitly unverified shelter rumor in county map records without pretending the site was explored or exposing stock | `src/game-core.js` countyContactTalk, countyRoomRecord | Native persistent rumor/known distinction, actual mobile map and offline save | Original native implementation, 0.96 |

| 44 | Rhea joins only through a trusted returning contact and fitted clinic berth, consuming actual building supplies and time, then physically arriving after 90 game minutes | `src/game-core.js` medical resident invitation/berth and arrival events | Native time, trust, material and recruitment tests; actual mobile berth and joining | Original native implementation, 0.97 |
| 45 | Separate finite clinic cloth reserve with explicit donations from the actual carried equipment ledger | `src/game-core.js` medicalLayout, medicalMenu | Native conservation and stale checks, actual mobile Reserve tab and donation | Original native implementation, 0.97 |
| 46 | Daily medical work produces one actual shared dressing when breakfast, spare water and cloth permit; resident roster and communal breakfast forecast reflect the new member | `src/game-core.js` rheaMorning, breakfast forecast | Native daily inputs, production limit and shortage tests; actual mobile advance and ledger checks | Original native implementation, 0.97 |
| 47 | Compact medical Resident, Reserve and Records workspace with persisted individual needs, warnings and departure after repeated missed breakfasts | `src/game-core.js` medicalLayout, rheaMorning | Native missed-breakfast departure and persistence, actual mobile navigation and offline save | Original native implementation, 0.97 |

| 48 | New county sandbox wounds track individual active bleeding sources; targeted dressing stops only its actual source without retroactively changing old injuries | `src/game-core.js` wound pressure and first aid | Native individual-source and old-save tests, actual mobile dressing | Original native implementation, 0.98 |
| 49 | Bounded fictional pressure strain accumulated over game time affects actual stamina ceiling and pace, then recovers after active sources are stopped | `src/game-core.js` fieldSlice, stamina and movement pressure | Native exact time, stacking, safe recovery and progression; actual mobile pressure and rest | Original native implementation, 0.98 |
| 50 | Persistent wound pressure presented in Condition, First aid and travel previews; individual effects clear on succession, not inherited by the next survivor | `src/game-core.js` fieldPack, travel preview, succession | Native save/reload and succession, actual mobile warning and offline state | Original native implementation, 0.98 |

| 51 | County sandbox sedan becomes operational through original tire service and actual repair materials/time rather than a free unlock | `src/game-core.js` vehicleMenu | Native cost and legacy regression; actual mobile inspection, tire and repair | Original native implementation, 0.99 |
| 52 | Finite sealed-can fuel, bounded fuel capacity and road wear, with actual scrap/time engine repairs | `src/game-core.js` vehicleFuel, vehicleWear, vehicleMenu | Native accounting, insufficient fuel rejection and finite repair; actual mobile refuel and service | Original native implementation, 0.99 |
| 53 | Abstract county road transportation with exact district-grid distance, time, fuel and wear previews, reduced travel exertion and audible arrival | `src/game-core.js` vehicleRoadConfirm, vehicleDrive, timePreview | Native actual route costs and time; actual mobile road preview and arrival | Original native implementation, 0.99 |
| 54 | A single persisted physical sedan moves between nine verified collision-safe parking sites, remains behind during foot travel, and rejects remote or threatened departures | `src/game-core.js` vehicleParking, vehiclePosition, clear, vehicleQuote | Native all nine collision points and remote rejection; actual mobile parked vehicle, walking and offline save | Original native implementation using previously credited sedan art, 0.99 |

| 55 | Sedan's independent 24-unit mobile trunk stores actual ordinary resources in weighted batches using a clear Take/Store interface | `src/game-core.js` sedanCargoStock, sedanCargoWeight, sedanCargoQuote, sedanCargoMenu | Native capacity and exact transfer conservation; actual mobile tabs and quantity flows | Original native implementation, 1.00 |
| 56 | Individually tracked equipment shares trunk capacity, moves ownership without duplication, retains age and durability, and cannot silently remove equipped items | `src/game-core.js` sedanCargoMenu, kitMove | Native actual equipment identity and capacity; actual mobile storage and retrieval | Original native implementation, 1.00 |
| 57 | Trunk cargo physically follows the only parked sedan, increases actual fuel/condition costs with a current load-sensitive preview, rejects stale quotes and survives offline reload | `src/game-core.js` vehicleQuote, vehicleDrive, sedanCargoAccess | Native loaded cost, stale quote and remote rejection; actual mobile road trip and offline cargo persistence | Original native implementation, 1.00 |

| 58 | County forest and district conifer groves replace angular placeholders with the already credited alpha-cutout foliage; preserved seed and obstacle footprints, lower sampled mesh vertex count | `src/game-core.js` buildCell, pineSprite | Native seven-cell identical collision comparison, 112,599 → 100,215 vertices; actual mobile scene and atlas | Original native arrangement using previously credited free foliage art, 1.01 |
| 59 | Textured gravel and leaf/grass roadside verges alongside county roads soften unbroken ground transitions while keeping crossings open | `src/game-core.js` buildCell | Native same obstacle lists and all nine parking points, actual mobile district scene | Original native geometry using previously credited surfaces, 1.01 |
| 60 | Shared resource-stack capacity numbers remain single-line on narrow touch views, with room for adjacent explanatory labels | `index.html` resource-stack styles | Actual mobile trunk capacity visual and bounds | Original native UI, 1.01 |

| 61 | Two original procedurally generated deciduous cutout sprites with individually shaded small leaf clusters and branch silhouettes, packed in previously unused atlas pixels | `tools/foliage/build-town-foliage.py`, `vendor/fifth-world-surfaces-v1.png` | Pixel-exact preservation proof for previous texture/pine cells, both distinct alpha sprites and actual WebGL texture load | Original native procedural artwork, 1.02 |
| 62 | All 241 central town trees use grounded textured conifer/broadleaf foliage instead of angular placeholder clusters, preserving placement and downstream RNG | `src/game-core.js` town tree generation, oakSprite, pineSprite | Native exact count/seed, combined static vertices 226605 → 147300; actual mobile portrait/landscape visual tests | Original native implementation, existing pine art and new original oak sprites, 1.02 |
| 63 | Separate static town tree draw range uses the same existing foreground terrain cutaway as county foliage rather than obstructing the player with uncutted canopy | `src/game-core.js` townGrove, backdrop | Actual WebGL porch street scene, landscape and existing combat/camera regression | Original native implementation, 1.02 |
| 64 | Sandbox orchard rows use leafy tree silhouettes while retaining their exact previous collision layout and original legacy geometry | `src/game-core.js` buildCell | Native exact all-nine-district obstacle comparison and actual mobile Orchard travel/offline | Original native implementation, 1.02 |

| 65 | Optional Red Pine diner entrance door construction tied to an existing watch post, with real scrap/fuse/time accounting and open initial state | `src/game-core.js` securityMenu, redPineDoorState | Native material and elapsed time check, actual mobile construction | Original native implementation, 1.03 |
| 66 | A fitted entrance is physically operable from both sides, blocks motion and sight when shut, checks occupied threshold/swing, renders actual open and shut geometry | `src/game-core.js` clear, redPineDoorMenu, dinerProps | Native collision/sight/occupancy and actual mobile opening/closing | Original native implementation using previously credited wood surface, 1.03 |
| 67 | Real infected awareness drives entrance damage and four-impact breach, with no unobserved target knowledge or anonymous pressure hits | `src/game-core.js` redPineDoorBreach, infected | Native unalerted/same-side rejection, real infected breach; actual mobile observed damage | Original native implementation, 1.03 |
| 68 | Safe interior finite material repairs and restoration of a broken entrance, independent saved wear and closure, legacy isolation | `src/game-core.js` redPineDoorWrite, redPineDoorMenu | Native elapsed time, ownership, full restoration and persistence; actual mobile repair and offline reload | Original native implementation, 1.03 |

| 69 | Conditional overnight offscreen door damage only when shut outer protection is exhausted, applied once at the real 22:00 event, never as an invented impact in the active base | `src/game-core.js` securityNight, advanceField | Native no duplicate/night home isolation, actual mobile away travel check and saved breach | Original native implementation, 1.04 |
| 70 | Read-only next-watch forecast now shows explicitly conditional remaining diner door condition if away, using the same deterministic night calculation | `src/game-core.js` securityNightProjection, securityForecast | Native exact forecast/no mutation and existing formula parity, actual mobile forecast | Original native implementation, 1.04 |
| 71 | Len or Dee can repair actual damaged entrance as one fed maintenance job using shared scrap, reserve floor, safety, exact shift record, and no duplicate repair | `src/game-core.js` redPineDoorMaintenancePlan, repairResidentDoor, maintenancePlan | Native cost, reserves, two-resident contention and safety; actual mobile breakfast repair and notes | Original native implementation, 1.04 |
| 72 | Home resident visual routes stay inside when the real gate is shut, and assigned entrance repair has its interior work position | `src/game-core.js` lenAtHome, deeAtHome | Native actual position with gate shut, broad mobile world/animation regression | Original native implementation, 1.04 |

| 73 | Actual new defeated county infected can have zero or one deterministic ordinary supply, with unique personal-effects record and no retroactive reward from old dead saves | `src/game-core.js` seedCorpse, connect, safeCorpseRecord | Native real hit, finite bounded stock, legacy and old save tests; actual mobile strike | Original native implementation, 1.05 |
| 74 | Physical corpse rummaging uses existing time, search sound and movement/combat cancellation, with a single scavenging practice credit per actual body | `src/game-core.js` corpseFocus, startCorpseSearch, checkSearch | Native interruption and exactly-once experience, actual mobile timed search | Original native implementation, 1.05 |
| 75 | Sparse original personal traces, finite salvage choices and actual remaining contents persist with the same patrol body across travel and offline reload; normal refill retires old body | `src/game-core.js` corpseLootMenu, recordFoes, persistentSpawn | Native no duplication on revisit and malformed stock bound, actual mobile transfer, travel and offline reload | Original native implementation, 1.05 |

| 76 | Actual recorded bodies remain contextually interactable and can be dragged after their finite personal effects are exhausted | `src/game-core.js` bodyFocus, beginBodyDrag, corpseLootMenu | Native depleted-body interaction, actual mobile Body → Drag action | Original native implementation, 1.06 |
| 77 | Dragging moves the actual same body by player joystick displacement with slower pace, stamina cost, audible effort and real collision/sector limits | `src/game-core.js` stepBodyDrag, pace, running, live, infected | Native exact coupled displacement, no sprint and vehicle collision; actual CDP touch movement and stamina | Original native implementation, 1.06 |
| 78 | Explicit or automatic release on danger, blocked path, exhaustion, combat or menus; actual dropped position is saved without restoring a transient dragging action | `src/game-core.js` releaseBodyDrag, fieldAction, resetMotion, show | Native release, save and combat/menu cancellation, actual mobile release and offline position | Original native implementation, 1.06 |

| 79 | Actual recorded bodies within the Red Pine grounds add a bounded point of existing night pressure, derived from physical active or saved patrol positions rather than invented enemies | `src/game-core.js` redPineGroundBodies, securityNightProjection, securityNight | Native actual body vs old record, cap and away ledger checks; actual mobile forecast | Original native implementation, 1.07 |
| 80 | Physical body clearing beyond the grounds removes the pressure; a read-only directional cleanup record reports known distances and survives district travel | `src/game-core.js` redPineGrounds, releaseBodyDrag | Native exact pressure reduction and no menu mutation; actual CDP joystick drag, updated forecast and offline save | Original native implementation, 1.07 |
| 81 | Separate Watch, Projects and Grounds defence tabs with live condition and cleanup cards, fixed navigation and optional explanatory details | `src/game-core.js` defenseLayout, securityMenu | Actual mobile tab separation and visual inspection, broad native and browser regression | Original native implementation, 1.07 |

| 82 | New county sandbox defaults to compact HUD when no explicit preference exists, respecting existing Standard/Compact choices and restoring them offline; original legacy default unchanged | `src/game-core.js` compactHudActive, toggleCompactHUD | Native preference migration/legacy behavior, actual mobile orientation and explicit setting reload | Original native implementation, 1.08 |
| 83 | Compact county HUD shows real current hunger and thirst deprivation percentages with labeled accessible meters, severity coloring and preserved touch controls | `src/game-core.js` hud; `index.html` need-readout | Native exact values/severity, actual phone portrait/landscape meter and touch bounds | Original native implementation, 1.08 |

| 84 | A fed maintenance resident can claim one actual grounds body and plan a safe physical approach and haul path as the existing daily job, without spending extra supplies | `src/game-core.js` groundDutyPlan, beginGroundDuty, maintenancePlan | Native one-worker contention, input and route safety; actual mobile scheduled task | Original native implementation, 1.09 |
| 85 | Resident body clearance advances along actual checked segments after a timed approach, persists through district travel and reload, avoids duplicate or obstructed movement, and aborts if player moves the body | `src/game-core.js` groundDutyStep, fieldSlice, advanceField | Native partial position, long-step parity, interruption and offline state; actual mobile partial/away completion | Original native implementation, 1.09 |
| 86 | Grounds status lists the real active worker, remaining time, result and a visible route-following resident near the base | `src/game-core.js` groundDutyActor, redPineGrounds, lenAtHome, deeAtHome | Native actual shift ledger, actual mobile task status/worker scene, broad regression | Original native implementation, 1.09 |

| 87 | Existing credited sedan geometry gains per-face lighting, weathered paint, distinct glass/tire material and fine original trim | `src/game-core.js` sedanProfile, sedanArt, fragment shader | Native exact source triangles and distinct material tags, actual WebGL portrait visual | Original native adaptation of already credited Quaternius CC0 sedan, 1.10 |
| 88 | Roadworthy sedan renders the actual saved condition tint at its physical parking point, including Four Corners, with unchanged collision | `src/game-core.js` sedanTint, backdrop, actors | Native all nine parking points and condition test; actual mobile road trip and offline position | Original native implementation, 1.10 |
| 89 | Named sandbox district cars use the detailed credited sedan in place of rectangular placeholders, preserving every sampled obstacle and incidental geometry budget | `src/game-core.js` buildCell | Native all nine exact obstacle comparison; actual mobile district scene | Original native fitting, existing CC0 art, 1.10 |
| 90 | Original tapered street bins with lids, wheels and texture replace the plain decorative boxes at the same town positions | `src/game-core.js` streetBin | Native valid geometry and same downstream RNG, actual mobile town and landscape visual | Original native implementation using previously credited surface art, 1.10 |

| 91 | Optional six-portion untreated rain reserve captures only overflow from the existing catchment when filter capacity is exhausted, with real build material/time and bounded storage | `src/game-core.js` rainReserveCount, fieldSlice, waterStation | Native exact conservation, cap and legacy check; actual mobile fit and rain event | Original native implementation, 1.11 |
| 92 | Batch treatment of one to three existing stored portions uses actual filter capacity and elapsed game time, transferring only clean outputs to the shared locker | `src/game-core.js` treatReservePortion, waterStation | Native one-to-one stock, time, filter wear; actual mobile two-portion treatment and saved state | Original native implementation, 1.11 |
| 93 | A fed maintenance resident can treat one real stored portion when shared water is scarce, honoring existing maintenance priorities and finite stock | `src/game-core.js` maintenancePlan, deeWork, residentMorning | Native one-job and water/filter accounting; actual mobile morning work and offline save | Original native implementation, 1.11 |
| 94 | Compact water-station Filter/Reserve/Upgrades tabs, actual project capacity/status and physical gauge, conditional next-rain clean/raw/lost forecast | `src/game-core.js` waterLayout, rainReserveQuote, dinerProps | Native forecast, actual mobile navigation and visible station status | Original native implementation, 1.11 |

| 95 | Optional eight-unit cold cabinet fits to the existing generator with finite materials/time, individually stored food ownership and no free supplies | `src/game-core.js` coldStorageMenu, coldShelf, kitMove | Native build/capacity and finite take/store; actual mobile food transfer | Original native implementation, 1.12 |
| 96 | Chilled food's fictional expiration progresses at quarter speed only during exact existing powered intervals, with no unpowered extension or revival of spoiled food | `src/game-core.js` coldUntil, coldStorageStep, fieldSlice | Native partial-power/time partition, old spoilage and actual mobile generator start/stop | Original native implementation, 1.12 |
| 97 | Explicit private/shared cold food policy integrates actual edible items with the existing breakfast chooser and conditional expiry forecast, excluding raw fish | `src/game-core.js` sharedFresh, coldStorageMenu, tableForecast | Native actual meal consumption, no private leakage, exact forecast and mobile offline choice | Original native implementation, 1.12 |
| 98 | Compact Take/Store/Settings cabinet, power/ownership overview, generator and locker links and actual fitted fridge geometry at Red Pine | `src/game-core.js` coldLayout, coldStorageMenu, mechMenu, dinerProps | Native real ownership link, actual mobile navigation and visual state | Original native implementation with previously credited Quaternius CC0 fridge, 1.12 |

| 99 | Optional independent rain collectors at actual claimed Fir Street houses, finite construction and capped daily untreated portions that remain at each address | `src/game-core.js` houseWaterMenu, houseWaterCount, fieldSlice | Native exact construction, two-house cap and claim switch; actual mobile fitting | Original native implementation, 1.13 |
| 100 | Local four-use game filter fitted and serviced with actual materials and elapsed time, independent of the Red Pine station | `src/game-core.js` houseFilterLeft, houseWaterMenu | Native finite setup/service cost, actual mobile filter fit and treatment | Original native implementation, 1.13 |
| 101 | Drawing a portion produces one actual untreated pack item; local treatment consumes exactly one stored portion and filter use for clean pack water, even when visiting a former claim | `src/game-core.js` houseWaterMenu, rawBottles | Native conservation and off-claim access, actual mobile draw and treat | Original native implementation, 1.13 |
| 102 | Responsive house water Collect/Projects status with real gauge, separate physical address, persistent water/filter state and original collision | `src/game-core.js` houseWaterLayout, firModel, houseWaterChanged | Native exact two-address save, actual mobile interface and offline claim switch | Original native implementation, 1.13 |

| 103 | Optional shelter worktable fitted at the actual existing table of a claimed and secure house with finite materials/time | `src/game-core.js` houseWorkbenchMenu, houseTableNear | Native actual build, material/time and physical access; actual mobile claim and fit | Original native implementation, 1.14 |
| 104 | Fitted shelter table uses the same real field dressing, canvas pack, repair and handwork skill recipe function as the established workbench, with no remote or free outputs | `src/game-core.js` workbench, houseBenchAccess | Native exact costs, output and repair/stale rejection; actual mobile craft and repair | Original native implementation, 1.14 |
| 105 | Fitted tools and crafting position follow the actual moved table and persist at the original house, with the real old access position invalidated | `src/game-core.js` firModel, firSearch, houseTableNear | Native moved physical position and saved ownership; actual mobile furniture shift and offline | Original native implementation, 1.14 |

| 106 | Compact county safehouse overview shows actual claim, door/window, separate rain stock and fitted worktable status, with optional safety details | `src/game-core.js` houseMenu, houseLayout | Native real state/no mutation and legacy layout, actual mobile portrait/landscape status | Original native implementation, 1.15 |
| 107 | Dedicated Shelter, Projects and Plan tabs separate rest and construction from the original physical floor plan and cellar; fixed Resume/Pack/Journal and per-address navigation | `src/game-core.js` houseLayout, firPlan, houseMenu | Native preserved actions, actual mobile isolated project and plan controls, offline saved house | Original native implementation, 1.15 |

| 108 | Local cooking station fitted at an actual claimed, quiet house, with real installation materials, elapsed time and finite carried fuel | `src/game-core.js` houseStoveMenu, houseStoveLeft | Native exact build and fuel time, actual mobile fitting and fuel | Original native implementation, 1.16 |
| 109 | Local fish cooking uses the exact original recipe, real fresh fish, water, heat and skill progression with enough power for the entire preparation | `src/game-core.js` cookFish, houseStoveAccess | Native exact output and expiry, actual mobile fish preparation | Original native implementation, 1.16 |
| 110 | Local hot meal uses the shared original powered kitchen recipe rather than a new supply source; stopping discards actual remaining heat | `src/game-core.js` houseStoveMenu, hotMeal | Native finite hot meal and power loss, actual mobile cooking | Original native implementation, 1.16 |
| 111 | Real per-address stove state persists after shelter changes; actual physical cupboard access, rendered station and Shelter Projects link | `src/game-core.js` firModel, firSearch, houseStoveMenu | Native independent ownership, actual mobile save and offline persistence | Original native implementation, 1.16 |

| 112 | Existing rare Coldwater contact Noel can join Red Pine after two actual trust actions, finite garage berth construction and a second visit within the agreed window; arrival is a timed event | `src/game-core.js` countyContactTalk, mechanicSupport, fieldSlice | Native two-stage trust, cost and timed arrival; actual mobile three-point round trip | Original native implementation, 1.17 |
| 113 | Noel is a real additional resident consuming actual shared food and water in existing breakfast order, with forecast, warnings and departure after four incomplete breakfasts | `src/game-core.js` tableOrder, noelBreakfast, noelLeave | Native five-resident accounting and departure; actual mobile five-person forecast | Original native implementation, 1.17 |
| 114 | A fully fed assigned Noel repairs only the actual ready sedan parked at Four Corners, using one spare locker scrap and checking condition, transit and saved/active infected threat | `src/game-core.js` noelPlan, noelWork | Native condition, fuel conservation, reserve and safety; actual mobile finite repair | Original native implementation, 1.17 |
| 115 | Actual garage berth and resident visuals, rest/leave controls, mechanic records and persistent physical home state | `src/game-core.js` noelAtHome, mechanicSupport, mechanicNotesMenu | Native actor and save/departure, actual mobile records and offline persistence | Original native implementation, 1.17 |

| 116 | Fit a real contact interface at the existing Four Corners relay, using two actual scrap, one fuse and 30 minutes, with bounded physical detail | `src/game-core.js` countyRelayMenu, actors | Native exact materials and time; actual mobile local breaker box fitting | Original native implementation, 1.18 |
| 117 | Existing powered workshop can call an actually known trusted contact, costing ten real game minutes, enforcing daily call limit and actual contact window, hiding and departure state | `src/game-core.js` countyRadioAllowed, countyRadioAlive, countyRadioCall | Native actual power and silent expired response; mobile successful call | Original native implementation, 1.18 |
| 118 | One extra day of an already agreed rendezvous can be requested after a successful same-day answer; no remote invitation or trade and no new supplies | `src/game-core.js` countyRadioCall | Native exact single extension and no resident/resource creation; actual mobile call and request | Original native implementation, 1.18 |
| 119 | Compact Contacts/Records interface, timestamped map summaries and bounded saved call log with no invented history or proof of route safety | `src/game-core.js` countyRadioSummary, countyRadioLogs, countyRadioMenu | Native map and bounded record persistence; actual mobile navigation and offline reload | Original native implementation, 1.18 |

| 120 | Red Pine's rooftop has a native stepped diner bonnet, bounded textured fascia, and rounded capped kitchen flue instead of the repeated generic equipment block | `src/game-core.js` townRoofline | Native distinct mesh, material and geometry budget; actual mobile isometric and third person scene | Original native geometry, 1.19 |
| 121 | Clinic has a distinctive shallow hipped roof with four real pitched planes, ridge, fascia and independent textured shading | `src/game-core.js` townRoofline | Native finite material-tagged geometry; actual mobile building view | Original native geometry, 1.19 |
| 122 | Garage's two corrugated industrial sawtooth bays add real pitched silhouette, clerestory divisions and visible seams | `src/game-core.js` townRoofline | Native distinct bounded profile; actual mobile portrait/landscape scene | Original native geometry, 1.19 |
| 123 | Relay's raised textured platform, rounded exhaust housings, rails and cable trunk provide a fourth distinctive roof profile; all profiles remain in existing static cutaway mesh with exact old collision | `src/game-core.js` townRoofline, buildings | Native 4,356 matching collision samples and unchanged RNG; actual mobile interior cutaway and offline restart | Original native geometry, 1.19 |

| 124 | Optional dry bedding fits the actual bed or sleeper sofa of a secure claimed house using two cloth, one scrap and twenty game minutes; visible fitted bedding remains local | `src/game-core.js` houseBeddingMenu, houseBedNear, firModel | Native finite fit, physical access and separate address; actual mobile fit and offline save | Original native implementation, 1.20 |
| 125 | Prepared bed grants exactly 30% faster fatigue recovery only during safe actual rest nearby, preserving hunger, thirst, time and the existing event integrator and legacy rest | `src/game-core.js` houseRestRate, fatigueAfter, advanceField | Native exact modeled fatigue/needs and nonlocal rejection; actual mobile fatigue outcome | Original native implementation, 1.20 |
| 126 | Thirty-minute prepared-bed power nap and exact conditional fatigue quote; original alarm, safety and resource requirements still apply | `src/game-core.js` alarm, timePreview, takeRest | Native quote and exact elapsed outcome, actual mobile interaction | Original native implementation, 1.20 |
| 127 | Alarm slots track actual Rhea and Noel arrivals and morning check even without older residents, using the same time-event cuts | `src/game-core.js` alarm | Native actual due slots; actual mobile alarm navigation | Original native implementation, 1.20 |

| 128 | Responsive lower-profile mobile action cluster reduces obstruction in portrait and landscape, with all original actions, full-width contextual row and at least 44px targets | `index.html` low-profile CSS, `src/game-core.js` hud | Native actual original handlers; actual narrow and landscape touch-target geometry | Original native implementation, 1.21 |
| 129 | Fixed grid positions keep every attack and dodge stable when Throw stone appears; active stance/pace surface styling gives consistent state feedback | `index.html` low-profile CSS, `src/game-core.js` hud | Actual mobile before/after geometry and stance state | Original native implementation, 1.21 |
| 130 | Explicit reversible touch-controls preference preserves Standard, defaults low profile only on county touch devices and survives offline reload while retaining legacy/keyboard actions | `src/game-core.js` lowProfileActive, toggleLowProfile, settings | Native setting and action identity; actual mobile Standard restoration and offline preference | Original native implementation, 1.21 |

| 131 | Compact preferences separate survival controls, display, sound/accessibility and device checks while preserving each existing setting handler and direct access | `src/game-core.js` settingsLayout, settings | Native all labels and handlers, actual mobile directly accessible controls | Original native implementation, 1.22 |
| 132 | Separate expandable field guide organizes movement, survival, combat controls and keyboard references rather than filling the preferences screen | `src/game-core.js` quickFieldGuide | Native all guide sections; actual mobile keyboard summary and Back | Original native implementation, 1.22 |
| 133 | Responsive settings grid and prominent contextual Back preserve title and paused navigation, existing graphics/control options and offline settings access | `index.html` settings CSS, `src/game-core.js` settings | Native contextual Back, actual mobile landscape and offline navigation | Original native implementation, 1.22 |

| 134 | Compact real community dashboard counts actual home and travelling residents and next breakfast need/shortage directly from saved state and existing forecasts | `src/game-core.js` communityDashFacts, communityMenu | Native exact five-resident accounting and non-mutation; actual mobile dashboard | Original native implementation, 1.23 |
| 135 | Named resident status, actual arrivals, breakfast records and role details occupy the Roster tab instead of crowding every screen | `src/game-core.js` communityMenu | Native all original resident statuses preserved; actual mobile roster and landscape dock | Original native implementation, 1.23 |
| 136 | Duties and Records tabs show actual assignments, conditional work check and real shared stock before their existing actions and detailed forecasts | `src/game-core.js` communityMenu | Native actual roles, records and legacy unchanged; actual mobile assignment and forecast | Original native implementation, 1.23 |

| 137 | Warm drying uses twenty actual game minutes and a faster fictional sheltered wetness rate within the existing time/weather integrator, preserving hunger, thirst and elapsed community events | `src/game-core.js` heatDryQuote, wetnessAfter, advanceField | Native exact 24-point wetness reduction, needs and original passive drying; mobile actual drying | Original native implementation, 1.24 |
| 138 | The same finite heat drying is available only at the actual quiet local stove or powered Red Pine kitchen, rejecting insufficient power and creating no fuel | `src/game-core.js` heatDryReady, houseStoveMenu, poweredKitchen | Native local and Red Pine power conservation; actual mobile both stations | Original native implementation, 1.24 |
| 139 | Dedicated Warmth tab and conditional quote show exact projected clothing wetness and normal needs, with shared state preserved on reload and legacy unaffected | `src/game-core.js` houseCookLayout, timePreview, heatDryQuote | Native quote and saved state; actual mobile navigation and offline | Original native implementation, 1.24 |

| 140 | Actual Red Hollow berry patch has a checked local approach near its existing crate, physical reach and safety requirements rather than remote inventory generation | `src/game-core.js` foragePoint, forageNear, forageMenu | Native actual collision/route, mobile physical route and action | Original native implementation, 1.25 |
| 141 | Fictional seasonal yields use the existing calendar: zero winter, one spring, three summer, two autumn, bounded by actual daily depletion and twelve-minute harvest | `src/game-core.js` forageSeason, forageLeft, forageMenu | Native all seasonal caps and exact time; mobile finite autumn harvest | Original native implementation, 1.25 |
| 142 | Unique expiring berry portion uses actual carried item ownership, finite consumption and existing two-small-portion shared meals and cold storage integration | `src/game-core.js` patterns, kitUse, smallMealFoods | Native exact expiry, finite use and half meal; actual mobile real pack item and consumption | Original native implementation, 1.25 |
| 143 | Three original physical shrubs display only the remaining ripe portions and seasonal foliage, with saved daily depletion and unchanged old county sources and legacy modes | `src/game-core.js` forageModels, forageLeft | Native saved state and legacy; actual mobile scene and offline reload | Original native geometry and simulation, 1.25 |

| 144 | Two oldest eligible carried fruit portions are selected by their real individual expiry, excluding anything spoiled or expiring before twenty-minute preservation | `src/game-core.js` fruitPreserveIds, preservePackedFruit | Native exact eligible IDs and no spoilage revival; actual mobile named ingredients | Original native implementation, 1.26 |
| 145 | One fictional sealed meal converts exactly two fruits, one actual scrap, one clean water and twenty minutes of existing heat, advancing real cooking experience | `src/game-core.js` fruitPreserveReady, preservePackedFruit | Native real input/output, time and skill, actual mobile conservation | Original native implementation, 1.26 |
| 146 | Same finite actual recipe at both physically accessible powered kitchens, named quote and saved pack result with original crop preservation and legacy rules unchanged | `src/game-core.js` houseStoveMenu, poweredKitchen | Native both stations, low-power rejection and saved state; actual mobile local and diner plus offline | Original native implementation, 1.26 |

| 147 | Resident care actions require actual living resident presence, proximity, line of sight and quiet diner, clinic or garage location, only after a recorded incomplete daily breakfast | `src/game-core.js` residentCareAccess, residentCareReady, residentCareMenu | Native exact physical and remote rejection, actual mobile Len/Rhea care | Original native implementation, 1.27 |
| 148 | Each late meal or water donation consumes one actual missing carried portion and five game minutes; already complete portions cannot be duplicated | `src/game-core.js` residentCareGift | Native exact conservation, partial donation and duplicate rejection; actual mobile handovers | Original native implementation, 1.27 |
| 149 | Completing real daily care resets that resident's actual consecutive missed streak without repeating the morning work or rewriting existing breakfast records | `src/game-core.js` residentCareGift, existing resident ledgers | Native streak rescue and no second work/morning record mutation; mobile actual shortage and reset | Original native implementation, 1.27 |
| 150 | Roster and physical specialist menus link to actual care, with bounded separate receipts, saved state and unchanged legacy rules | `src/game-core.js` residentCareRows, communityMenu, medicalSupport, mechanicSupport | Native real receipts and save, actual mobile receipt and offline reload | Original native implementation, 1.27 |

| 151 | Existing Mercy Field contact Inez can accept a real trust-based two-visit invitation after finite diner berth construction, with delayed 120-minute arrival | `src/game-core.js` countyContactTalk, pantrySupport, fieldSlice | Native actual trust/berth/arrival; mobile physical contact and invitation | Original native implementation, 1.28 |
| 152 | Sixth resident consumes actual shared breakfast after existing residents, contributes to forecast and alarm, has real missed streak, late care and departure | `src/game-core.js` inezBreakfast, tableOrder, alarm, residentCareMenu | Native exact six-person ordered accounting; actual mobile six-person forecast | Original native implementation, 1.28 |
| 153 | Assigned fully fed Inez moves one actual oldest eligible item from shared fresh shelf to shared powered cold cabinet, with capacity and privacy checks, no free food or heat | `src/game-core.js` inezPlan, inezWork | Native one real item identity, power/private rejection and no double shift; actual mobile transfer | Original native implementation, 1.28 |
| 154 | Actual diner berth and resident visual, pantry work/rest/leave/care interface and bounded saved shift records plus community dashboard/contacts integration | `src/game-core.js` pantrySupport, inezAtHome, inezNote | Native actor, saved ownership and legacy; actual mobile records and offline | Original native implementation, 1.28 |

| 155 | Optional all-resident table rotation shifts the actual eligible roster by one position per day, preserving June's existing first breakfast, default and older Len/Dee policies | `src/game-core.js` tablePriority, residentMealOrder, tableForecastMenu | Native exact existing default and two-day rotation; mobile actual selection | Original native implementation, 1.29 |
| 156 | A single shared ordered roster now drives both actual breakfast allocation and conditional forecast, including real timed arrivals and departures | `src/game-core.js` tableOrder, residentMorning | Native six-person exact allocation, membership and no duplicate meal; actual mobile successive mornings | Original native implementation, 1.29 |
| 157 | All actual breakfasts still precede optional jobs and Len's shift water ledger excludes other breakfast consumption; opt-in choice persists and legacy remains unchanged | `src/game-core.js` residentMorning, recordResidentShift | Native old table/shift regression and actual resource conservation; actual mobile offline policy | Original native implementation, 1.29 |

| 158 | Existing work-jacket infected gains layered worn pockets, seam and cuff geometry plus muted apparel palette; near and reduced far profiles remain bounded | `src/game-core.js` costume | Native distinct finite mesh profile; actual WebGL wardrobe scene | Original native geometry, 1.30 |
| 159 | Maintenance infected uses already credited CC0 modular workwear mesh for close view and original reduced distant vest accents with distinct worn palette | `src/game-core.js` costume | Native valid near/far mesh and preserved asset provenance; actual WebGL scene | Original native fitting of previously credited clothing asset, 1.30 |
| 160 | Scrub and raincoat infected have individual sleeve, blouse, pocket, collar and dropped hood details; original hero/friendly meshes remain exactly identical and physics unchanged | `src/game-core.js` costume | Native exact original hero/friendly fixture, bounded mesh, broad physics regression; actual mobile views/offline | Original native geometry, 1.30 |

| 161 | The player jacket changes shade in three actual saved clothing wetness bands while retaining the exact existing dry/soaked mesh coordinates | `src/game-core.js` heroVisualWear, visualTint, costume | Native actual wetness and exact geometry; actual mobile powered drying and visual response | Original native implementation, 1.31 |
| 162 | Real backpack and footwear condition tiers add restrained original detail and shade reflecting saved durability without changing gear or load rules | `src/game-core.js` gearWearTier, costume | Native actual worn condition; actual WebGL outfit and offline state | Original native implementation, 1.31 |
| 163 | Hero mesh appearance cache uses discrete saved state keys and bounded 36-variant retention, preventing per-frame generation and unbounded growth; legacy visuals unchanged | `src/game-core.js` person, heroBodyKeys | Native bounded cache stress test and legacy isolation; actual WebGL and offline | Original native implementation, 1.31 |

| 164 | Read-only ledger aggregates exactly recorded actual resources and individually owned items across shared, local, county, house, hidden compartment, sedan and player-placed storage; no unsearched contents revealed | `src/game-core.js` supplyLedgerRows | Native actual multi-source exact counts and non-mutation; actual mobile recorded water | Original native implementation, 1.32 |
| 165 | Compact filters and location results show actual matching quantities, distance and item/spoilage records, with a separate bounded detail screen | `src/game-core.js` supplyLedgerMatch, supplyLedgerMenu, supplyLocationMenu | Native exact aggregate and item ownership; mobile filter and location UI | Original native implementation, 1.32 |
| 166 | Actual saved storage/building entrance waypoint with checked short walking route, live sedan parking location and explicit clearing, persists through travel and offline | `src/game-core.js` markSupplyLocation, supplyWaypoint, clearSupplyBearing | Native actual entrance, moving car and persistence; mobile travel and offline waypoint | Original native implementation, 1.32 |
| 167 | Direct Map and Pack ledger links and real local record scope preserve existing transfers, travel and legacy modes; never remotely create or collect stock | `src/game-core.js` map, county, fieldPack, supplyLedgerMenu | Native no remote transfer and legacy isolation; actual mobile map navigation | Original native implementation, 1.32 |

| 168 | Optional saved pack goals use exact carried resource counters and validated minimums, with real live missing quantities and no ownership mutation | `src/game-core.js` packGoalValue, packGoalFacts, packGoalSetMenu | Native exact goals and resource non-mutation; actual mobile target setting | Original native implementation, 1.33 |
| 169 | Missing-resource goals link to the actual supply ledger filtered by that resource, displaying true known stock and carried shortfall without remotely collecting anything | `src/game-core.js` packGoalsMenu, supplyLedgerMenu | Native exact existing aggregate and filter; actual mobile known source lookup | Original native implementation, 1.33 |
| 170 | Compact Pack and ledger entry points, live completion and per-resource reset, with saved offline preferences and unchanged legacy modes | `src/game-core.js` packGoalStatus, fieldPack, packGoalsLayout | Native completion, reset and saved state; actual mobile offline | Original native implementation, 1.33 |

| 171 | Actual safely reachable placed storage can be given a bounded, sanitized personal label, optional category or removal, never remotely | `src/game-core.js` storageLabelMenu, applyStorageLabel, storageLabelAccess | Native physical and remote rejection, safe text; actual mobile label entry | Original native implementation, 1.34 |
| 172 | Muted category plate renders on the actual existing container's fitted/fallback mesh bounds rather than adding a floating marker | `src/game-core.js` storageTagPlate, storageProp | Native exact extra finite geometry, actual mobile scene | Original native detail on existing credited container assets, 1.34 |
| 173 | Actual empty container retains its label/category through pack-up and replacement with the same item ID and unchanged finite storage capacity/content | `src/game-core.js` putContainer, takeContainer, kitHint | Native exact identity, nonempty rejection and ownership; actual mobile move | Original native implementation, 1.34 |
| 174 | Named actual storage appears in the local menu, journal and supply ledger, with optional saved category and offline state; legacy stays unchanged | `src/game-core.js` groundView, cacheNotes, supplyLedgerRows | Native actual named record and saved state; actual mobile ledger/offline | Original native implementation, 1.34 |

| 175 | Existing eight named abandoned car props gain actual physical trunk proximity, one-time twelve-minute finite inspection and exact original collision | `src/game-core.js` wreckPoint, wreckNear, wreckMenu | Native actual car approach and no unsearched reveal; mobile safe physical inspection | Original native implementation, 1.35 |
| 176 | Two named trunks hold one unique actual sealed fuel can each, with finite saved ownership and no respawn or extraction mechanics | `src/game-core.js` wreckDefs, wreckMenu | Native exact one-time item; actual mobile take and saved depletion | Original native implementation, 1.35 |
| 177 | Independent eight-load abandoned trunk storage uses exact ordinary resource transfers, respecting scrap weight and saved location, no remote access | `src/game-core.js` wreckLoad, wreckMenu | Native exact capacity and transfers; mobile capacity rejection and transfer | Original native implementation, 1.35 |
| 178 | Actual inspected trunk stock enters known-only supply ledger and physical waypoint, remaining fuel has a scene prop, and depletion persists while existing car collision/legacy remain unchanged | `src/game-core.js` supplyLedgerRows, actors, wreckMenu | Native known ledger and persistence; actual mobile waypoint and offline | Original native implementation and existing credited props, 1.35 |

| 179 | Actual road quote adds symmetric same-route return reserve from real fuel, wear and unchanged cargo with conditional one-way warning; original departure permission unchanged | `src/game-core.js` vehicleReturnQuote, vehicleRoadMenu, vehicleRoadConfirm | Native exact reserve and allowed one-way; actual mobile conditional quote | Original native implementation, 1.36 |
| 180 | Each completed actual sedan drive records actual route, elapsed time, cargo, fuel range used, condition wear and cumulative distance, with no inferred prior mileage | `src/game-core.js` recordVehicleTrip, vehicleDrive | Native exact two actual drives, stale quote regression; actual mobile two trips | Original native implementation, 1.36 |
| 181 | Bounded sixteen-trip Road notebook and real cumulative recorded distance persist separately from existing vehicle state, no history generated by walking or old saves | `src/game-core.js` vehicleTripRows, vehicleRecordedDistance, vehicleLogMenu | Native bound, actual saved ownership and legacy; mobile offline log | Original native implementation, 1.36 |

| 182 | One actual finite relay flashlight and two actual spare local batteries are recovered through existing furniture, with unique saved item ownership | `src/game-core.js` flashlightFindRows, patterns | Native physical finite finds; actual mobile relay/clinic discovery | Original native implementation and existing credited flashlight prop, 1.37 |
| 183 | Actual carried light has finite 120-minute charge integrated at exact field cuts, automatic expiry/drop, one real five-minute battery replacement, no new charge generation | `src/game-core.js` flashlightCharge, flashlightStep, replaceFlashBattery | Native exact time/depletion/replacement and saved lamp; actual mobile charge | Original native implementation, 1.37 |
| 184 | Directional local WebGL illumination follows actual facing, samples three existing obstruction rays and clips bounded cone with no extra render pass | `src/game-core.js` fragment shader, flashlightRayRange, flashlightVisual | Native finite ranges and unchanged original logic; actual mobile night visual and WebGL | Original native rendering, 1.37 |
| 185 | Lit player is more visible to infected only in actual sandbox darkness; existing unlit perception, legacy, actual remaining charge controls and offline persistence remain intact | `src/game-core.js` infectedSightRange, toggleFlashlight, fieldPack, hud | Native exact stealth tradeoff and legacy; actual mobile on/off/charge save | Original native implementation, 1.37 |

| 186 | Actual carried flashlight adds a direct conditional HUD switch and keyboard L using the original finite on/off action, without consuming extra time or modifying original combat handlers | `src/game-core.js` quickLampToggle, hud, onkeydown | Native actual carried-only action and keyboard; actual mobile switch | Original native implementation, 1.38 |
| 187 | Direct light control displays true remaining charge and on-state; disabled when empty and absent when dropped, sharing the actual saved light owner | `src/game-core.js` hud, flashlightPackId, activeFlashlight | Native exact finite empty/dropped state; mobile actual depletion and offline | Original native implementation, 1.38 |
| 188 | Small accessible conditional switch preserves existing combat layout and 44px targets in narrow portrait/landscape; legacy interface and survivors without lamp unchanged | `index.html` quickLamp styling, `src/game-core.js` hud | Native stable action IDs and legacy isolation; actual mobile responsive bounds | Original native implementation, 1.38 |

| 189 | Optional fictional lamp charging bench fits at actual Red Pine workshop using two scrap, one fuse and twenty-five minutes, with visible installed detail | `src/game-core.js` lampChargerMenu, dinerProps | Native finite materials/time; actual mobile fit | Original native implementation, 1.39 |
| 190 | Actual fully discharged carried flashlight can be recharged to its existing 120-minute capacity using exactly forty-five game minutes of existing generator power, leaving lamp off | `src/game-core.js` lampRechargeReady, lampRechargeQuote | Native exact time/charge/power and insufficient rejection; mobile actual recharge | Original native implementation, 1.39 |
| 191 | Local charger quote, saved bench and actual spare battery ownership preserve existing workshop/cold storage clocks and legacy behavior, no created fuel or batteries | `src/game-core.js` lampChargerMenu, timePreview | Native physical/remote guard, saved ownership; actual mobile offline | Original native implementation, 1.39 |

| 192 | Actual local stove heat interval drives two independent warm light sources bounded by each existing physical Fir Street house footprint, without new draw pass | `src/game-core.js` homeHeatInfo, fragment shader | Native actual two-address state; actual mobile warm WebGL view | Original native rendering, 1.40 |
| 193 | Small actual lit burner detail and intensity fade reflect exact remaining finite heat, not a decorative permanent lamp | `src/game-core.js` homeHeatModels, homeHeatInfo | Native exact taper/expiry; actual mobile stove on/off | Original native geometry/rendering, 1.40 |
| 194 | Warm light remains derived from saved actual local heat, including real expiry/stop and former claims; no new fuel or gameplay changes, legacy unchanged | `src/game-core.js` homeHeatInfo, frame | Native exact separate-address state and reload; actual mobile offline heat/expiry | Original native implementation, 1.40 |


| 195 | Actual 17 Fir Street cellar gets a fit-able private shelf for two scrap and twenty minutes, located at west wall with collision and actual local access | `src/game-core.js` cellarShelfMenu, cellarCell | Native actual construction cost/collision; actual mobile cellar descent and fit | Original native implementation and geometry, 1.41 |
| 196 | Six-load private shelf transfers only actual apples and pears with 75% running freshness clock until actual expiry, no power or breakfast sharing | `src/game-core.js` cellarShelfStep, cellarShelfMenu | Native exact elapsed expiry, exclusion, capacity and stale access; actual mobile transfer | Original native implementation, 1.41 |
| 197 | Local take/store tabs, actual saved private shelf ownership when moving, no spoofed stock in known supply ledger and no legacy changes | `src/game-core.js` cellarShelfMenu, supplyLedgerRows | Native independent ownership and known ledger; actual mobile offline ownership | Original native implementation, 1.41 |


| 198 | Conditional individual temporary cloth wrap action requires actual carried cloth, five game minutes and quiet surroundings, stops existing wound bleeding temporarily without healing it | `src/game-core.js` fieldWrap, fieldWrapReady | Native exact cloth/time/HP/infection; actual mobile application | Original native implementation, 1.42 |
| 199 | Independent ninety-minute wrap expiry segments actual elapsed blood-loss clock and prospective route/rest quote precisely, including multiple wounds and already expired wraps | `src/game-core.js` bloodForecast, wrapLeft, openBleeding | Native exact two-expiry calculation and preview; actual mobile timer | Original native implementation, 1.42 |
| 200 | Condition screen distinguishes controlled bleeding, real remaining minutes and original dressings, preserving per-wound state after treatment, reload and succession with legacy unchanged | `src/game-core.js` firstAid, wounds, dress, bloodHint | Native alignment/legacy/reload; actual mobile condition and offline | Original native implementation, 1.42 |


| 201 | County isometric view smoothly eases towards actual occupied interior or underground areas, stronger narrow portrait framing and original outdoor distance | `src/game-core.js` indoorFocusTarget, indoorFocusStep, frame | Native exact targets/smoothing; actual mobile changed scale, orientation | Original native implementation, 1.43 |
| 202 | Saved optional Camera indoor focus toggle and bounded actual camera zoom preserve manual base scale, legacy and third-person control | `src/game-core.js` indoorFocusToggle, isoZoomFor, settings | Native original zoom/preference; actual mobile offline preference | Original native implementation, 1.43 |
| 203 | Actual county underground cutaway has a dark muted subterranean background instead of simulated surface sky; layout, movement and original lighting remain actual | `src/game-core.js` frame backdrop | Actual mobile WebGL clear color and local screenshot, native legacy regression | Original native rendering, 1.43 |


| 204 | Food clock direct Items tab entry gives actual carried ready-to-eat, cooking-required and spoiled groups in real expiry order, separate from sealed meals and storage | `src/game-core.js` foodClockRows, foodClockMenu | Native exact sorting and ownership; actual mobile pack tabs | Original native implementation, 1.44 |
| 205 | Explicit Eat next uses earliest eligible real portion without touching the emergency belt, raw fish or unavailable items; raw info links only actual local cooking stations | `src/game-core.js` foodClockEat, foodClockRawInfo | Native exact consumption/ownership and remote guard; actual mobile eat and cook access | Original native implementation, 1.44 |
| 206 | Explicit confirmation for actual spoiled carried portions removes only the exact unchanged expired records and cleans slots, preserving fresh/stored food and reload | `src/game-core.js` foodClockDiscardQuote, foodClockDiscard | Native exact stale rejection and save; actual mobile quote/action/offline | Original native implementation, 1.44 |


| 207 | Actual local shared locker adds direct optional batch filling of existing pack goals, limited by actual normal capacity including double scrap weight | `src/game-core.js` restockQuote, restockMenu | Native exact capacity/priority; actual mobile locker action | Original native implementation, 1.45 |
| 208 | Restock calculation preserves actual predicted next breakfast tins/bottles and optional water/scrap work reserves, prioritising survival and moving only real surplus | `src/game-core.js` restockQuote, tableForecast | Native exact forecast reserve; actual mobile protected breakfast | Original native implementation, 1.45 |
| 209 | Explicit exact before/after quote rejects stale stock/goal/reserve/load and remote access, leaves all manual stock actions and saved ownership intact | `src/game-core.js` restockCommit, restockMenu | Native stale/remote and save; actual mobile stale quote and offline | Original native implementation, 1.45 |


| 210 | Actual player temporary wound wraps add localized original rigged cloth geometry at the corresponding existing forearm, lower leg or torso region | `src/game-core.js` heroWrapMask, costume | Native original mesh and actual mask; actual mobile active wound visual | Original native geometry, 1.46 |
| 211 | Distinct actual active versus expired wrap colour and standard dressing removal update the existing bounded character mesh cache from saved wound state, no extra injury rules | `src/game-core.js` wrapColour, person | Native exact expiry/dressing mask and legacy; actual mobile expiry and dressing | Original native rendering, 1.46 |
| 212 | Individual actual apples and pears occupy the fitted cellar shelf as rounded scene props, dull spoiled state and immediate removal, no objects from unrelated stock | `src/game-core.js` cellarFruitVisuals, cellarFruitModels | Native exact individual ownership/scene guard; actual mobile mesh and offline | Original native geometry, 1.46 |


| 213 | Known private Fir Street addresses stay registered after changing actual claims, current claimed shelter first; unknown homes and unsearched stock are not revealed | `src/game-core.js` knownShelterRows, houseMenu | Native exact known-only history; actual mobile known register | Original native implementation, 1.47 |
| 214 | Read-only individual shelter record shows real barrier condition, known searched furniture load, actual fitted bed/worktable/stove/collector and independent cellar fruit storage | `src/game-core.js` shelterRegisterDetail, knownShelterRows | Native actual recorded stocks and finite heat; actual mobile details | Original native implementation, 1.47 |
| 215 | Map, county routes and journal link to shelter register and dedicated saved physical approach compass, existing arrival clearing and original local shelter restrictions | `src/game-core.js` markShelter, supplyWaypoint, frame | Native saved route and unchanged claim; actual mobile map access and offline waypoint | Original native implementation, 1.47 |


| 216 | Local searched Fir Street furniture offers explicit store-surplus batch for active actual carried goals, heavy scrap first and correct furniture/gear capacity | `src/game-core.js` firGoalQuote, firGoalMenu | Native exact weight and goals; actual mobile outpost storage | Original native implementation, 1.48 |
| 217 | Independent reciprocal refill transfers actual ordinary private stock into missing active pack goals, water first and bounded carry capacity without touching gear | `src/game-core.js` firGoalQuote, firGoalCommit | Native exact private refill, existing individual gear; actual mobile transfer | Original native implementation, 1.48 |
| 218 | Exact before/after quote rejects stale resources, goals, load and remote access, updates physical movable furniture surface and persists exact ownership | `src/game-core.js` firGoalAccess, firGoalCommit | Native stale/remote/revision/reload; actual mobile stale quote and offline | Original native implementation, 1.48 |


| 219 | June can select actual inspected nonempty abandoned trunks from the existing county collection menu, no unsearched cars or individual fuel/gear | `src/game-core.js` countyCourierMenu, wreckCourierItems | Native actual known source and carry eligibility; actual mobile request | Original native implementation, 1.49 |
| 220 | Actual one daily trunk collection spends genuine spare ration, computes travel and actor approach from real trunk point, collects finite actual stock only at midpoint | `src/game-core.js` wreckCourierQuote, meetJune, fieldSlice | Native exact costs and midpoint; actual mobile real stock change | Original native implementation, 1.49 |
| 221 | Trunk source and actual collected ownership persist through return and reload, preserving sealed fuel, existing county fixture collection, danger and legacy | `src/game-core.js` fieldSlice, talkJune, runStatus | Native actual delayed delivery and legacy; actual mobile offline return | Original native implementation, 1.49 |


| 222 | Actual safe local encounter with June after a county fixture or trunk pickup offers one real collected unit if more than one remains, last reserved for Red Pine | `src/game-core.js` collectionHandoffReady, talkJune | Native actual local encounter and last-unit guard; actual mobile handoff | Original native implementation, 1.50 |
| 223 | Exact one-time custody change reduces actual later locker delivery, rejects pre-pickup/remote/duplicate and preserves original collection clocks | `src/game-core.js` collectionHandoff, fieldSlice | Native exact finite conservation and saved state; actual mobile delivery | Original native implementation, 1.50 |
| 224 | Collection notebook tracks actual active requested/collected/handed/cargo and last twelve completed source, recorded cost, delivered and player handoff receipts | `src/game-core.js` collectionNotebook, recordCollection | Native exact receipt/legacy/reload; actual mobile notebook and offline | Original native implementation, 1.50 |


| 225 | Deterministic bounded recent-game-weather moisture memory keeps surfaces damp after a shower and reconstructs from the clock across travel/reload | `src/game-core.js` groundMoistureAt, groundMoisture | Native exact deterministic bounded retention; actual mobile offline | Original native implementation, 1.51 |
| 226 | Actual existing world-space asphalt, worn wheel paths, local puddles and lamp reflections respond to retained moisture; splashes remain current-rain-only and legacy shader remains unchanged | `src/game-core.js` fragment shader, frame | Actual mobile WebGL uniforms and visual comparison, native regression | Original native shader, 1.51 |
| 227 | Existing infected tread sound uses same actual dampness, excludes roofed rooms and cellars, and existing weather readout exposes qualitative surface state | `src/game-core.js` wetSurfaceStep, nutritionMenu | Native actual shelter distinction; actual mobile weather display | Original native implementation, 1.51 |


| 228 | Actual current heavy county rain reduces infected outdoor movement-hearing radius by a bounded amount, using both actual actor positions | `src/game-core.js` movementHearingRange, rainMaskAt, infected | Native actual infected alert comparison; actual mobile browser simulation | Original native implementation, 1.52 |
| 229 | Dry and roofed movement hearing, direct sight, immediate crouch proximity and original discrete noise events remain unchanged despite rain masking | `src/game-core.js` rainCoveredPoint, infected | Native actual dry and direct sight and indoor guards; actual mobile browser | Original native implementation, 1.52 |
| 230 | Existing weather report explains actual current heavy-rain acoustic cover without adding HUD clutter, tied to existing clock and reload | `src/game-core.js` nutritionMenu | Native actual conditional hint and legacy; actual mobile weather display/offline | Original native implementation, 1.52 |


| 231 | Persistent sandbox cold exposure uses actual game ambient temperature, clothing wetness and protection with exact fixed weather-slot threshold crossing integration | `src/game-core.js` thermalAfter, outdoorWetRate, fieldSlice | Native exact split clock and wool cap impact; actual mobile elapsed cold | Original native implementation, 1.53 |
| 232 | Accumulated cold strain recovers gradually in shelter, at rest or actual warm drying, with bounded movement/stamina penalties combined with existing need limits | `src/game-core.js` needLimits, thermalAfter | Native exact rates and caps; actual mobile recovery | Original native implementation, 1.53 |
| 233 | Existing time quote and actual condition/weather readouts display predicted cold strain and stamina limitation, saved independently and cleared at succession, legacy unaffected | `src/game-core.js` timePreview, coldStrainHint, nutritionMenu | Native actual forecast/legacy and saved state; actual mobile offline | Original native implementation, 1.53 |


| 234 | Actual newly cooked fish and hot-pot portions have finite separate forty-five-minute warmth clocks, existing ingredients, output and freshness unchanged | `src/game-core.js` prepareHotPotAt, cookFish, warmFoodLeft | Native actual recipe and expiry; actual mobile physical shelter cooking | Original native implementation, 1.54 |
| 235 | Actual eating of still-warm carried portion eases bounded fictional cold strain by up to eight points, cooled leftovers grant no extra warmth or healing | `src/game-core.js` warmMealEffect, kitUse | Native actual consumption and finite relief; actual mobile warm/cool consumption | Original native implementation, 1.54 |
| 236 | Actual item and Food Clock warmth readout, elapsed cooling and chilled cabinet storage, saved individual warmth and legacy isolation | `src/game-core.js` kitHint, kitMove, warmFoodLeft | Native actual cold cabinet and offline state; actual mobile food clock | Original native implementation, 1.54 |


| 237 | Actual proposed exposed routes display integrated wetting and heavier-rain minutes across existing exact quarter-hour weather slots, including partial intervals | `src/game-core.js` routeWeatherWindow, timePreview | Native exact interval and exposed/protected route distinction; actual mobile quote | Original native implementation, 1.55 |
| 238 | Standalone three-hour weather window compares actual outdoor versus ordinary shelter clothing wetness and cold strain projections with current gear | `src/game-core.js` weatherWindowRows, weatherOutlookMenu | Native actual predictions equal elapsed clock; actual mobile view | Original native implementation, 1.55 |
| 239 | Direct existing weather panel entry exposes read-only time outlook without spending time or supplies; actual conditions persist offline and legacy remains unchanged | `src/game-core.js` nutritionMenu, weatherOutlookMenu | Native no clock change and legacy; actual mobile offline | Original native implementation, 1.55 |


| 240 | Actual existing finite local stove heat in a sealed occupied Fir Street house improves cold-strain recovery only while physically present | `src/game-core.js` shelterHeatUntil, thermalAfter | Native actual local heat and exact recovery; actual mobile shelter state | Original native implementation, 1.56 |
| 241 | Long actions/rest integrate exact real stove expiry into heated then ordinary recovery, separate address and open barriers preserve existing local ownership and ordinary clothing drying | `src/game-core.js` thermalAfter, fieldSlice | Native exact expiry and independent barriers; actual mobile recovery | Original native implementation, 1.56 |
| 242 | Existing weather report and time quote display actual warm sealed shelter minutes and projected recovery, persisted heat and cold strain without new fuel or legacy changes | `src/game-core.js` nutritionMenu, timePreview | Native exact forecast and reload; actual mobile offline | Original native implementation, 1.56 |


| 243 | Actual Signal Hill service hut adds original shallow relay wall locker with one finite fuse, stable independent physical search and saved stock | `src/game-core.js` countyRooms, countyWallLocker, countyRoomFocus | Native actual reach and finite stock; actual mobile search | Original native geometry and implementation, 1.57 |
| 244 | Actual Mercy Field aid station and Coldwater boathouse add distinct shallow emergency/boathouse wall lockers with real finite dressing and clean water, actual visible depletion | `src/game-core.js` countyRooms, countyWallLocker, countySurfaceItems | Native actual independent reach and saved depletion; actual mobile physical search | Original native geometry and implementation, 1.57 |
| 245 | Extra fixtures use stable noncolliding search IDs, four-load ordinary storage and known-only room/supply records, preserving existing original fixture IDs, collision and legacy | `src/game-core.js` countyFixtureCapacity, countyRoomRecord, countyRoomFocus | Native exact identity/known stock and legacy; actual mobile offline | Original native implementation, 1.57 |


| 246 | Actual quiet roofed county refuge can fit a roadside cot from two real carried cloth, one scrap and twenty-five game minutes near the left wall, preserving original local door/needs checks | `src/game-core.js` countyCotFitReady, countyCotFit | Native exact actual materials/time; actual mobile regional fitting | Original native implementation, 1.58 |
| 247 | Fitted roadside cot adds actual local cot geometry/collision only after construction, independent regional ownership and known building record, no permanent claim | `src/game-core.js` drawCountyRoom, countyRoomRecord | Native physical collision/known state and save; actual mobile WebGL | Original native geometry, 1.58 |
| 248 | Original county rest near an actual fitted cot recovers fatigue 25% faster at same elapsed time/needs, with exact quote, actual local/roof/danger guards and offline legacy isolation | `src/game-core.js` countyCotRate, countyRoomMenu | Native actual rest rate and remote/ruined roof guard; actual mobile rest/offline | Original native implementation, 1.58 |


| 249 | Actual secured roofed county room can fit a shallow right-wall roadside collector with two scrap, one cloth and twenty-five game minutes, preserving existing collision | `src/game-core.js` countyWaterMenu, countyWaterAccess | Native actual local finite fitting; actual mobile regional construction | Original native implementation, 1.59 |
| 250 | Each actual fitted collector catches one untreated portion per existing rain event up to three, independent regional reserve, actual visible fill and known county record | `src/game-core.js` collectCountyRain, drawCountyRoom, countyRoomRecord | Native exact independent event/capacity; actual mobile rain state | Original native implementation, 1.59 |
| 251 | Local five-minute draw moves one real reserve portion into an actual carried untreated item, never automatically clean water; saved stock and original legacy preserved | `src/game-core.js` countyWaterMenu, countyWaterCount | Native actual ownership and reload; actual mobile draw and offline | Original native implementation, 1.59 |


| 252 | Actual fitted regional collector may fit an independent three-charge fictional filter with one carried scrap, one cloth and twenty-five game minutes, visible attached hardware | `src/game-core.js` countyFilterLeft, countyWaterMenu, drawCountyRoom | Native actual fitting and charge; actual mobile regional construction | Original native implementation and geometry, 1.60 |
| 253 | Actual local treatment converts one existing stored or carried untreated portion to one clean water counter, spending one real charge and fifteen minutes | `src/game-core.js` countyWaterMenu | Native exact stored/carried conservation; actual mobile treatment | Original native implementation, 1.60 |
| 254 | Exhausted filter cannot treat, actual cloth and time service restores charges only, local Collect/Treat/Projects tabs and ready/exhausted visual state save independently | `src/game-core.js` countyWaterMenu, countyRoomRecord, drawCountyRoom | Native finite charge/service and reload; actual mobile offline | Original native implementation, 1.60 |


| 255 | Existing shelter register separates known private homes and actually explored roofed regional refuges into touch tabs, developed refuges first | `src/game-core.js` knownRegionalShelters, shelterRegisterMenu | Native known-only regional sorting; actual mobile tabs | Original native implementation, 1.61 |
| 256 | Actual regional details expose recorded door, searched fixture load, fitted cot, finite rain reserve and filter charges without unsearched stock or assumed safety | `src/game-core.js` knownRegionalShelters, regionalShelterDetail | Native exact actual project/stock record; actual mobile detail | Original native implementation, 1.61 |
| 257 | Known regional refuge detail marks existing real building entrance and saves actual waypoint, leaves private claim and all physical operation restrictions unchanged | `src/game-core.js` regionalShelterDetail, markCountyRoom | Native actual marker/claim and reload; actual mobile offline | Original native implementation, 1.61 |


| 258 | Nearby actual isometric county interiors cut down only foreground walls to reveal actual furniture, new wall lockers and regional projects | `src/game-core.js` drawCountyRoom, stream | Native physical visual state selection; actual mobile WebGL screenshot | Original native rendering, 1.62 |
| 259 | Matching cutaway trim and normal third-person geometry restore when switching view or district, both intact and ruined rooms using existing bounded streamed rebuild | `src/game-core.js` countyRevealSite, stream | Native exact camera/district rebuild; actual mobile view switch | Original native implementation, 1.62 |
| 260 | Actual collision blocks and local pathing remain identical across visual cutaway, original distant and legacy scenes unchanged, camera preference persists offline | `src/game-core.js` drawCountyRoom, stream | Native identical block comparison; actual mobile offline and visual state | Original native implementation, 1.62 |


| 261 | Orchard packing shed, Nine Pines forester hut and Coldwater boathouse have distinct locally authored pitched roof silhouettes, ridge trim and site-specific detail | `src/game-core.js` countyRoofline | Native unique shape/height; actual mobile exterior screenshots | Original native geometry, 1.63 |
| 262 | Signal Hill service hut gains sloping corrugated utility roof and Mercy Field aid station a shallow hipped roof, preserving actual intact room shell | `src/game-core.js` countyRoofline, countyRoofStyle | Native actual distinct geometry; actual mobile exterior render | Original native geometry, 1.63 |
| 263 | Existing intact county exterior roof geometry transitions back to genuine local room cutaway, identical collision blocks and original ruined/legacy scenes | `src/game-core.js` drawCountyRoom, countyRoofline | Native exact blocks and reveal; actual mobile WebGL and offline | Original native implementation, 1.63 |


| 264 | Actual Orchard, Ash Freight and Coldwater rooms have independent physical side service hatch opening with default sealed old saves and unchanged original shell outside the gap | `src/game-core.js` countyHatchPoint, drawCountyRoom | Native actual gap/closed collision and stable sites; actual mobile crossing | Original native geometry and implementation, 1.64 |
| 265 | Actual local inside opening, safe clear exterior closure, observed infected damage and two-scrap thirty-minute physical restoration | `src/game-core.js` countyHatchMenu, countyHatchBreach | Native exact observed breach and repair; actual mobile action | Original native implementation, 1.64 |
| 266 | Actual open/broken side hatch condition prevents secure regional shelter actions, known register reflects state and independent save preserves original door/legacy | `src/game-core.js` countyRestReason, countyRoomRecord, countyHatchState | Native actual closure/rest and saved independent state; actual mobile offline | Original native implementation, 1.64 |


| 267 | Five actual original roofed county noticeboards have unique original location-specific fragments, physically reachable from inside quiet rooms | `src/game-core.js` countyNoticeDefs, drawCountyRoom, countyNoticeFocus | Native physical discovery and actual unseen note; actual mobile read | Original authored narrative and geometry, 1.65 |
| 268 | Reading physical notice once spends five real game minutes and records a reported location only, never fabricates or exposes unsearched stock, rejects remote access | `src/game-core.js` countyNoticeMenu, countyRoomRecord | Native exact one-time time and map rumor; actual mobile known-only discovery | Original native implementation, 1.65 |
| 269 | Recovered original notes appear in actual field journal and existing searchable notebook, optional reported entrance compass persists offline without forced quests | `src/game-core.js` countyNoticesMenu, notebookEntries, fieldNotes | Native recovered record, saved state; actual mobile journal/route | Original native implementation, 1.65 |


| 270 | Actual rare county contact records when its witnessed infected danger passes, preserving original scared/retreat/departure and encounter window | `src/game-core.js` countyContactStep, contactReassuranceReady | Native actual observed and cleared danger; actual mobile contact simulation | Original native implementation, 1.66 |
| 271 | Explicit local quiet five-minute reassurance after real recent danger grants one bounded trust point once, rejects remote/duplicate/unsafe, no generated supplies | `src/game-core.js` reassureCountyContact, countyContactTalk | Native exact time/trust/stock; actual mobile interaction | Original native implementation, 1.66 |
| 272 | Four distinct original contextual replies reflect actual past reassurance and persist with existing rare contact relationship/recruitment state, legacy unaffected | `src/game-core.js` contactReassuranceLines, countyContactTalk | Native actual reply and save; actual mobile offline trust | Original native narrative, 1.66 |


| 273 | Eight actual county interiors are visually individualized with original role-specific stationary wall details tied to each site's use | `src/game-core.js` countyIdentity | Native eight finite distinct meshes; actual mobile interior screenshots | Original native geometry, 1.67 |
| 274 | Intact county building facades receive site-specific framed opaque windows and fixed shutter details, respecting original cutaway views | `src/game-core.js` countyIdentity, drawCountyRoom | Native exterior mesh differences; actual mobile view transition | Original native geometry, 1.67 |
| 275 | Fixed detail uses existing wall strip without extra objects, storage, supplies or collision, preserving native streamed scene/legacy and offline state | `src/game-core.js` countyIdentity | Native no generated actual stock; actual mobile WebGL/offline | Original native implementation, 1.67 |


| 276 | Existing proven pack-goal batch quote is reused by each actual searched regional fixture with its own ordinary capacity, preserving private furniture behavior | `src/game-core.js` goalTransferQuote, countyGoalQuote | Native original Fir regression and county capacity; actual mobile quote | Original native implementation, 1.68 |
| 277 | Explicit local regional store surplus or refill enabled pack goals moves only actual known ordinary stock, preserving individual equipment and unrelated categories | `src/game-core.js` countyGoalMenu, countyGoalCommit | Native exact two-direction conservation; actual mobile transfer | Original native implementation, 1.68 |
| 278 | Real quiet fixture access and exact before/after stale quote rejection, visible surface stock refresh and independent local save preserve regional logistics | `src/game-core.js` countyGoalAccess, countyGoalCommit | Native stale/remote/save; actual mobile offline | Original native implementation, 1.68 |


| 279 | Actual local Rhea work priority allows configurable shared dressing target 1/3/5/8, preserving original one-shift actual donated cloth and spare water cost | `src/game-core.js` specialistOrderMenu, rheaWork | Native exact default/selection/cost; actual mobile support role | Original native implementation, 1.69 |
| 280 | Actual local Noel work priority chooses parked sedan repair threshold 25/50/75, retaining actual safety, one shift and protected spare scrap rules | `src/game-core.js` specialistOrder, noelPlan, noelWork | Native exact threshold and real condition/cost; actual mobile mechanic | Original native implementation, 1.69 |
| 281 | Actual Inez local pantry priority can prefer complete meals or small food before earliest expiry fallback, preserving existing shared stock/power/space, original defaults and saved per-resident policy | `src/game-core.js` inezPlan, specialistOrderAccess | Native exact selection and save; actual mobile support/offline | Original native implementation, 1.69 |

| 282 | Four muted additional actual playable jacket palettes, with original three indices and equipped torso override intact | `src/game-core.js` create, paint, costume | Native actual mesh colour and saved choice; mobile setup and offline reload | Original native implementation, 1.70 |
| 283 | Five actual playable face complexions across close and distant mesh, with wardrobe caches keyed on the chosen tone and old defaults | `src/game-core.js` heroAppearance, costume, person | Native actual face geometry palettes; mobile choice and save | Original native implementation, 1.70 |
| 284 | Selectable actual casual cap, no cap or olive cap, preserving equipped wool cap priority and no stat advantage | `src/game-core.js` heroAppearance, costume, create | Native actual face mesh geometry and colour; mobile selection and save | Original native implementation, 1.70 |

| 285 | Original irregular textured gravel and leaf verge patch meshes replace perfectly uniform roadside edges, using only already credited materials | `src/game-core.js` countyWornPatch, countyRoadDetails | Native bounded deterministic geometry and actual mobile WebGL | Original native implementation, 1.71 |
| 286 | Original clustered roadside grasses and seed heads follow county margins rather than uniform scattering, keep crossroads clear and retain native streamed vertex budget | `src/game-core.js` countyRoadDetails, drawCountyRoadDetails | Native actual bounds, RNG and collision invariants; actual mobile WebGL | Original native implementation, 1.71 |
| 287 | Original worn asphalt repair patches and regional foundation growth visibly age actual locations while preserving entrance and hatch clearance | `src/game-core.js` countyFoundationGrowth, drawCountyFoundationGrowth, countyWornPatch | Native deterministic paths and true geometry; actual mobile outdoor render | Original native implementation, 1.71 |

| 288 | Actual pack cards and equipment slots route back to their source section; detailed inventory keeps original category after actual equipping and using items | `src/game-core.js` packItemRows, packSlotRows, itemMenu, stackMenu | Native actual menu routes and real mobile card/back flow | Original native implementation, 1.72 |
| 289 | Actual per-tab pack scroll memory restores location after switching sections or inspecting item while preserving filter; fresh HUD opening has clean state | `src/game-core.js` capturePackScroll, restorePackScroll, selectPanelTab | Native session ownership and actual mobile scroll/tab restoration | Original native implementation, 1.72 |
| 290 | One-tap clear filters resets both live search query and category and restores current actual item counts, with accessible visible button only if active | `src/game-core.js` attachPackFilter; `index.html` | Native markup and actual mobile filtering and ownership | Original native implementation, 1.72 |

| 291 | Actual local repair of damaged South Mill, Ash Freight and Red Hollow roofs with 3 scrap, 1 fuse, 2 cloth and 60 elapsed game minutes; stale and dangerous quotes rejected | `src/game-core.js` countyRoofRepairReason, countyRoofRepairQuote | Native exact actual cost/time and local safety; mobile real project | Original native implementation, 1.73 |
| 292 | Repaired roofs have original visible patchwork mesh and actual weather cover, safely unlock existing local shelter rest, cot and rain collector projects; no collision or free supplies | `src/game-core.js` countyRoomAt, countyRoofline, countyWeatherCovered | Native roof geometry and real coverage; mobile outdoor render and rest gate | Original native implementation, 1.73 |
| 293 | Repaired explored buildings independently persist, appear as patched on the actual room record and become eligible for regional refuge register | `src/game-core.js` countyRoomRecord, countyRoomAt, knownRegionalShelters | Native old save and independent state; actual mobile offline reload | Original native implementation, 1.73 |

| 294 | Original role-specific visible woven floor runners, clinic mat and boathouse tread in actual enterable rooms, no new collision | `src/game-core.js` countyRoomFinish | Native bounded mesh/material data and actual mobile interior view | Original native implementation, 1.74 |
| 295 | Original weathered industrial service-lane floor markings distinguish Signal Hill, South Mill and Ash Freight while leaving real work fixture access unchanged | `src/game-core.js` countyRoomFinish | Native actual visual variant and physical route bounds; mobile rendering | Original native implementation, 1.74 |
| 296 | Original threshold mats, localized scuffed floor material polygons and room-specific wall-floor trim, preserving exact door and hatch collision | `src/game-core.js` countyRoomFinish, countyWornPatch | Native actual finite low profile geometry, no supply/seed changes; mobile offline persistence | Original native implementation, 1.74 |

| 297 | Actual phone-first compact setup groups required inputs, keeps start/back actions visible while independently scrolling the form | `src/game-core.js` create; `index.html` setup-form | Native actual setup markup and mobile portrait/landscape action visibility | Original native implementation, 1.75 |
| 298 | Actual optional appearance and help controls collapse without losing choices, and all draft fields persist when returning from confirmation | `src/game-core.js` captureSetup, create | Native saved draft and actual mobile interaction | Original native implementation, 1.75 |
| 299 | Explicit same-mode save replacement confirmation names actual existing survivor and rechecks if saved data changed, protects other modes and allows cancellation without mutation | `src/game-core.js` beginSetup, start | Native exact checkpoint preservation, actual mobile cancellation and explicit overwrite, offline | Original native implementation, 1.75 |

| 300 | Actual county center and edge markings terminate at the real crossing road width, correcting overlapping lines without changing legacy road geometry | `src/game-core.js` countyJunctionMarkings, drawCountyJunction | Native exact clipped geometry; actual mobile visible crossing | Original native implementation, 1.76 |
| 301 | Original painted stop markers fit only inbound lane halves where approaches meet actual main roads, independent of departing lanes | `src/game-core.js` countyJunctionMarkings | Native road type and lane rules; actual mobile road rendering | Original native implementation, 1.76 |
| 302 | Original low-vertex weathered three-dimensional octagonal crossing signs with readable face and reverse, outside existing lane footprint, without new collisions or generated items | `src/game-core.js` countyStopSign | Native finite mesh and preserved RNG; actual mobile streamed render | Original native implementation, 1.76 |

| 303 | Actual local regional road cooking station project fits from a secured roofed room, uses 2 scrap/1 fuse/25 minutes, rejects occupied footprint and has genuine collision | `src/game-core.js` countyStoveMenu, countyStovePoint, drawCountyRoom | Native cost, locality and occupancy; actual mobile fit | Original native implementation, 1.77 |
| 304 | Actual independent saved road stove uses one sealed game fuel can for 90 elapsed minutes, gives warmth only in secured rooms and shows real active burner that expires while away | `src/game-core.js` countyStoveLeft, shelterHeatUntil, homeHeatModels | Native finite fuel and heat/security; actual mobile visual and save | Original native implementation, 1.77 |
| 305 | Actual fish, hot-pot, preserved fruit and clothing-dry recipes reuse the proven finite heat and materials in regional refuges; remote/stale work rejected | `src/game-core.js` countyStoveMenu, cookFish, prepareHotPotAt, heatDryQuote | Native food and resource conservation, actual mobile cook and offline progress | Original native implementation, 1.77 |

| 306 | Actual two-, four- or six-hour sleep at the physically fitted regional cot, preserving existing safety, hunger/thirst, weather, local patrol and fatigue integration | `src/game-core.js` countySleepReason, countySleepQuote | Native actual elapsed time and needs; mobile fit and sleep | Original native implementation, 1.78 |
| 307 | Actual dawn/dusk alarm options derive from the local simulation clock only when within eligible sleep horizon, with stale clock/locality confirmation checks | `src/game-core.js` countySleepOptions, countySleepQuote | Native exact alarm target and stale no-op; actual mobile local alarm | Original native implementation, 1.78 |
| 308 | Actual saved per-refuge before/after sleep summary shows real fatigue, cold, wetness, hunger and thirst and exact elapsed time, no speculative benefit | `src/game-core.js` countySleepSummary, countySleepVitals | Native exact vitals and independent record; mobile offline resume | Original native implementation, 1.78 |

| 309 | Actual local secured roofed-refuge wall lamp fitting uses finite scrap, fuse and time, with a wall-mounted original model inside existing collision | `src/game-core.js` countyLampMenu, drawCountyRoom | Native cost/locality/saved mesh; actual mobile fitting | Original native implementation, 1.79 |
| 310 | Actual finite independent 120-minute spare battery lamp charge switches on/off, preserves charge while off and drains by actual clock while away | `src/game-core.js` countyLampLeft, countyLampOn, countyLampMenu | Native exact elapsed power and stale access; actual mobile and save | Original native implementation, 1.79 |
| 311 | Actual locally bounded WebGL interior illumination from working installed lamps and existing finite road stove with visible warm burner, without lighting adjacent world | `src/game-core.js` refugeGlow shader, countyRefugeLightInfo | Native source bounds and power; actual mobile screenshot and WebGL | Original native implementation, 1.79 |

| 312 | Actual known refuge directory displays repaired roof, independent finite stove/lamp state, remaining charge, saved sleep time and original recorded project supplies | `src/game-core.js` knownRegionalShelters, regionalShelterDetail | Native actual saved state and local timer; mobile register detail | Original native implementation, 1.80 |
| 313 | Actual accessible known-refuge facility filter distinguishes fitted cot/collector/stove/lamp and currently available heat or charge; no undiscovered site revealed | `src/game-core.js` regionalRefugeMatches, shelterRegisterMenu | Native independent real project matches; actual phone filter and empty results | Original native implementation, 1.80 |
| 314 | Actual one-tap entrance marker to nearest matching known refuge, using true saved map positions and current facility state, revalidates before route without automatic travel | `src/game-core.js` nearestRegionalRefuge, markCountyRoom | Native actual nearest/stale guard and real saved waypoint; mobile map flow | Original native implementation, 1.80 |

| 315 | Actual searched county fixture independent bounded equipment compartment, preserves existing ordinary capacity and finite finds | `src/game-core.js` countyGearCapacity, countyGearLoad, countyGearMenu | Native exact finite load and actual mobile fixture gear section | Original native implementation, 1.81 |
| 316 | Actual individual item storage/retrieval with exact local ownership/capacity recheck, equipped and active lamps protected, actual food expiry remains unchanged | `src/game-core.js` countyGearStoreReason, countyGearAccess, kitMove | Native conservation and stale guard; actual mobile transfer and offline | Original native implementation, 1.81 |
| 317 | Original lower-compartment visible gear bundles derived from actual saved fixture items, refresh when removed, no additional loot or collision | `src/game-core.js` countyGearIndicator, countyWallLocker, drawCountyRoom | Native finite rendered mesh and actual mobile freshness/geometry | Original native implementation, 1.81 |

| 318 | Actual local county door reinforcement requires a secured shut intact door, safe inside access and finite one scrap/one fuse/20 min | `src/game-core.js` countyDoorMenu, countyDoorBraceWrite | Native real cost/local safety; actual mobile project | Original native implementation, 1.82 |
| 319 | Actual existing observation-limited infected pounding first consumes two finite door reinforcement layers, then original wear and breach; no free protection or new collision | `src/game-core.js` countyDoorBreach | Native finite damage and old collision/awareness; actual mobile live simulated attack | Original native implementation, 1.82 |
| 320 | Visible original reinforcement plates disappear with actual remaining layers, follow the opened door geometry and persist independently in known refuge and building records | `src/game-core.js` drawCountyRoom, countyRoomRecord, knownRegionalShelters | Native actual mesh and save, actual mobile replay | Original native implementation, 1.82 |

| 321 | Actual rare local contact supply promise when needed resource is absent, due within existing visit, real later transfer increases trust and substitutes for ordinary gift | `src/game-core.js` countyPromiseOffer, countyPromiseMake, countyPromiseResolve | Native real finite ownership and local/clock checks; actual mobile encounter | Original native implementation, 1.83 |
| 322 | Actual elapsed simulation resolves missed promise once with trust loss, while honest in-person release or a departing contact closes promise without penalty | `src/game-core.js` countyPromiseTick, countyPromiseResolve | Native actual deadline, one-time trust and independent states; actual mobile | Original native implementation, 1.83 |
| 323 | Actual known-only recorded field journal promise list offers optional pending meeting-room marker, saved status and no unknown survivor reveal or automatic travel | `src/game-core.js` countyPromiseRows, countyPromisesMenu, fieldNotes | Native actual saved records and marker; actual mobile offline | Original native implementation, 1.83 |

| 324 | Original bounded deterministic damage morph of existing credited CC0 county sedan mesh varies by actual wreck site without enlarging collision | `src/game-core.js` sedanDamageVertex, sedanArt | Native actual vertex bounds/variants and mobile WebGL | Original native implementation with previously credited CC0 source, 1.84 |
| 325 | Actual sedan condition controls original locally faded rust faces and thin cracked glass marks on real wreck and drivable vehicle, without changing movement or legacy title model | `src/game-core.js` sedanProfile, sedanArt | Native actual condition-dependent mesh/material, mobile rendering | Original native implementation with previously credited CC0 source, 1.84 |
| 326 | Actual inspected abandoned trunk has original lifted lid and physically visible finite rear cargo based on saved real stock, including sealed fuel; removal changes actual visual count | `src/game-core.js` wreckCargoItems, wreckCargoModels, wreckMenu | Native actual ownership/mesh and real mobile inspection/removal/reload | Original native implementation with previously credited CC0 source, 1.84 |

| 327 | Actual distinct careful, normal and hurried county foot travel pace uses genuine elapsed distance/time and existing effort/need simulation; normal and legacy retained | `src/game-core.js` countyWalkPlan, countyWalkCommit | Native exact actual timing and effort; mobile chosen journey | Original native implementation, 1.85 |
| 328 | Actual selected arrival forecast shows changed needs, weather and stamina; rushing requires stamina, exhaustion and live route quote rechecked before committing | `src/game-core.js` countyWalkMenu, countyWalkCommit | Native stale/no-move and rush resource guard; actual mobile quote | Original native implementation, 1.85 |
| 329 | Actual carried provision preparation directly within foot route planning consumes existing meal or bottle, updates precise needs and recalculates forecast with no travel or vehicle changes | `src/game-core.js` countyWalkPrep | Native real finite ownership; actual phone route-prep and offline save | Original native implementation, 1.85 |

| 330 | Actual temporary wrap renewal in last 25 game minutes costs one cloth and five elapsed minutes, handles expiry during work, exact wound state and stale quote | `src/game-core.js` fieldRewrapReady, fieldRewrapQuote | Native actual blood/wound/time conservation; mobile care action | Original native implementation, 1.86 |
| 331 | Actual care menu 15/30/60-minute existing fictional blood-loss projection with rest/activity comparison and next actual wrap expiry, no clock or supply mutation | `src/game-core.js` fieldTriageForecast, bloodForecast | Native actual forecast and zero mutation; phone view | Original native implementation, 1.86 |
| 332 | Actual explicit priority dressing targets untreated bleeding then earliest temporary wrap, keeps original manual options and rechecks before spending real dressing | `src/game-core.js` fieldPriorityWound, firstAid | Native accurate specific wound and cost; actual mobile care and save | Original native implementation, 1.86 |

| 333 | Original deterministic visible broken glass patches adjacent to three actual regional wrecks, geometry bounded and no hidden damage or collision | `src/game-core.js` countyDebrisPoint, countyDebrisMesh | Native true patch geometry and actual mobile WebGL | Original native implementation, 1.87 |
| 334 | Actual movement over visible patch increases existing enemy hearing by stance and adds contextual crunch sound, preserving rain mask and no extra remote detection | `src/game-core.js` countyDebrisAt, movementHearingRange, update | Native actual local sound range and weather; real mobile movement state | Original native implementation, 1.87 |
| 335 | Actual quiet local debris clearing spends one existing work-glove use and ten game minutes, removes actual visible patch and noise effect, persists and generates no stock | `src/game-core.js` countyDebrisMenu, countyDebrisCleared | Native exact local material/time and save; actual mobile project | Original native implementation, 1.87 |

| 336 | Actual concise conditional urgent survival HUD warning prioritizes real bleeding/expiry/fever/critical deprivation and strain without adding clutter for healthy runs | `src/game-core.js` hudUrgentStatus, hud | Native real state priorities and mobile hidden/visible warning | Original native implementation, 1.88 |
| 337 | Actual one-tap contextual HUD care shortcut goes directly to real first-aid or Condition pack tab with useful return state | `src/game-core.js` urgentHUDAction, play | Native real view navigation and actual mobile tap | Original native implementation, 1.88 |
| 338 | Actual current needs/blood/cold stamina maximum cap appears as a concise bar marker and accessible meter label only when below 100 | `src/game-core.js` hud, needLimits; `index.html` | Native actual cap and mobile rendered marker, unchanged stamina | Original native implementation, 1.88 |

| 339 | Actual manual Full/Reduced graphics preference survives reload and across separate save modes, with safe original full default | `src/game-core.js` selectManualGraphics, persistGraphics | Native local preference and actual mobile reload | Original native implementation, 1.89 |
| 340 | Actual local recent gameplay measured FPS, median frame time and sample count shown in Device checks, explicitly separated from GPU benchmark estimates and no external telemetry | `src/game-core.js` sampleGameplayFrame, measuredGraphicsText | Native deterministic measured sample and real mobile local diagnostic | Original native implementation, 1.89 |
| 341 | Actual opt-in adaptive full/reduced rendering changes only on sustained measured frame conditions with cooldown, no automatic changes when off and explicit manual override | `src/game-core.js` adaptiveFrameDecision, sampleGameplayFrame, toggleAdaptiveGraphics | Native exact thresholds and real mobile resize/preference checks | Original native implementation, 1.89 |

| 342 | Actual county roof and door/hatch condition, and existing private house openings, affect rain/wind ambience according to genuine current shelter state; legacy unchanged | `src/game-core.js` countyAcousticProfile, updateRainAudio | Native exact observed state and actual mobile audio level | Original native implementation, 1.90 |
| 343 | Original quiet procedural localized running road stove sound uses existing noise buffer, spatial system and real finite stove timer; off/expired/remote source silent | `src/game-core.js` countyStoveAudioSource, updateCountyStoveAudio | Native true actual fuel and location; real mobile WebAudio source | Original native procedural effect, 1.90 |
| 344 | Actual rain/wind playback transitions gradually upon shelter change with original sound-off and pause behavior, independent of enemy hearing simulation | `src/game-core.js` updateRainAudio, updateFieldAudio, live | Native actual transition inputs and actual mobile sound toggle | Original native implementation, 1.90 |

| 345 | Actual sustained immediate visible infected danger can injure a rare contact at real location, resulting in slower retreat and original injured pose; distant fear is insufficient | `src/game-core.js` countyContactStep, countyContactActor, poseRig | Native actual threat and behavior; mobile witnessed encounter | Original native implementation, 1.91 |
| 346 | Actual quiet local survivor aid spends one real dressing and five minutes to treat witnessed injury; first trust reward only, no repeated free trust | `src/game-core.js` countyContactAidReady, countyContactAid | Native exact resource/time and guard; actual mobile aid | Original native implementation, 1.91 |
| 347 | Actual persistent field journal of witnessed survivor injuries and treatment, no remote health tracking or undiscovered contact reveal | `src/game-core.js` countyContactCareRows, countyContactCareJournal | Native actual independent saved records; actual mobile offline resume | Original native implementation, 1.91 |

| 348 | Actual late-care shared diner locker meal/bottle gift uses real stock above protected reserve only when physically beside diner resident; clinic/garage remain carried-only | `src/game-core.js` residentCareSharedReady, residentCareGift | Native exact ownership and reserve guard; actual mobile care | Original native implementation, 1.92 |
| 349 | Actual resident care board shows only existing roster, daily missing portions, shortage streak and true physical reach/location | `src/game-core.js` residentCareBoardRows, residentCareBoard | Native actual recorded states and sorted urgency; mobile roster | Original native implementation, 1.92 |
| 350 | Actual one-tap highest-priority physically reachable resident care, returns directly to board, source-aware actual late-care receipts and no remote transfers or duplicate shifts | `src/game-core.js` residentCarePriority, residentCareMenu | Native priority, source and saved receipt; mobile actual handover/offline | Original native implementation, 1.92 |

| 351 | Actual roofed county interior gets restrained shader-level daylight shade gated by true cover, time and weather, clipped away from adjacent world | `src/game-core.js` refugeDay, countyRefugeLightInfo | Native actual roof flags and real mobile WebGL | Original native implementation, 1.93 |
| 352 | Actual open/broken front door and independent side hatch produce directional local daylight through their real opening locations, closing removes that contribution | `src/game-core.js` refugeDay shader, countyDoorState, countyHatchState | Native true independent state and actual mobile visual transition | Original native implementation, 1.93 |
| 353 | Real existing regional window positions transmit restrained diffuse daylight with lower shuttered-facade transmission and actual weather/night gating, independent of working lamps and stoves | `src/game-core.js` refugeDay shader, countyRefugeLightInfo | Native exact variant inputs and actual mobile visual shader | Original native implementation, 1.93 |

| 354 | Actual infected outdoor visual range gradually follows the existing dusk clock, retaining lit flashlight exposure and unchanged interior/legacy detection | `src/game-core.js` outdoorVisibilityAt, infectedSightRange, infected | Native exact bounds and actual mobile infected AI | Original native implementation, 1.94 |
| 355 | Actual heavy rain independently attenuates distant outdoor visual detection, while geometry, near contact, calls and hearing retain their existing rules | `src/game-core.js` outdoorVisibilityAt, infectedSightRange | Native deterministic weather/detection and mobile AI | Original native implementation, 1.94 |
| 356 | Actual weather outlook and real exposed route preview display predicted lower-visibility minutes from the same simulation clock; no resources or time advance | `src/game-core.js` routeWeatherWindow, routeWeatherLine, weatherOutlookMenu | Native precise interval and mobile forecast | Original native implementation, 1.94 |

| 357 | Actual county fish preparation lists physical carried fish in earliest-expiry order with real remaining freshness on individual options | `src/game-core.js` fishCookingIds, cookFish | Native real item order and mobile kitchen | Original native implementation, 1.95 |
| 358 | Actual batch cookery planner quotes up to three eligible fish with exact finite water/heat, needs and changing cooking skill, rejects expired ingredients and stale quote | `src/game-core.js` fishCookingPlan, cookFish | Native exact sequential times and mobile confirmation | Original native implementation, 1.95 |
| 359 | Actual confirmed batch uses one physical fish and water per step, advances clock, records practice and sets independent real expiry/warmth at each finish | `src/game-core.js` cookFish | Native exact resources and outputs; actual mobile offline reload | Original native implementation, 1.95 |

| 360 | Original regional material-dependent shallow foundation and cladding relief follows the actual wall and real entrance/cutaway without new collision | `src/game-core.js` countyFacadeProfile, countyFacadeTrim | Native geometry bounds and actual mobile WebGL scene | Original native implementation, 1.96 |
| 361 | Original deterministic material-specific chipped paint, oxidation and base wear on actual existing exterior wall strips, no fake openings or loot | `src/game-core.js` countyFacadeTrim | Native determinism and actual mobile rendering | Original native implementation, 1.96 |
| 362 | Actual roof condition controls original visible gutter and downpipe geometry; damaged roofs display partial brackets and no added water source | `src/game-core.js` countyFacadeProfile, countyFacadeTrim | Native roof/cutaway state and actual mobile render | Original native implementation, 1.96 |

| 363 | Actual pack raw fish context recognizes real regional road kitchen as well as house and diner, reports actual location/heat/security readiness and no remote transfer | `src/game-core.js` localFishStation, fishPackDetail | Native local rules and actual mobile pack | Original native implementation, 1.97 |
| 364 | Actual direct individual fish cooking from pack item or Food Clock with exact ownership, real water/heat/needs/freshness guard and original finite cooking outcome | `src/game-core.js` fishPackDetail, fishCookingStep, itemMenu | Native exact resources, stale guard and actual mobile direct cook | Original native implementation, 1.97 |
| 365 | Actual pack-to-local batch cooking shortcut returns to source detail or Food Clock and preserves both original kitchen navigation and legacy modes | `src/game-core.js` fishPackDetail, cookFish | Native contextual navigation and actual mobile offline interaction | Original native implementation, 1.97 |

| 366 | Actual roadside glass is recorded when physically approached with visible sight or personally interacted, including existing cleared-patch state and save persistence | `src/game-core.js` observeCountyDebris, countyHazardStatus | Native exact local discovery and actual mobile/offline | Original native implementation, 1.98 |
| 367 | Actual known-only county map, recorded shelter/travel quote and separate hazard journal reflect witnessed glass or personally cleared state, no unseen disclosure | `src/game-core.js` countyHazardRows, countyHazardJournal, countyWalkMenu | Native no unknown reveal and actual mobile map/journal | Original native implementation, 1.98 |
| 368 | Actual bounded local walking guide avoids the recorded noisy glass ellipse with clearance, allows escape and manual movement, no new collision or travel cost | `src/game-core.js` countyLocalPath | Native exact real route geometry and actual mobile guide | Original native implementation, 1.98 |

| 369 | Actual breakfast donation plan selects physical packed food edible at the real next 08:00, including completing an existing half meal, excluding equipped food | `src/game-core.js` breakfastBasketQuote | Native exact expiry and ownership; actual mobile plan | Original native implementation, 1.99 |
| 370 | Actual shortage-only donation quotes sealed meals and clean bottles above existing pack goals, before/after shortage and pack quantities, no free resources | `src/game-core.js` breakfastBasketQuote, breakfastBasketMenu | Native exact resource goals and mobile quote | Original native implementation, 1.99 |
| 371 | Actual confirmed local basket transaction transfers quoted fresh and stacked supplies to existing separate owners, rejects stale/remote quote, breakfast still consumes actual stock | `src/game-core.js` breakfastBasketMenu | Native exact future real breakfast and mobile offline ownership | Original native implementation, 1.99 |

| 372 | Original decorative county outbuildings replaced actual flat block shapes with district material variants and real gable, hip or mono-slope silhouette geometry | `src/game-core.js` countyOutbuildingProfile, drawCountyOutbuilding, buildCell | Native bounded geometry and actual mobile WebGL scenes | Original native implementation, 2.00 |
| 373 | Original actual solid outbuilding fascia has color/material foundation relief, corner trim and clearly boarded or shuttered frontage without changing actual access | `src/game-core.js` drawCountyOutbuilding | Native no collision/loot change, mobile visual check | Original native implementation, 2.00 |
| 374 | Original purpose-specific roof vents/chimneys, ridges and exterior seams replace empty roof silhouettes, real regional collision and legacy mode remain intact | `src/game-core.js` drawCountyOutbuilding, buildCell | Native actual district variation and actual mobile screenshots | Original native implementation, 2.00 |

| 375 | Actual optional left/right action-hand layout swaps live touch joystick and combat controls with intact input directions, upper HUD and defaults | `src/game-core.js` setTouchPreferences; `index.html` | Native preference guard and actual mobile mirrored tap/movement | Original native implementation, 2.01 |
| 376 | Actual adjustable small/standard/large movement stick geometry with normalized input against displayed size and safe-area orientation | `src/game-core.js` touchStickVector; `index.html` | Native equal normalized movement and actual portrait/landscape bounds | Original native implementation, 2.01 |
| 377 | Actual independent fine/standard/steady thumb deadzone response retains full movement, safe release and local persisted preferences across saves | `src/game-core.js` touchStickVector, setTouchPreferences | Native exact input thresholds and actual mobile reload | Original native implementation, 2.01 |

| 378 | Actual optional bounded scene midtone readability lift applied in the real full/reduced WebGL scene and sky, default off without changing survival simulation | `src/game-core.js` readableGrade, visualAid, sceneReadability | Native settings and real mobile WebGL visuals | Original native implementation, 2.02 |
| 379 | Actual optional film grain attenuation in both renderer quality modes, device-local and separate from real material/illumination grade | `src/game-core.js` visualAid, sceneGrain | Native persistent option and actual mobile shader uniform | Original native implementation, 2.02 |
| 380 | Actual optional visual foreground rain density attenuation without changing genuine weather, AI, audio or wetness; independent persistent local choice | `src/game-core.js` visibleRain, rainLayer, visualComfortMenu | Native simulation invariance and real mobile setting/reload | Original native implementation, 2.02 |

| 381 | Actual county procedural tree trunks/crowns no longer protrude into existing building roofs; viable neighboring crowns shrink according to real geometric clearance | `src/game-core.js` countyCanopyScale, pineSprite, buildCell | Native exact fixed shell tests, actual mobile roof screenshot | Original native implementation, 2.03 |
| 382 | Actual procedural ground greenery, low rock and bush details avoid existing built shells and functional door/hatch approaches without changing original collision | `src/game-core.js` countyGroundClear, buildCell | Native geometry/exit preservation and actual mobile rendering | Original native implementation, 2.03 |
| 383 | Actual fixed site pine grove and orchard apply the same roof clearance with no new placements, preserved original RNG and legacy geometry | `src/game-core.js` countyVegetationFootprints, oakSprite, buildCell | Native deterministic site cells and actual mobile screenshot | Original native implementation, 2.03 |

| 384 | Actual medical work eligibility has exact target, cloth and water reserve reason, shared by real clinic display and actual one-shift execution/receipt | `src/game-core.js` rheaPlan, rheaWork, medicalSupport | Native actual work outcomes and mobile role check | Original native implementation, 2.04 |
| 385 | Actual recruited specialist work board brings real current assignments, today’s recorded work and medical/garage/pantry resource checks together with existing support navigation | `src/game-core.js` specialistReadinessRows, specialistReadinessMenu | Native actual roster and mobile navigation | Original native implementation, 2.04 |
| 386 | Actual next-table specialist forecast shows per-resident meal/bottle and conditional medical water after anticipated table use; no claim of future garage/pantry eligibility or second shift | `src/game-core.js` specialistReadinessRows | Native exact forecast after resources and actual mobile read-only view | Original native implementation, 2.04 |

| 387 | Actual smaller shipped mobile core through token-gap whitespace compaction preserving all line breaks, canonical source, raw tokens, parse tree and source-map anchors, unchanged byte budget | `tools/toolchain/build-core.mjs` | Exact generated token/AST/mapping proof plus actual full mobile regression | Original native implementation, 2.05 |
| 388 | Actual local runtime core startup and browser resource timing/decoded and recorded transfer size in Device checks, clear missing data and no telemetry | `src/game-core.js` localCoreLoadStats, localCoreLoadText, deviceChecks | Native guarded timing data and actual mobile performance API/offline view | Original native implementation, 2.05 |

| 389 | Actual pack weight review lists physical stack/item load contributions, equipped and goal indicators, sortable heaviest first and direct existing resource actions, no auto discard | `src/game-core.js` packWeightRows, packReviewMenu | Native actual load sum and mobile navigation | Original native implementation, 2.06 |
| 390 | Actual durable gear maintenance view sorts critical equipped items before other damaged gear and opens the original repair actions without spending on display | `src/game-core.js` packMaintenanceRows, packReviewMenu | Native real item condition and mobile repair navigation | Original native implementation, 2.06 |
| 391 | Actual carried backpack capacity comparison/confirmation shows current load and excess, broken fallback and real equipped change while retaining old bag | `src/game-core.js` packCapacityOptions, packReviewCapacityQuote | Native exact capacity and actual mobile selection/save | Original native implementation, 2.06 |

| 392 | Actual county isometric shader uses a smaller world-relative foreground solid silhouette aperture to reduce large disappearing facade holes, tree reveal and other camera/legacy unchanged | `src/game-core.js` compactSolidCutaway shader, solidCutawayValue | Native original-mode guard, actual mobile rendered facade comparison | Original native implementation, 2.07 |
| 393 | Actual optional original wide wall cutaway available in Camera settings, device-local and independent of true openings, AI or collision | `src/game-core.js` toggleCountyCutaway, settings | Native preference and actual mobile screenshot/reload | Original native implementation, 2.07 |

| 394 | Actual combat action availability now has accessible exact stamina cost/shortfall, and blocked stamina actions show actual missing amount without resource mutation | `src/game-core.js` staminaActionState, staminaDenied, hud | Native real insufficient actions and actual mobile labels | Original native implementation, 2.08 |
| 395 | Actual optional dynamic action cost text on original touch buttons shows current true stamina costs, including existing equipped/loading changes, default minimal and local saved | `src/game-core.js` toggleStaminaCosts, hud | Native setting and actual mobile HUD/reload | Original native implementation, 2.08 |
| 396 | Actual pack Condition recovery estimate shares the same true stamina recovery formula and cap as live simulation; conditional rest time without advancing the clock | `src/game-core.js` staminaRecoveryRate, staminaReviewText | Native exact tick and mobile Condition panel | Original native implementation, 2.08 |

| 397 | Actual independent ambient audio gain control for wind, roof-dependent rain, cellar draft and finite local stove, no changes to simulated weather or shelter acoustics | `src/game-core.js` soundMix, ambienceBus, updateRainAudio | Native separate mix and actual mobile audio | Original native implementation, 2.09 |
| 398 | Actual independent procedural/spatial and interface effects level via real audio bus, no change to game AI hearing or master switch | `src/game-core.js` effectsBus, spatialOutput, fx, uiClip | Native level separation and actual mobile audio bus | Original native implementation, 2.09 |
| 399 | Actual independent original dialogue volume on native/Howler/device fallback, preserved mute/subtitles and device-local saved channel mix | `src/game-core.js` playCast, say, soundMixMenu | Native preference and actual mobile dialogue playback | Original native implementation, 2.09 |

| 400 | Actual original WebGL shader templates extracted into a separately maintained local versioned chunk with exact shader token/AST proof, reducing gameplay-core size while preserving rendered behavior and offline loading | `src/world-shaders.js`, `tools/toolchain/build-core.mjs`, `index.html` | Exact shader/template and actual mobile WebGL regression | Original native implementation, 2.10 |
| 401 | Actual build coherence guard now includes the new shader module on startup and service-worker atomic install; rejects mixed versions before touching progress, includes exact asset hash/offline proof | `src/game-core.js`, `sw.js`, `test-offline.cjs` | Actual tampered worker install, missing/mixed startup test and real offline browser | Original native implementation, 2.10 |

| 402 | Actual weather-driven, root-anchored pine/oak sprite motion in the world vertex shader, bounded within existing scenery clearance and identical collision | `src/world-shaders.js`, `src/game-core.js` | Native bounds/invariance and actual mobile rendered foliage motion | Original native implementation, 2.11 |
| 403 | Actual still-foliage accessibility preference follows device reduced motion by default, with persisted override and zero wind in reduced graphics | `src/game-core.js` | Actual mobile preference, reduced graphics, and offline reload | Original native implementation, 2.11 |

| 404 | Actual field dressing batch of two to five at existing workbenches and medical aid stations, exact skill-adjusted time and owned materials with per-unit safety checks | `src/game-core.js` | Native conservation, stale access and actual mobile batch with offline reload | Original native implementation, 2.12 |
| 405 | Actual full patch for severely worn carried packs and coats consuming two original repair costs, with exact preview and per-unit ownership/safety | `src/game-core.js` | Native finite repair and actual mobile condition and offline reload | Original native implementation, 2.12 |

| 406 | Actual compact five-category settings workspace with a fixed Back dock, retained category through edits/subpanels, responsive and keyboard accessible existing actions | `src/game-core.js`, `index.html` | Actual mobile portrait/landscape, tab navigation, original controls, graphics, audio, help and offline | Original native implementation, 2.13 |

| 407 | Actual persistent survivor conversation record: last spoken time, stated stay and witnessed condition/trust with optional last-known entrance compass; excludes passive unseen contacts, legacy without invented timestamps | `src/game-core.js` | Native observed-only and legacy, actual mobile meeting, waypoint, offline save | Original native implementation, 2.14 |

| 408 | Actual soft world-anchored natural-ground transition across the square town and streamed woodland boundary; preserves roads, props, geometry, older modes and collision | `src/world-shaders.js`, `src/game-core.js` | Actual mobile raster seam contrast, real county old/new scene, native mode isolation | Original native implementation, 2.15 |

| 409 | Actual original actor mesh and pose declarations separated from survival simulation with exact previous-source and emitted AST verification, reducing the core without changing motion or gameplay | `src/actor-render.js`, `tools/toolchain/build-core.mjs` | Native exact declarations and actual mobile actor render regression | Original native implementation, 2.16 |
| 410 | Actual actor rendering release-coherence guard across startup and atomic worker cache, rejects missing/mixed chunk before accessing saved data | `src/game-core.js`, `sw.js`, `test-offline.cjs` | Native deliberately mixed/missing actor, actual mobile offline game | Original native implementation, 2.16 |

| 411 | Actual June diner home route stays in a verified clear counter strip, pauses, turns smoothly and matches walk stride to distance rather than pacing through booths | `src/game-core.js` | Native sampled path and actual mobile resident pose | Original native implementation, 2.17 |
| 412 | Actual relaxed countertop idle gesture retargeted to June’s original arm rig, with eased start/end and unchanged combat, survival and story | `src/actor-render.js` | Native rig endpoints and actual mobile resident scene | Original native implementation, 2.17 |

| 413 | Actual rooted foreground tree-trunk fade across the isometric survivor reveal, not a sliced stump; original geometry/collision and other cameras preserved | `src/world-shaders.js`, `src/game-core.js` | Native vertex geometry and actual mobile old/new raster and scene | Original native implementation, 2.18 |

| 414 | Actual independent home game filter can treat owned carried untreated portions without depleting collector stock, with exact finite charge/time and visible pack counts | `src/game-core.js` | Native conservation, safe/remote access and actual mobile local treatment | Original native implementation, 2.19 |
| 415 | Actual Red Pine carried untreated-water batch of two to five with exact per-portion time, charge and interruption by real rain or danger | `src/game-core.js` | Native crossing-rain accounting and actual mobile batch/offline | Original native implementation, 2.19 |

| 416 | Actual county outdoor daylight exposure tied to real dusk and rain, spatially preserving indoor shadow, night, underground and old modes | `src/world-shaders.js`, `src/game-core.js` | Native bounded light/weather invariance and actual mobile raster and scene | Original native implementation, 2.20 |

| 417 | Actual faint stable foreground alpha-cutout canopy veil in isometric county reveal, keeping tree silhouettes while the survivor remains visible; wall and other camera cuts unchanged | `src/world-shaders.js`, `src/game-core.js` | Native scope and actual mobile raster/scene with real alpha foliage, bounded coverage | Original native implementation, 2.21 |

| 418 | Actual exposed wet natural-ground walking/sprint pace and sprint stamina adjustment based on retained moisture, smoothly bounded near visible road/path verges | `src/game-core.js` | Native real pace/drain and actual mobile wet/dry/road fixture | Original native implementation, 2.22 |
| 419 | Actual intact rubber boot mitigation of soft footing, broken boot fallback, exact current Condition status with no HUD clutter | `src/game-core.js` | Native equipment and actual mobile worn-condition/pace fixture | Original native implementation, 2.22 |

| 420 | Actual county shelter alarm list shows duration and current safety/needs reason, with stale clock/bed and remote location commit protection | `src/game-core.js` | Native and actual mobile alarm and blocked confirmation | Original native implementation, 2.23 |
| 421 | Actual independent saved home sleep summaries derive six before/after stats from real world rest, not estimates | `src/game-core.js` | Native conservation and actual mobile offline reload | Original native implementation, 2.23 |

| 422 | Actual natural terrain shader darkens irregular world-anchored patches based on retained wet-ground moisture, not instantaneous rain; no extra textures/draws or legacy/floor/road changes | `src/world-shaders.js` | Native real material scope and actual WebGL raster/scene | Original native implementation, 2.24 |

| 423 | Actual county pack basic provision use retains the inventory panel, records immediate exact needs and stock change, and saves without resuming world or losing filters | `src/game-core.js` | Native and actual mobile consecutive use, no time advance, offline | Original native implementation, 2.25 |

| 424 | Actual Red Pine and claimed-home alarm screens consume owned meal/water before sleep, immediately recalculate without moving the world clock or losing selected shelter | `src/game-core.js` | Native and actual mobile safe preparation and blocked sleep | Original native implementation, 2.26 |
| 425 | Actual regional fitted cot alarm supports finite carried meal/water preparation with local security and stale ownership guards | `src/game-core.js` | Native and actual mobile independent remote-refuge preparation | Original native implementation, 2.26 |

| 426 | Actual saved home and roadside sleep summaries use adaptive two/three-column layouts without broken before/after numeric lines on mobile | `index.html`, `src/game-core.js` | Actual 390px mobile grid and content bounds, both home and cot | Original native implementation, 2.26 |

| 427 | Actual FastNoiseLite 1.1.1 MIT offline baked seamless warped material alpha contributes organic county natural ground color and retained rain patch variation, preserves the original RGB channels, no extra draw/texture or geometry changes | `tools/earthworks`, `vendor/atmosphere-v1.js`, `src/world-shaders.js` | Reproducible source/periodicity, native data and actual mobile raster/scene | [FastNoiseLite](https://github.com/Auburn/FastNoiseLite), MIT development-only, 2.27 |

| 428 | Actual Sprung 0.1.2 MIT analytical critically damped county isometric indoor focus transition with continuous velocity on rapid target reversal and original manual zoom bounds | `vendor/motion-math-v1.js`, `src/game-core.js` | Native frame-rate invariance, real mobile focus and offline | [Sprung](https://github.com/heyadam/sprung), MIT, 2.28 |
| 429 | Actual BezierEasing 3.2.0 MIT distinct reach and withdrawal timing curves on existing real search pose rig, same search duration and original legacy pose | `vendor/motion-math-v1.js`, `src/actor-render.js` | Native curve/pose and actual mobile interaction | [BezierEasing](https://github.com/gre/bezier-easing), MIT, 2.28 |

| 430 | Actual RBush-KNN 4.0.0 ISC nearest visible dense county pile interaction against existing RBush, exact strict radius, layer, sight, insertion-order ties, ownership/rebuild and unchanged small/save/render paths | `vendor/nearest-pile-v1.js`, `src/game-core.js` | Native oracle and actual mobile dense interaction/offline | [RBush-KNN](https://github.com/mourner/rbush-knn), ISC, 2.29 |

| 431 | Actual GLSL-aastep 1.0.1 MIT derivative-aware existing wet-road splash edge coverage, full-quality county only with exact unsupported/legacy/reduced and dry fallback | `src/world-shaders.js`, `src/game-core.js`, `tools/rain-aa` | Actual shader raster at multiple zooms, mobile wet-road scene and fallback | [GLSL Aastep](https://github.com/glslify/glsl-aastep), MIT, 2.30 |

| 432 | Actual county ground and portable storage screen separates Pick up, Drop and Storage into usable mobile tabs, actual nearby stock, persistent navigation and original individual actions | `src/game-core.js` | Native action layout and actual mobile navigation | Original native implementation, 2.31 |
| 433 | Actual local bulk pickup selected quantities with exact projected pack load, strict stale/danger/remote and real stock conservation, original item actions unchanged | `src/game-core.js` | Native conservation and actual mobile transfer/reload | Original native implementation, 2.31 |
| 434 | Actual local bulk drop/storage with exact finite weighted capacity, real new ground pile/counter ownership, stale and remote guards | `src/game-core.js` | Native capacity and actual mobile container transfer/reload | Original native implementation, 2.31 |

| 435 | Actual higher-resolution rounded near county hero clothing sections and smoother elbow/forearm profile, unchanged skeleton, far, NPC and legacy geometry | `src/actor-render.js` | Native mesh budget/invariance and actual mobile close view | Original native implementation, 2.32 |
| 436 | Actual rounded carried pack fabric roll with curved straps on the original spine bone, visually replaces block while preserving ownership, wear and collision | `src/actor-render.js` | Native geometry/wear/ownership and actual mobile close view | Original native implementation, 2.32 |

| 437 | Actual original survival clock, need and forecast declarations extracted from core as a coherent maintainable module with exact previous-source and retained AST proof | `src/survival-clock.js`, `tools/toolchain/survival-extraction-proof.json` | Native full simulation parity and actual mobile rest/forecast | Original native architecture, 2.33 |
| 438 | Actual survival module version and atomic offline install/startup guard reject mixed releases before save mutation, exact declaration bundle and source-map anchors | `sw.js`, `tools/toolchain/build-core.mjs`, `vendor/survival-clock-v1.js` | Native tamper and actual mobile offline/boot | Original native architecture, 2.33 |

| 439 | Actual COUNTY footstep hearing through physical obstruction retains bounded immediate range while attenuation does not alter direct sight, clear movement, discrete sounds or legacy | `src/game-core.js` | Native and actual mobile wall fixture | Original native AI, 2.34 |
| 440 | Actual muffled audible movement generates coarse clear observation and investigation, replans on observed change not hidden exact position, direct sight supersedes | `src/game-core.js` | Native and actual mobile real infected investigation | Original native AI, 2.34 |
| 441 | Actual county infected can check a second distinct clear last-observation probe before alert expires; no information about hidden player, legacy first probe preserved | `src/game-core.js` | Native and actual mobile observed-only probe movement | Original native AI, 2.34 |

| 442 | Actual Red Pine central rest-planning view with independent local resident toggles, completed-shift status and existing assignments | `src/game-core.js` | Native and actual mobile local management | Original native implementation, 2.35 |
| 443 | Actual independent Dee/Rhea/Noel/Inez opt-in rest after two completed jobs, real breakfast unchanged and idle/shortage/scheduled rest reset without optional stock spend | `src/game-core.js` | Native multiday real tasks and actual mobile saved rota | Original native implementation, 2.35 |
| 444 | Actual delayed Dee grounds duty only contributes to opted-in work streak on successful physical body clearance; incomplete duty resets, original assignment preserved | `src/game-core.js` | Native and actual mobile completion/interrupt accounting | Original native implementation, 2.35 |

| 445 | Actual near full-quality outdoor county hero posed mesh area-weighted directional lighting in original color stream, preserves geometry, palette, indoor/far/NPC/reduced/legacy and no new draws | `src/actor-render.js` | Native exact position/color scope and actual mobile close avatar scene | Original native rendering, 2.36 |

| 446 | Actual bounded county survivor grime derived from actual wet natural-ground movement and physical corpse search/drag, persisted and reset on succession | `src/game-core.js`, `src/survival-clock.js` | Native exact and actual mobile movement/handling | Original native implementation, 2.37 |
| 447 | Actual local personal care wash uses one carried clean bottle and ten elapsed minutes, removing up to 40 grime, timed preview and stale danger guards | `src/game-core.js` | Native conservation and actual mobile care/reload | Original native implementation, 2.37 |
| 448 | Actual saved grime tiers tint the existing selected hero clothing and boots, unchanged geometry/pose, exact cache separation and legacy defaults | `src/actor-render.js` | Native vertex palettes and actual mobile appearance | Original native rendering, 2.37 |

| 449 | Actual deterministic county wind from absolute clock/weather, directional weather readout and matching foliage/rain displacement without geometry/collision change | `src/game-core.js`, `src/world-shaders.js` | Native deterministic vector and actual mobile shader/readout/offline | Original native implementation, 2.38 |
| 450 | Actual fictional open-air downwind active-bleeding scent investigation within bounded range and coarse observation, wrapped/indoor/upwind/wall/legacy excluded, direct vision and sound priority | `src/game-core.js` | Native and actual mobile real infected cue scope | Original native implementation, 2.38 |

| 451 | Actual previous infected perception, persistent patrol and route declarations extracted into a maintainable independent module with exact original source and AST parity | `src/infected-ai.js`, `tools/toolchain/infected-extraction-proof.json` | Native and actual mobile pursuit parity | Original native architecture, 2.39 |
| 452 | Actual infected AI source-map anchors and atomic offline/startup version rejection before save mutation | `sw.js`, `tools/toolchain/build-core.mjs`, `vendor/infected-ai-v1.js` | Native mixed release and actual browser offline | Original native architecture, 2.39 |

## Priorities, not yet counted

- Validate responsive mobile movement, touch targeting, save and update/reload reliability across the existing game.
- Extend the interface architecture to genuinely simplify crafting, storage, community, map and status flows, preserving all existing actions.
- Improve the visual identity with original or verified free game-ready assets and coherent environments, not disconnected decorations.
- Create more meaningful and enterable county destinations, persistent finite supplies and distinct route risks.
- Deepen character survival, skills, resource production, injuries, weather, fatigue, safehouse development, survivor interactions and community consequences.
- Improve animation, sound design, interaction feedback and performance without weakening simulation or copying another title.
- Keep a reproducible test and licence record for every published batch. Additional items are inserted here only when implemented and tested.

| 453 | Actual paused-world paint cadence leaves an idle gap after each expensive draw, with responsive resize, panels and resume | `src/game-core.js` | Real browser touch and render cadence | Original native implementation, 2.40 |
| 454 | Actual opt-in adaptive graphics observes sustained foreground stalls up to one second, preserving the user’s manual setting | `src/game-core.js` | Native slow-frame fixture and real browser resolution adjustment | Original native implementation, 2.40 |

| 455 | Actual current survival condition, provisions and outdoor risk shown in grouped cards with a fixed action dock | `src/game-core.js`, `index.html` | Actual mobile readouts and navigation, unchanged clock and inventory | Original native implementation, 2.41 |
| 456 | Actual three-hour forecast comparisons at each interval, with fixed actions and accessible explanatory details | `src/survival-clock.js`, `index.html` | Actual mobile values and forecast accounting | Original native implementation, 2.41 |

| 457 | Actual initial infected group call respects solid walls and gives only an observed caller location; direct cues still supersede | `src/infected-ai.js` | Actual mobile group encounter, wall reach and previous alert parity | Original native implementation, 2.42 |

| 458 | Actual equipped near-player footwear has distinct shaped leather and rubber shaft profiles with real wear/grime colours on the original rig | `src/actor-render.js` | Actual mobile posed geometry, ownership, bounded render and legacy parity | Original native implementation, 2.43 |

| 459 | Actual outdoor wind alters fictional comfort and cold-strain accounting with oilskin reduction and shelter/legacy parity | `src/game-core.js`, `src/survival-clock.js` | Exact split-time forecast, actual elapsed exposure and mobile report | Original native implementation, 2.44 |

| 460 | Actual weather exposure, wind, wetness and footing declarations consolidated in survival module with retained AST and source-map proof | `src/survival-clock.js`, `tools/toolchain/exposure-extraction-proof.json` | Native and actual mobile exposure/footing parity | Original native architecture, 2.45 |

| 461 | Actual dry/wet natural-ground footstep hearing uses existing gradual road/verge profile, rain and wall masks, and a real local field-report cue | `src/survival-clock.js`, `src/infected-ai.js` | Actual infected hearing with live surface fixtures | Original native implementation, 2.46 |

| 462 | Actual optional current-state first-day plan gives one relevant priority, real local facts and guarded local navigation | `src/game-core.js` | Fresh mobile journey via actual UI and read-only legacy parity | Original native implementation, 2.47 |

| 463 | Actual bounded infected detour uses a stable binary priority heap with exact old route results and measured frontier comparison reduction | `src/infected-ai.js` | Actual scene route parity and mobile WebGL regression | Original native implementation, 2.48 |

| 464 | Actual Len grounds rota counts completed route rather than assignment, with interruption and pending state | `src/game-core.js` | Actual delayed physical work, save and interrupted route | Original native implementation, 2.49 |
| 465 | Actual specialist readiness respects scheduled rest, community duties show correct task labels and latest grounds outcome | `src/game-core.js` | Actual conditional roster readouts and unchanged stock | Original native implementation, 2.49 |

| 466 | Actual worn near-hero oilskin has rounded shell, flared hem, collar and real condition tints on the original rig | `src/actor-render.js` | Actual mobile gear appearance, cache, wetness and original rig parity | Original native implementation, 2.50 |

| 467 | Actual player footstep sound envelope responds to real terrain moisture, floor, glass and stance through existing original procedural audio | `src/game-core.js` | Actual WebAudio param and source playback proof, sound mix/AI isolation | Original native implementation, 2.51 |

| 468 | Actual original local audio, mixing and effects declarations extracted to independent runtime with exact AST and atomic offline version checks | `src/audio-runtime.js`, `tools/toolchain/audio-extraction-proof.json` | Actual loaded audio and native mixed-build/offline tests | Original native architecture, 2.52 |

| 469 | Actual explicit town walking guide persists across menus and reload; existing geometry routes reconstitute and clear on arrival/competing marks | `src/game-core.js` | Fresh actual touch map, resume, save and no automatic movement | Original native implementation, 2.53 |

| 470 | Actual local town route follows the player's real location after deviating, handles crossed waypoints and reports partial access without moving the survivor | `src/game-core.js` | Native route deviation and actual fresh touch travel | Original native implementation, 2.54 |

| 471 | Actual county HUD removes its duplicate no-context Pack button, retaining physical field interactions and permanent Pack | `src/game-core.js`, `index.html` | Fresh real phone walk and unique touch target, contextual search verified | Original native implementation, 2.54 |

| 472 | Actual map previews collision-aware planned walking geometry from the current position, distinguishes direct and walking distance, and marks partial reachable access without moving or saving | `src/game-core.js`, `index.html` | Real mobile route map, geometry and no state mutation | Original native implementation, 2.55 |

| 473 | Actual static garage workbench and storage furniture rebuilt as weathered industrial frame, drawers, pegboard and fixed vise using the existing scene materials and collision | `src/game-core.js` | Actual mobile garage render, material and finite loot ownership | Original native geometry, 2.56 |

| 474 | Actual county town-map route chart and Return stay in view independently from scrollable destination targets, including short mobile landscape | `src/game-core.js`, `index.html` | Real portrait and landscape layout, touch selection and route preservation | Original native implementation, 2.57 |

| 475 | Actual garage shutter now uses the correct garage doorway rather than the relay, including collision, rendered mesh, interaction, saved ownership and safe migration | `src/game-core.js` | Actual controlled garage UI build, physical local route, migrated old state | Original native correction, 2.58 |

| 476 | Actual mobile search displays real elapsed progress only during the interaction, reports actual cancellation cause including hits or movement, and labels the route as no guarantee of safety | `src/game-core.js`, `index.html` | Native outcome parity and actual mobile interruption, progress, finite search | Original native implementation, 2.59 |

| 477 | Actual fresh county pantry has a single optional finite chair leg with physical counter ownership and existing durable gear rules, with no old-save refill | `src/game-core.js` | Native ownership, actual mobile take/equip and offline | Original native implementation, 2.60 |

| 478 | Actual optional first-day plan reports the held tool and discovered/carried-but-unequipped starter tool, with guarded existing priorities and no hidden loot reveal | `src/game-core.js` | Actual fresh touch plan and inventory guidance | Original native implementation, 2.60 |

| 479 | Actual first-day field plan gives one explicit ready action for a single owned usable tool, or a guarded chooser for multiple, without replacing equipped tools or changing stock/time | `src/game-core.js`, `index.html` | Actual fresh mobile tap, multiple-choice and native safety guard | Original native implementation, 2.61 |

| 480 | Actual near county casual jacket uses hue-preserving weathered fabric color and authored seam, pocket and cuff details on the original imported garment and rig, with wetness/grime and oilskin isolation | `src/actor-render.js` | Native bounded mesh and actual phone render | Original native geometry, 2.62 |

| 481 | Actual garage shutter operation produces original metallic sound and a bounded wall-muffled threshold cue for real infected hearing, independent of audio mute and without a player-position reveal | `src/game-core.js`, `src/audio-runtime.js` | Native actual hearing and actual mobile shutter/audio | Original native implementation, 2.63 |

| 482 | Actual fitted garage shutter remains operable at its real latch during nearby danger, preventing an unnecessary escape soft lock while retaining occupied threshold, combat action, construction, noise and time rules | `src/game-core.js` | Native pressure guards, actual mobile latch interaction | Original native correction, 2.64 |

| 483 | Actual first-day field plan names current known local return destination, direct distance and optional explicit obstacle-aware walking guide, preferring a claimed town house over Diner, with no automatic movement or safety promise | `src/game-core.js`, `index.html` | Native guards and actual fresh physical short outing and return | Original native implementation, 2.65 |

| 484 | Actual local walking route gives one reached-approach notice at a blocked physical endpoint, preserves target, and resumes the guide when access opens or the player moves elsewhere | `src/game-core.js` | Native and actual mobile closed/open threshold traversal | Original native implementation, 2.66 |

| 485 | Actual persistent fictional field tension rises from visible engaged threats and real hits, eases with calm shelter and rest, and resets on succession without hidden-enemy reveal or legacy effect | `src/survival-clock.js`, `src/game-core.js` | Native deterministic time and actual mobile encounter | Original native implementation, 2.67 |

| 486 | Actual high field tension mildly changes stamina recovery and is reported in the existing condition and uninterrupted time preview without changing movement or stamina capacity | `src/survival-clock.js`, `src/game-core.js` | Actual recovery rate, safe rest, displayed condition and persisted value | Original native implementation, 2.67 |

| 487 | Actual optional quiet social moment beside June at Red Pine lowers fictional field tension through finite elapsed time, guards her physical presence, schedule, cooldown and danger, and saves the actual outcome without free resources or healing | `src/game-core.js` | Native actual presence, clock and actual mobile social interaction | Original native implementation, 2.68 |

| 488 | Actual county bus-stop dog becomes an optional physical trust encounter, with finite carried meal/bottle offers, real elapsed time, saved bond and explicit invite | `src/game-core.js` | Native ownership and actual mobile physical interaction | Original native implementation, 2.69 |

| 489 | Actual county companion follows with bounded collision-aware local walking, can wait and resume from saved position, and only joins explicit county travel when actually nearby, preserving existing story dog | `src/game-core.js` | Native route, wait and travel guard; actual mobile follow and offline | Original native implementation, 2.69 |

| 490 | Actual bonded county dog has separate persistent hunger/thirst integrated into world time even when waiting remotely, with explicit finite meal/bottle care and mild physical following pace effects | `src/game-core.js`, `src/survival-clock.js` | Native time and actual mobile care, persistence and pace | Original native implementation, 2.70 |

| 491 | Actual companion menu and existing uninterrupted time preview report current/future dog needs from the same simulation, with no automatic consumption or retrospective old-save penalty | `src/game-core.js`, `src/survival-clock.js` | Actual mobile readouts and exact native forecast | Original native implementation, 2.70 |

| 492 | Actual explicit remembered waiting-place compass and collision-aware local return path for the waiting companion, saved marker with actual visible proximity and invalidation guards; no live tracker or automatic movement | `src/game-core.js` | Native saved state and actual mobile physical return | Original native implementation, 2.71 |

| 493 | Actual county-only articulated dog mesh with distance-driven four-legged animation, eased facing and gradual seated waiting posture, independent of physical movement and legacy art | `src/game-core.js`, `src/actor-render.js` | Native mesh/pose and actual mobile companion render | Original native implementation, 2.72 |

| 494 | Actual bus-stop canopy and upper rear cladding enter the existing bounded local camera aperture from the accessible county approach, preserving physical obstacles, geometry and old story rendering | `src/game-core.js` | Native render guard, geometry and actual mobile visual interaction | Original native implementation, 2.73 |

| 495 | Actual contextual interact opens bonded dog care when physically beside the survivor; higher-priority room/loot/talk interactions remain unchanged | `src/game-core.js` | Native and actual mobile finite companion interaction | Original native implementation, 2.74 |

| 496 | Actual third-person hero silhouette easing includes the small physically visible companion, keeps attack priority and does not alter camera/position, visibility or physical access | `src/game-core.js` | Native overlap geometry and actual mobile visual companion interaction | Original native implementation, 2.74 |

| 497 | Actual optional quiet companionship beside adequately cared-for dog reduces fictional field tension after finite world time with exact forecast, physical presence, danger, needs and saved cooldown guards | `src/game-core.js` | Native and actual mobile finite-time recovery | Original native implementation, 2.75 |

| 498 | Actual county dog transfer on foot or sedan requires a nearby following companion and clear physical line of sight, so closed barriers and cellar separation cannot teleport her across the trip | `src/game-core.js` | Native actual road travel and physical barrier guard | Original native implementation, 2.76 |

| 499 | Actual walking and sedan departure forecasts explicitly report companion outcome, distinctly label departing without her and revalidate stale companion state before the trip commits | `src/game-core.js` | Native and actual mobile route confirmation and state changes | Original native implementation, 2.76 |

| 500 | Actual explicit remembered companion waiting-place snapshot is shown on the local map with the same collision-aware guide and direct distance, blocked/outside fallback and direct clearing; no unmarked moving animal tracking | `src/game-core.js` | Native read-only geometry and actual mobile map/return/offline | Original native implementation, 2.77 |

## Post-500 polish

| No. | Tested improvement | Implementation | Verification | Source |
|---:|---|---|---|---|
| 501 | Actual dedicated county pack Field tab brings journal, first-day planning, supply ledger, pack goals and bonded companion together without changing inventory, existing actions or legacy layout | `src/game-core.js` | Native group/routing and actual portrait/landscape mobile testing | Original native implementation, 2.78 |

| 502 | Actual repeated fitted third/fourth scenery props reuse exact packed triangle emission bound to existing transform-cache lifetime, with bounded batches and unchanged gameplay/render geometry | `src/game-core.js` | Native exact geometry, measured CPU loop and actual WebGL regression | Original native implementation, 2.79 |

| 503 | Actual responsive fixed county pack footprint preserves tab bar, heading and Resume position switching long/short sections, with only the content body scrolling | `index.html` | Actual mobile portrait and landscape geometry and functional pack interaction | Original native implementation, 2.80 |

| 504 | Actual direct optional home approach mark/clear and current home distance on the Field pack beyond day one, reusing physical walking guide and actual claimed shelter state | `src/game-core.js` | Native and actual mobile route choice and physical navigation | Original native implementation, 2.81 |

| 505 | Actual stable county diner responsive layout keeps the tab bar and Step away/Open pack dock predictably positioned across long and short base sections | `index.html`, `src/game-core.js` | Actual mobile real fresh base navigation and geometry | Original native implementation, 2.82 |

| 506 | Actual active June supply-run arrival clock and remaining minutes shown in collapsed diner status, followed by a real saved delivery count from the authoritative event; no invented old receipts | `src/game-core.js`, `src/survival-clock.js` | Native real time/receipt and unmodified fresh mobile supply run, alarm, and offline | Original native implementation, 2.82 |

| 507 | Actual ordinary county June supply-run preview uses the authoritative route/amount/time calculation, explicit finite-cost confirmation, cancellation and stale/unsafe physical access guards; legacy and morning routines unchanged | `src/game-core.js` | Native exact plan and actual unmodified fresh mobile cancel/commit/return | Original native implementation, 2.83 |

| 508 | Actual county diner Rest tab shows current personal fatigue/hunger/thirst/tension and direct actual stored last-sleep outcome with preserved return navigation; no fabricated old-save records or changes to rest simulation | `src/game-core.js` | Native actual record and unmodified fresh mobile sleep/summary/offline | Original native implementation, 2.84 |

| 509 | Actual remote Field pack home district and direct distance plus direct existing county return quote; preserves explicit travel, pace/needs/companion guard and no automatic movement | `src/game-core.js` | Native read-only route and actual mobile remote travel/back | Original native implementation, 2.85 |

| 510 | Actual direct Field pack resupply option for unmet goals at safe physical shared locker, authoritative finite capacity/reserves quote and direct return, no remote collection | `src/game-core.js` | Native ownership and actual fresh mobile goal/restock | Original native implementation, 2.86 |

| 511 | Actual rare deterministic rural infected subtype has a distinct bounded downwind bleeding-scent reach, cautious movement and muted visual coat, retaining physical wall/wind/cover guards and no enemy markers | `src/infected-ai.js`, `src/game-core.js` | Native deterministic rarity and actual mobile behavior/appearance | Original native implementation, 2.87 |

| 512 | Actual newly discovered unnamed rural sectors vary deterministic infected population between two and four, persist exact roster and refill/corpse state, preserve older and named-district patrol ledgers | `src/infected-ai.js` | Native deterministic population/save and actual mobile exploration/offline | Original native implementation, 2.88 |

| 513 | Actual optional county player-directed ordinary June objective selection (meals, water, dressings) uses authoritative cost/route/amount/ETA and explicit safe confirmation, preserving original suggested and automatic/legacy rules | `src/game-core.js` | Native actual route parity and unmodified fresh mobile choice/return/offline | Original native implementation, 2.89 |

| 514 | Actual finite new ordinary county medical route reserve caps expected and delivered dressings including porch bonus, records only actual delivered quantity, prevents exhausted-route ration waste and preserves old in-flight routes and independent cache stock | `src/game-core.js`, `src/survival-clock.js` | Native exact finite accounting and actual mobile chosen medical run, receipt and offline | Original native implementation, 2.90 |

| 515 | Actual accessible county Supply board reports finite medical route reserve/exhaustion and links the existing known-stock ledger filtered to dressings without revealing unsearched supplies or changing stock | `src/game-core.js` | Native current state and actual mobile supply-board/ledger return | Original native implementation, 2.91 |

| 516 | Actual finite new ordinary food-scavenging route caps expected and delivered meals including porch bonus, prevents exhausted ration waste, preserves renewable spring, actual crops, caches and pre-update trips | `src/game-core.js`, `src/survival-clock.js` | Native actual accounting and unmodified fresh mobile food delivery/offline | Original native implementation, 2.92 |

| 517 | Actual current food route reserve/exhaustion and direct known-meal filter on Supply board alongside medical reserve; no unsearched stock disclosure or transfer | `src/game-core.js` | Native and actual mobile existing ledger | Original native implementation, 2.92 |

| 518 | Actual county automatic morning trips denied by exhausted food or medical reserve can choose another genuinely unmet locker priority or food/water shortage, with ordinary guarded time, cost, capacity and no pointless spending | `src/game-core.js` | Native deterministic depleted route and actual mobile alarm/receipt/offline | Original native implementation, 2.93 |

| 519 | Actual read-only county Garden outlook accessible from Field and Supply board uses saved stage, crop interval, scheduled rain, portions and original expiry for conditional harvest estimates, never advances time or invents food, physical kitchen guard | `src/game-core.js` | Native exact forecast against real rain clock and mobile read-only/physical/outlook/offline | Original native implementation, 2.94 |

| 520 | Actual four town interiors differentiate worn floor materials and mute noisy exposed wall-cutaway tops with matte caps, flush skirting and entrance mats using existing licensed surfaces and original bounded static geometry | `src/game-core.js` | Native exact geometry and preserved movement, actual WebGL interior screenshots and broad offline | Original native implementation, 2.95 |

| 521 | Actual title-screen mode descriptions distinguish full County, classic Survival, practice and voiced Story; separate Continue captions report their actual saved checkpoints with accessible labels and unchanged actions | `index.html`, `src/game-core.js` | Native markup and actual fresh/dual-save mobile portrait and landscape navigation | Original native implementation, 2.96 |

| 522 | Actual county Field plan shows Red Pine filter material progress, guarded direct known garage route or direct existing physical filter upgrade, no unsearched disclosure, automatic movement or material cost | `src/game-core.js` | Native exact state and actual unmodified mobile Day 3 resource trip, filter, crop and offline | Original native implementation, 2.97 |

| 523 | Actual safe Red Pine alarm prep can explicitly consume a real spare locker meal/bottle when pack lacks it, protecting the identical breakfast/work reserve as planned restock, explaining protected stock and preserving other shelters | `src/game-core.js` | Native reserve/stale/remote guards and actual mobile prep, wake and offline | Original native implementation, 2.98 |

| 524 | Actual read-only water outlook from county Field and Supply board reports next scheduled rain, existing clean/raw/runoff quote, real filter and stock, and physical guarded water station link; no resource transfer or invented stock; garden/water outlook declarations consolidated within existing size budget | `src/game-core.js`, `src/survival-clock.js` | Native forecast against actual rain event and controlled mobile remote/safe access/offline | Original native implementation, 2.99 |

| 525 | Exact original timed community resource declarations consolidated into existing survival-clock module with retained and moved AST proof and source-map anchors, preserving game behavior, saves and established 800 KB main-script budget | `src/game-core.js`, `src/survival-clock.js`, `tools/toolchain` | Exact extraction proof, native regression, actual mobile resource/outlook playtests and broad/offline | Original native implementation, 3.00 |

| 526 | Actual county Supply board stock and priority tabs with fixed Back, visible shared stock, known clean-water filter and conditional actual rain/garden snapshot, retaining current finite routes and morning rules | `src/game-core.js`, `index.html` | Native unchanged actions, actual mobile portrait/landscape tabs, known ledger and same-tab return | Original native implementation, 3.01 |

| 527 | Actual county single/batch manual locker withdrawals that worsen scheduled breakfast or explicitly selected work reserve shortage present real before/after quote and deliberate override, with stale/physical guard and direct spare/legacy unchanged | `src/game-core.js` | Native exact ownership, cancel/confirm/stale and actual mobile single/batch | Original native implementation, 3.02 |

| 528 | Actual player shoe contacts on wet natural ground create bounded short-lived alternating boot prints, reduced graphics cap and saved-state/RNG/AI/road/dry guards | `src/game-core.js`, `src/actor-render.js` | Native exact visual-only bounds and actual mobile walking WebGL | Original native implementation, 3.03 |

| 529 | Actual County isometric render center uses bounded frame-time easing with 0.28 m maximum lag and snap on new survivor/view/menus/teleport; third person, movement and legacy unchanged | `src/game-core.js` | Native frame/lag/teleport guards and actual mobile joystick/view/stop | Original native implementation, 3.04 |

| 530 | Ongoing actual county Field plan beyond Day 2 prioritizes real local missing provisions, crop expiry, insufficient next-rain filter capacity and projected breakfast shortages after safety/needs, with guarded existing local actions | `src/game-core.js` | Native real priority/stale guards and actual mobile Day 3 maintenance navigation | Original native implementation, 3.05 |

| 531 | Exact original Field plan, local route, pack goals, supply ledger, shared locker and supply board declarations extracted to dedicated versioned field-planning runtime, with atomic offline/startup guards and source-map/AST proof | `src/game-core.js`, `src/field-planning.js`, `sw.js`, toolchain | Native exact extraction/guard, actual mixed release and mobile offline regression | Original native implementation, 3.06 |

| 532 | Actual County five-resident invitation preview compares real existing and post-arrival first scheduled breakfast care, actual travel ETA and stock, explicit guarded confirmation without blocking agency or creating supplies | `src/game-core.js` | Native arrival/forecast/stale/cancel and actual mobile specialist and common-resident invitation regressions | Original native implementation, 3.07 |

| 533 | Original muted broad-leaf County field scrub rather than bright solid polygon bushes, unchanged fixed placement and 44/132 triangle budgets | `src/game-core.js` | Native deterministic bounds, palette, triangle counts and unchanged real cell blockers; actual County WebGL screenshots and broad mobile regression | Original native art, 3.08 |

| 534 | County Field plan direct actual immediate condition, provisions and safe shelter-rest actions, including inside Red Pine; truthful arrived community count | `src/field-planning.js`, `src/game-core.js` | Native immediate-priority, stale/physical guards and exact stock plus actual mobile flow and broad regression | Original native implementation, 3.09 |

| 535 | Gradual fictional-calendar seasonal natural ground and tagged broad-leaf tint with no new textures, gameplay, legacy or saved changes | `src/game-core.js`, `src/world-shaders.js` | Native bounded palette and real mobile WebGL seasonal comparisons | Original native visual polish, 3.10 |

| 536 | Actual County garden work guards and shared hose breakfast/work shortage preview, explicit override only above final-bottle floor, unchanged crops and legacy | `src/game-core.js` | Native stale/danger/cancel/finite stock and actual mobile garden tests | Original native system, 3.11 |

| 537 | Read-only three scheduled breakfast water budget and actual 30-minute cleaning comparison, based on real filter/rain/current roster | `src/survival-clock.js`, `src/field-planning.js`, `src/game-core.js` | Native exact timed-event comparisons plus real mobile forecast/navigation | Original native planning, 3.12 |

| 538 | Opt-in County next-breakfast morning assignment uses actual roster, edible stock and protected spare ration, selects real available ordinary supply route | `src/survival-clock.js`, `src/game-core.js`, `src/field-planning.js` | Native exact morning dispatch/no-spare/medical exhaustion/legacy and actual mobile assignment and return | Original native system, 3.13 |

| 539 | Read-only three scheduled breakfast meals projection using individual actual shared food expiry, existing cold power, ripe enabled garden and tins; no double-counting | `src/survival-clock.js`, `src/field-planning.js`, `src/game-core.js` | Native actual timed breakfast parity and actual mobile overview | Original native planning, 3.14 |

| 540 | Outdoor shelter priority includes actual cold strain and short nearest known roofed refuge list with recorded opening condition, real local mark or remote travel quote | `src/field-planning.js` | Native known-only/remote/stale guards and actual mobile shelter navigation | Original native survival navigation, 3.15 |

| 541 | Actual urgent County Field plan shared meal/bottle directly at safe Red Pine, protected reserve/stale/danger checks and existing need/intake accounting | `src/field-planning.js` | Native exact stock, need, quote/cancel and actual mobile use | Original native survival quality of life, 3.16 |

| 542 | Nearby County infected irregular muted fabric marks instead of block-like protruding patches; reduced geometry and explicit mode cache separation | `src/actor-render.js` | Native exact distance/legacy/hero parity and actual WebGL visual comparison | Original native visual polish, 3.17 |

| 543 | Actual empty-tray crop comparison of stages, yields and existing earliest/rain-only harvest dates; remote read-only and guarded existing local plant action | `src/survival-clock.js`, `src/game-core.js` | Native actual rain-only growth parity and actual mobile garden navigation | Original native survival planning, 3.18 |

| 544 | Actual County roadside visitor conversation records and ordinary deal snapshot merged into existing rare Survivor meetings journal, route review without live tracking | `src/game-core.js` | Native physical/no-passive record, prior rare journal, fresh mobile Cal deal and fixture-assisted Len/Dee recruitment | Original native narrative memory, 3.19 |

| 545 | Conditional County walking outing budget uses chosen outward pace, optional normal-effort stop and normal return to Four Corners, actual need/time calculations and explicit limits | `src/game-core.js` | Native exact actual routes, pressure/legacy isolation and actual mobile read-only review | Original native survival planning, 3.20 |

| 546 | Original subtle pitched County roof surface wear on packing shed, forester cabin and boathouse; bounded 42 triangles, no textures, gameplay or changed collision | `src/game-core.js` | Native deterministic plane and roof/collision regression, actual County WebGL comparison | Original native visual polish, 3.21 |

| 547 | Red Pine Field plan actual next watch condition, fence, doorway and recorded pressure; critical local safety priority, remote read-only and guarded actual navigation | `src/field-planning.js` | Native exact night projection and physical/stale guards, actual mobile safety review and local repair | Original native settlement planning, 3.22 |

| 548 | Actual visible alarmed County roadside visitor context with guarded quiet five-minute wait, existing needs/routines and no granted trust, stock or meeting | `src/game-core.js` | Native actual alarm, physical/stale/danger guards and clock/ownership; actual mobile contextual UI | Original native survivor AI interaction, 3.23 |

| 549 | County critical hunger/thirst HUD opens actual guarded Field plan, acute bleeding/expiry/fever before stable injury and immediate known dressing ledger | `src/game-core.js`, `src/field-planning.js` | Native priority/stale/stock and actual mobile HUD consumption | Original native HUD quality of life, 3.24 |

| 550 | County town business mesh clip rejection reuses existing exact projection per direct/reflection pass, physical unchanged and legacy preserved | `src/game-core.js` | Native actual bounded mesh checks and real identical GPU pixel/draw submission comparison | Original native performance optimization, 3.25 |

| 551 | Real deferred startup script progress and explicit retry panel if core cannot open, existing build mismatch/graphics precedence, no save operation | `index.html`, `vendor/startup-panel-v1.js`, `sw.js` | Native startup/atomic cache regression and actual blocked-core recovery with existing save | Original native phone startup reliability, 3.26 |

| 552 | Exact declaration-only extraction of existing item ownership, local storage, pack/gear and food clock into versioned inventory runtime; no gameplay change | `src/inventory-runtime.js`, `src/game-core.js`, toolchain and worker | Exact retained/moved AST, native inventory and offline regressions, actual mobile pack and mixed-build checks | Original native modular foundation, 3.27 |

| 553 | County streamed surface cell exact Float32 bounds and conservative clip rejection after original eligibility, actual foliage margin and unchanged indoor/legacy/physical world | `src/game-core.js` | Native actual cell/draw/owner parity and actual mobile GPU framebuffer and submission comparison | Original native performance optimization, 3.28 |

| 554 | Physical nearby fed/finished resident mentorship for actual existing gardening, handwork and cookery, finite 30-minute lesson and one point per subject per day | `src/game-core.js` | Native exact daily/time/skill/stock/physical/stale guards and real mobile mentor UI | Original native community gameplay, 3.29 |

| 555 | County Field plan actual over-capacity load and carried larger backpack, guarded direct pack/locker review and explicit existing equip action | `src/field-planning.js` | Native exact capacity/stale/priority/ownership and genuine mobile overload/storage | Original native inventory usability, 3.30 |

| 556 | County Field plan held-tool condition and direct actual carried equipment comparison, including broken gear and guarded explicit equivalent equip | `src/field-planning.js` | Native exact stale/danger/ownership/time and actual mobile held tool review and swap | Original native inventory usability, 3.31 |

| 557 | County living actor ground contact shadows follow actual submitted companions and infected nearest the player; same four uniform slots and legacy/underground behavior | `src/game-core.js`, `src/actor-render.js` | Native bounded actual submission guard and actual mobile rendered shadow/legacy regression | Original native visual grounding, 3.32 |

| 558 | County Len/Dee post-trade invitation displays actual unavailable reason for danger, distance/alarm, cot and cooldown without changing original recruitment | `src/game-core.js` | Native reason/legacy guard parity and actual mobile dialogue/arrival regression | Original native usability, 3.33 |

| 559 | County Field plan accepted pending resident arrival and first breakfast timing, quiet local direct alarm review, existing needs/stock priority | `src/field-planning.js` | Native actual pending times/legacy/stale guards and actual mobile invite/arrival alarm workflow | Original native community planning, 3.34 |

| 560 | County Field plan unprotected Red Pine entrance, exact remaining original watch and door material/time quote and guarded local project review | `src/field-planning.js` | Native exact requirements/priority/ownership and mobile real project review regression | Original native shelter planning, 3.35 |

| 561 | County Field plan actual scheduled local shared breakfast coverage and shortages, current fresh expiry and no assumed personal stock or future returns, guarded existing forecast | `src/field-planning.js` | Native exact coverage/expiry/stale/danger guards and actual mobile breakfast preview regression | Original native shared-table usability, 3.36 |

| 562 | Genuine playtest fix: fed Len's actual completed idle morning shift recorded as Rested (no work action) qualifies for original local teaching; no invented duties or stock | `src/game-core.js` | Native real breakfast/idle shift, stale/danger and missing record guards plus actual saved genuine resident lesson | Original native gameplay bug fix, 3.36 |

| 563 | Nearby County hero curved trouser pocket/flap and tapered knee cloth panel instead of protruding blocks, actual grime/condition and original bones/ownership | `src/actor-render.js` | Native mesh/rig/legacy parity and actual mobile WebGL render comparison | Original native visual tailoring, 3.37 |

| 564 | Quiet County Field pack nearby overlapping physical interaction alternatives, rechecked original default and eligible local diner/door/shelter/visitor/bundle choices | `src/field-planning.js` | Native physical/danger/stale/legacy tests and actual mobile entrance overlap interaction | Original native mobile usability, 3.38 |

| 565 | County actual searched-containers ordinary take-all load/capacity forecast on entry, exact scrap units and guarded existing bulk quote rechecks current load | `src/game-core.js` | Native exact finite preview/stale/local stock and actual mobile pantry overload/explicit take | Original native mobile inventory usability, 3.39 |

| 566 | Quiet County local choice menu also exposes actual physically reachable ordinary town supply, county fixture, furniture and crate search under an overlapping default | `src/field-planning.js` | Native physical search and danger/stale guards, actual mobile Penny/stop overlap and finite loot regression | Original native field usability, 3.40 |

| 567 | Original shelter/rest/grounds/perimeter runtime isolated in versioned local module with exact declaration and retained-core AST, offline/startup guard | `src/shelter-runtime.js`, `tools/toolchain/verify-shelter-extraction.mjs` | Exact extraction proof, native, offline mixed release and actual mobile construction/save | Original native architecture, 3.41 |

| 568 | Quiet local combined filter/watch/door materials planning, actual separate carried and recorded stock, exact double scrap load, guarded ledger review | `src/field-planning.js` | Native exact budget, danger, stale, completion and legacy tests; actual mobile review and offline persistence | Original native mobile survival planning, 3.42 |

| 569 | Starting diner worn bevelled laminate counter and shaped register, within original appearance footprint and real loot worktop elevation | `src/game-core.js` | Native deterministic bounded geometry and collision/stock parity plus mobile WebGL before/after static draw comparison | Original native visual polish, 3.43 |

| 570 | Actual recorded home materials budget during outings, remote record clearly distinguished, local locker remains physically guarded and stale stock rechecked | `src/field-planning.js` | Native known/unvisited, current stock, stale/danger/local and legacy tests; actual mobile/outings review | Original native field usability, 3.44 |

| 571 | Near County hoodie shoulder strap follows curved chest and shoulder to existing backpack, same 12 triangles per strap | `src/actor-render.js` | Native exact indices, unchanged rig/far/NPC/no-pack and actual mobile WebGL fixed pose | Original native visual tailoring, 3.45 |

| 572 | Near County cosmetic cap rounded bill and actual wool cap rolled cuff rather than baseball visor, exact original triangle budget | `src/actor-render.js` | Native exact indices, no cap/far/rig/legacy and actual mobile WebGL fixed pose | Original native visual tailoring, 3.46 |

| 573 | Original local walk, county approach, supply bearing and outing runtime separated in versioned local declaration-only module | `src/route-runtime.js` | Exact original AST proof, route regression, native and offline mixed release plus actual mobile physical route | Original native architecture, 3.47 |

| 574 | Existing Red Pine safety forecast includes actual installed wear repair budget, finite work hammer time and guarded recorded scrap review | `src/field-planning.js` | Native actual manual repair costs, stale/danger/remote, actual mobile repair and offline ownership | Original native survival planning, 3.48 |

| 575 | Authored weathered board, hinge and hardware detail for the actual installed Red Pine door including broken remnants, preserved collision and wear | `src/game-core.js` | Native bounded open/closed/broken geometry, existing actual behavior and mobile physical construction/repair/offline | Original native shelter visual polish, 3.49 |

| 576 | Local field and county outing review show actual health, dressings, held tool wear and carried load with guarded known dressing ledger | `src/field-planning.js`, `src/route-runtime.js` | Native exact kit, live stale guard, original time/ownership and actual mobile read-only route | Original native survival planning, 3.50 |

| 577 | Local fitted Red Pine door status stays visible after construction, actual state/wear/occupancy and guarded in-reach original menu | `src/field-planning.js` | Native explicit original close/open, stale/danger/remote and actual mobile construction/operation/offline | Original native mobile shelter usability, 3.51 |

| 578 | Actual recorded Red Pine breakfast coverage remains available during outings with direct known meal/water ledger filters, no remote transfer | `src/field-planning.js` | Native exact remote record and expiry/ownership/stale/danger/local guard, actual mobile and offline | Original native community survival planning, 3.52 |

| 579 | Mobile Field plan priority/optional action tabs with fixed Back/Resume, original controls and guards retained | `src/field-planning.js`, `index.html` | Native exact grouping and actual mobile portrait/landscape navigation, original action review | Original native interface polish, 3.53 |

| 580 | Actual partial Red Pine return route ending at recorded shut door now explains the physical obstruction and original open-to-continue interaction | `src/route-runtime.js`, `src/game-core.js` | Native actual geometry/route restoration and legacy, mobile physical approach/door/offline | Original native navigation usability, 3.54 |

| 581 | Local Field plan direct original breakfast basket review when shortage and eligible supplies exist, exact pack goals and explicit transfer retained | `src/field-planning.js`, `src/game-core.js` | Native original basket and live guards, actual mobile transfer and next breakfast/offline | Original native community interface polish, 3.55 |

| 582 | Optional existing home alarm before urgent hunger/thirst using original rest rates and physical guards | `src/shelter-runtime.js` | Native real clock and finite stock, stale and unsafe rejection, actual mobile alarm and offline | Original native survival planning, 3.56 |

| 583 | Known Red Pine garden tray/stage/expiry and exact existing harvest outlook available in field plan, guarded local access and remote record | `src/field-planning.js` | Native original growth-time and stale/remote/safety parity; actual mobile local planting, remote outlook and offline | Original native survival interface, 3.57 |

| 584 | Actual cress/pea tray stages rendered as native ridged foliage, lower mature triangle count and visible remaining harvest | `src/game-core.js` | Native deterministic bounded geometry, original date/portion invariance and actual mobile WebGL stage comparison | Original native garden visual polish, 3.58 |

| 585 | Actual garden crop outlook compared to next resident breakfast, conditional timing and original ripe-only policy preserved | `src/field-planning.js` | Native exact clock boundary, expiry and no phantom meals; actual mobile original sharing/rain/next breakfast/offline | Original native community survival planning, 3.59 |

| 586 | Current county district visible amber crate default compass and optional collision-aware contact-clear local approach, original finite search unchanged | `src/route-runtime.js`, `src/game-core.js` | Native all district routes/record invariance and actual mobile physical walk/search/offline | Original native navigation usability, 3.60 |

| 587 | One finite loose-fittings scrap per searched empty Fir cupboard, explicit physical work and actual tool wear, storage unaffected | `src/game-core.js` | Native independent ownership, exact clock/wear, stale/remote/unsafe protections and actual mobile finite action/offline | Original native survival material recovery, 3.61 |

| 588 | Previously searched empty cupboard fitting leads in actual home project budget, original stock untouched and physical local guide only | `src/field-planning.js` | Native actual stock separation, one-time feature and stale/remote guards; actual mobile review/route and offline | Original native survival planning, 3.62 |

| 589 | Distinguish self versus other actual fitted diner door obstruction, local correct swing advice and original occupancy preserved | `src/shelter-runtime.js`, `src/field-planning.js` | Native exact occupancy parity and stale/remote, actual mobile blocked/clear original door interaction | Original native survival interface, 3.63 |

| 590 | Existing finite personal meal/water prep inside ordinary 15/30/60-minute county short rest, selected interval and local guard preserved | `src/game-core.js` | Native actual no-time prep, exact original rest and stale/remote/door guards; actual mobile shelter prep/offline | Original native survival interface, 3.64 |

| 591 | Actual irrigation-only catch/can/glove and hose/filter state in garden Field plan, original guarded local actions | `src/field-planning.js` | Native exact stock, stale/remote/danger guards; actual mobile bucket/can transfer/consumption and offline | Original native gardening interface, 3.65 |

| 592 | Secured county refuge rest distinguishes unaware occluded outside nearby patrol from actual visible/interior/opening or investigating threat | `src/game-core.js` | Native real wall, active threat/door/hatch and original time parity; actual mobile closed room rest and blocked alert | Original native survival simulation, 3.66 |

| 593 | Actual recorded community/weather alarm times in original bounded county refuge short/cot rest options without extending limits | `src/game-core.js` | Native exact event, overlap/time/remote guards and actual mobile timed rest/offline | Original native survival planning, 3.67 |

| 594 | Current district mapped visible crate and building entrance in phone Field plan, direct original guarded routes and known-only records | `src/field-planning.js` | Native exact current district/unknown/stale/remote guards, actual mobile route and offline | Original native navigation usability, 3.68 |

| 595 | Local county door and side hatch self/other obstruction feedback, unchanged physical geometry | `src/game-core.js` | Native original occupancy geometry and stale guards; actual mobile local doorway and hatch operations | Original native survival usability, 3.69 |

| 596 | Actual local refuge condition and separate rest gate in the mobile Field plan | `src/field-planning.js` | Native real occlusion and live stale/remote/needs guards; actual mobile original shelter rest | Original native survival planning, 3.70 |

| 597 | Current sub-minute recorded community/weather event accessible via original one-minute short rest, event summary in confirmation | `src/game-core.js` | Native exact original clock, needs, event and guard; actual mobile near-minute breakfast | Original native survival clock usability, 3.71 |

| 598 | Optional mapped district road compass bearing during actual blocked travel and truthful action feedback | `src/route-runtime.js` | Native real pressure and stale/remote guards; actual mobile bearing and original denied travel | Original native navigation usability, 3.72 |

| 599 | County door/hatch visible hardware and physical saved damage on both faces of actual leaf | `src/game-core.js` | Native deterministic bounded geometry and unchanged colliders; actual WebGL opening and wear screenshots | Original native environment art, 3.73 |

| 600 | Current action context suppresses only default crate bearing; bounded responsive compass label preserves actual distance | `src/route-runtime.js`, `src/game-core.js` | Native exact context/explicit marker and responsive label bounds; actual mobile HUD | Original native phone visual usability, 3.74 |

| 601 | Concise live pursuit/action HUD and route denial from unchanged original pressure predicate | `src/game-core.js`, `src/route-runtime.js` | Native exact old predicate, real visible/occluded/action/legacy and actual mobile HUD | Original native phone survival usability, 3.75 |

| 602 | Contextual local refuge access from mobile Pack Field tab even beside a physical fixture | `src/field-planning.js` | Native local stale/remote/pressure original gates; actual mobile pack shortcut and shelter interaction | Original native phone menu usability, 3.76 |

| 603 | Bounded local short-rest history with actual before/after needs, crossed event times and recorded breakfast results | `src/game-core.js` | Native exact time, current vs snapshot, actual breakfast and independent cot/remote guards; actual mobile summary and offline | Original native survival simulation readout, 3.77 |

| 604 | Compact unified refuge/return context in phone Field tab, no hidden warnings or actions | `src/field-planning.js`, `index.html` | Native exact local and route state, actual mobile layout with visible actions | Original native phone navigation usability, 3.78 |

| 605 | Home alarm parity for known sub-minute events, existing minimum and exact event clock | `src/shelter-runtime.js` | Native exact original home rest, needs, legacy and actual breakfast; actual mobile home alarm/offline | Original native survival clock usability, 3.79 |

| 606 | Relevant urgent supply filter and actual unsearched map landmark fallback when known stock is empty | `src/field-planning.js`, `src/game-core.js` | Native no stock leak, stale/local guards, actual mobile selection and physical route | Original native survival navigation usability, 3.80 |

| 607 | Contextual count button on mobile HUD for overlapping actual nearby actions, original primary preserved | `src/game-core.js`, `src/field-planning.js`, `index.html` | Native exact choice/stale/pressure guards and actual mobile portrait/landscape | Original native phone interaction usability, 3.81 |

| 608 | Original soft roadside bag models and visual only actual searched finite contents | `src/game-core.js` | Native bounded deterministic meshes and no hidden stock; actual mobile visible closed/open/empty and original loot | Original native environmental art, 3.82 |

| 609 | Actual neutral maintenance cover local map marker and original physical route, unsearched list only while unknown | `src/route-runtime.js`, `src/game-core.js`, `src/field-planning.js` | Native exact local route and finite guard; actual mobile map and walk | Original native navigation usability, 3.83 |


| 610 | Optional finite service recess sorting with known leftover supplies, actual load preview and one-time direct search parity | `src/game-core.js` | Native exact time and finite ownership, stale/remote/unsafe/legacy guards, actual mobile selective salvage and offline | Original native survival inventory, 3.84 |


| 611 | Explicit ordinary-loot basket for existing searched town, county fixture and Fir cupboard flows | `src/game-core.js` | Native exact mixed-weight totals, cancel, stale/remote/unsafe and legacy guards; actual mobile quantity choice and offline | Original native phone inventory usability, 3.85 |


| 612 | Direct contextual sorting access, stable paired controls and actual visible maintenance leftovers | `src/game-core.js`, `index.html` | Native exact original guard and bounded deterministic stock art; actual mobile direct sorting, portrait/landscape and finite leftovers | Original native phone inventory and environmental fidelity, 3.86 |


| 613 | Narrow actual-player orthographic roof-edge cutaway at town blind strips | `src/game-core.js` | Native exact bounded ray/roof geometry, legacy and physical invariance; actual mobile cutaway in isometric world | Original native camera readability, 3.87 |


| 614 | Conditional safe-home rain wait recommendation and direct original alarm review, with actual breakfast/work reserves | `src/field-planning.js` | Native exact rate/stock/late/unsafe/remote parity; actual mobile genuine-like before-rain local plan and original alarm | Original native survival planning, 3.88 |


| 615 | Original rounded installed rain collector, real wear-dependent cartridge and matching expanded drum | `src/game-core.js` | Native deterministic bounded geometry, capacity/stock/collision invariance; actual mobile WebGL installed clean and worn collector | Original native environment art and state readability, 3.89 |


| 616 | Empty filtered ledger offers actual mapped unvisited/partially searched county buildings and original route review | `src/field-planning.js`, `src/route-runtime.js` | Native read-only record, no hidden loot, fully searched/stale/remote/unsafe and actual mobile route review | Original native navigation usability, 3.90 |


| 617 | Optional installed collector expansion material/load/clock review via original local work and recorded ledger | `src/field-planning.js`, `src/survival-clock.js` | Native exact next-rain boundary, remaining capacity, source/stale/local/legacy guards; actual mobile original catchment fitting | Original native sustainable base planning, 3.91 |


| 618 | Real Day 7 detached garden tray bug fixed: resident resolves actual post-breakfast tray, not replaced object | `src/game-core.js` | Native exact last crop, multiple residents, missed meal/watch/rest, no duplicate job, save; actual mobile garden breakfast replants dry cress | Original native resident survival fix, 3.92 |


| 619 | Actual resident morning record separate from next forecast, local or remote read-only shift notes | `src/field-planning.js`, `src/game-core.js` | Native real breakfast and duty, missed/arriving/departed, stale/legacy/read-only; actual mobile remote record and offline | Original native community readability, 3.93 |


| 620 | Original county individual loot and storage actions use exact finite source, physical guard and successful furniture refresh | `src/game-core.js`, `src/field-planning.js`, `src/inventory-runtime.js` | Native stale/remote/unsafe/duplicate/gear and legacy parity; actual mobile original one-item pickup and storage | Original native finite inventory safety fix, 3.94 |


| 621 | Conditional minimum watch repair and actual known finite cupboard salvage leads in safety plan | `src/field-planning.js` | Native current pressure/full budget distinction, finite known sources, stale/unsafe/remote; actual mobile original mark and repair | Original native survival/base planning, 3.95 |


| 622 | Actual stage/rain timing window, explicit missed watering when rain arrives too early, original guarded soil/rain alarms | `src/survival-clock.js`, `src/field-planning.js` | Native exact same-cut/early/late/final/remote/stale, actual mobile rain before soil and manual watering | Original native sustainable garden usability, 3.96 |


| 623 | Original home alarm confirmation retains fixed wake time after explicit guarded finite preparation; needs alarms recalculate | `src/shelter-runtime.js` | Native exact time, actual carried and protected locker prep, stale/remote/unsafe and needs alarm, actual mobile sleep and original prior regression | Original native mobile survival UX, 3.97 |


| 624 | Exact one-portion personal and shared-breakfast tradeoff plus conditional next water interval in actual local garden / urgent Field plan | `src/field-planning.js`, `src/game-core.js` | Native current and projected needs, actual crop/meal reserve, remote/unsafe/expired guards; actual mobile original crop consumption | Original native survival resource planning from genuine Day8, 3.98 |


| 625 | Original spatial lunge-commit foot scuff with local surface envelopes and existing mute/muffle, once at actual wind-to-charge transition | `src/audio-runtime.js`, `src/infected-ai.js` | Native exact transition/mute/timing/RNG and surface proof, actual mobile WebAudio nodes and lunge regression | Original procedural effects, 3.99 |


| 626 | Nearby visible infected wet-ground scuffed sole geometry using actual stride contact, shared bounded transient print renderer | `src/game-core.js`, `src/infected-ai.js`, `src/actor-render.js` | Native actual stride/visibility/ground/expiry and mesh budget; actual mobile WebGL wet-contact rendering | Original native visual environment detail, 4.00 |


| 627 | Coldwater original route budget distinguishes daily raw stock, filter wear, minimum road-plus-treatment time and pre-drink critical needs | `src/route-runtime.js` | Native actual quote and original route parity; actual mobile route review | Original native field hydration planning, 4.01 |


| 628 | Existing finite Fir Street and secured road stove can prepare one actual carried raw portion with 20 minutes of heat, guarded confirmation | `src/game-core.js` | Native actual road/house heat, finite source, time, stale/unsafe/remote/expired rejection; actual mobile stove treatment and offline | Original native survival resource alternative, 4.02 |


| 629 | Optional actual local amber-crate approach side selection on original route geometry with default parity and stale/pursuit guard | `src/route-runtime.js`, `src/game-core.js`, `src/field-planning.js` | Native actual alternate path/default/geometry/stale and remote; actual mobile original map review and chosen bearing | Original native phone-first exploration usability, 4.03 |


| 630 | Explicit bounded awake waiting inside shut quiet Red Pine with ordinary deprivation, fatigue/strain, event timing and no sleep benefits | `src/shelter-runtime.js`, `src/game-core.js`, `src/field-planning.js` | Native actual time/needs/fatigue/rain and stale/danger/remote guards; actual mobile wait and genuine dry-spell play | Original native survival time choice, 4.04 |


| 631 | Actual shared sealed meal/water samples on existing Red Pine table edges, bounded original native low-poly meshes | `src/game-core.js` | Native exact finite stock/geometry caps, original transfer and legacy; actual mobile WebGL rendering/stock change | Original native environmental stock storytelling, 4.05 |


| 632 | Existing actual shortage/fatigue condition reflected in restrained hero neutral posture and walking foot lift, same rig/geometry and no mechanical effect | `src/actor-render.js` | Native actual condition/pose and action/legacy parity; actual mobile WebGL posed mesh and no extra geometry | Original native visual character condition, 4.06 |


| 633 | Manual June two-stop resource tradeoff: finite one meal + renewable one clean bottle, 135-min exact return and one carried ration/one daily trip | `src/game-core.js`, `src/survival-clock.js`, `src/field-planning.js` | Native finite pool/cost/timing/save/legacy and actual two-stop route quote/return mobile | Original native community survival choice, 4.07 |


| 634 | Read-only actual shortage recovery comparison for awake/rest and explicit carried provision hypotheses, separate needs-only vs actual stamina cap | `src/field-planning.js`, `src/game-core.js` | Native original strain math/limits/provision/no mutation; actual mobile Condition review and original consumption parity | Original native phone-first survival condition usability, 4.08 |


| 635 | One finite actual empty Red Pine pantry fitting opportunity with original salvage time/wear, guarded local review and persisted exhaustion | `src/game-core.js`, `src/field-planning.js` | Native exact empty pantry/finite source/tool/time/remote/unsafe/stale and save; actual mobile original pantry salvage | Original native base maintenance material, 4.09 |


| 636 | Conditional next-breakfast Len watch choice with current recorded pressure, no-guard vs completed-guard repair comparison, food/water and rota | `src/shelter-runtime.js` | Native original guard pressure/repair/table/rota read-only; actual duty dialogue and unchanged assignment | Original native community/base planning, 4.10 |


| 637 | Actual current completed guard visible on evening lookout through original safe route and native head scan | `src/game-core.js`, `src/actor-render.js` | Native exact shift/door/route/rig/no mutation, actual mobile WebGL and prior duty | Original native resident presence, 4.11 |


| 638 | Optional two/four-hour awake intervals in the actual shut diner, exact original hourly patrol/safety breaks and recorded events | `src/shelter-runtime.js` | Native repeated clock parity, explicit stale/unsafe/interruption, existing short path and actual mobile wait/reload | Original native phone-first time management, 4.12 |


| 639 | One additional finite garage parts-bench fitting, unified actual known repair/catchment sources and original walking marks | `src/game-core.js`, `src/field-planning.js` | Native exact finite gear/stock/tool/time, routes/read-only and original pantry/fittings; actual mobile local work/reload | Original native grounded maintenance and navigation, 4.13 |


| 640 | Original Red Pine wall clock and notice-board detail; real minute/hour hands, bounded detail and same wall footprint | `src/game-core.js` | Native exact clock phase, finite geometry, no RNG/state, reduced detail; actual mobile WebGL and real clock advancement | Original native environment art and diegetic time, 4.14 |


| 641 | Actual next duty conversation garden alternative, recorded stage/rain ordering, current table portions/work reserves and conditional actual job | `src/shelter-runtime.js` | Native original growth and breakfast/duty parity, no state changes; actual mobile choice and unchanged duties | Original native base planning, 4.15 |


| 642 | Optional cautious local guide around actually visible nearby infected, original grid and safe outward departure, snapshot-only warning | `src/game-core.js`, `src/route-runtime.js` | Native ordinary/visible/occluded/blocked/inside and persisted mode; actual mobile map/guide/reload | Original native phone-first navigation, 4.16 |


| 643 | Visible next recorded home event with simultaneous events and direct original awake quote from Rest tab | `src/game-core.js`, `src/shelter-runtime.js` | Native exact event order/stale/safe/remote and existing wait parity; actual mobile shortcut/reload | Original native mobile base navigation, 4.17 |


| 644 | Unified original Len maintenance assignment and current upkeep/next recorded filter-wear preview | `src/game-core.js`, `src/shelter-runtime.js` | Native original rain-before-breakfast cleaning/rest/assignment parity and read-only; actual mobile duty and actual filter state | Original native community navigation, 4.18 |


| 645 | Original captured irrigation fill and water combined into one guarded action; preserves actual transferred portion if rain changes tray mid-fill | `src/game-core.js` | Native exact original resource/time/ownership/rain overlap, stale/danger/legacy; actual mobile action and offline save | Original native mobile survival navigation, 4.19 |


| 646 | Optional direct shared dispatch with actual reserve-protection review and exact original manual outing equivalence; no personal transfer or automatic last ration use | `src/game-core.js`, `src/survival-clock.js` | Native exact pay/plan/return/trust/finite/auto/legacy and actual mobile explicit payment/reload | Original native community navigation, 4.20 |


| 647 | Correct completed same-day guard credit when next breakfast assignment changes; actual presence, departure/reinvite and visual parity | `src/game-core.js`, `src/shelter-runtime.js` | Native recorded guard/night/next duty/leave/legacy; actual mobile change and next real night | Original native community state correctness, 4.21 |


| 648 | Direct finite Float32 normal length in existing outdoor hero colour calculation, unchanged posed geometry and effectively identical colour | `src/actor-render.js` | Native multiple actual poses and original shading gates; actual browser CPU replay and WebGL parity | Original native rendering optimization, 4.22 |


| 649 | First full-width actual next-event Rest action and compact current condition/last sleep, fixed dock visible | `src/game-core.js`, `index.html` | Native unique original action and no state change, actual phone and small portrait visible tap/confirmation | Original native phone UX polish from actual screenshot, 4.23 |


| 650 | Actual watch-condition visible reclaimed slats and worn supports, original footprint/condition and reduced cap | `src/game-core.js` | Native exact condition count, finite original footprint/no RNG; actual mobile WebGL and original repair | Original native grounded environment art, 4.24 |


| 651 | Exact existing community/garden/diner declaration relocation to shelter runtime; proof of unchanged bytes and source maps | `src/game-core.js`, `src/shelter-runtime.js`, `tools/toolchain/` | Exact extraction SHA/old-source verification, native full/offline and actual mobile broad parity | Original native maintainability and core headroom, 4.25 |


| 652 | Actual inspected fitting readiness in original material reviews; separate occupied/gear/spent/fitted states and original local approach | `src/field-planning.js` | Native exact recorded status/read-only/no new availability/stale/route; actual mobile review/mark | Original native scarce-resource navigation, 4.26 |


| 653 | Practical conditional crop time using only actual can/current and recorded scheduled bucket rain; original fill/rain ordering | `src/survival-clock.js` | Native exact original rain/fill and multi-stage parity, no stock/legacy; actual mobile compare and original plant | Original native garden planning, 4.27 |


| 654 | Actual repair/home/catchment requirements can set existing carried minimum goals via explicit reviewed proposal, no changes to other goals | `src/field-planning.js` | Native exact preserve/high goals, stale project/goal/no collection/save; actual mobile goal review and ledger | Original native project planning usability, 4.28 |


| 655 | Optional compact actual Field plan summary, original guarded actions and full plan toggle | `src/field-planning.js` | Native same current facts/action/no mutation and full return; mobile compact and original priority action | Original native phone UX polish, 4.29 |


| 656 | Recent actual audible exterior entrance event, no tracking or guaranteed safety | `src/audio-runtime.js` | Native real stride/event, attenuation, muted, expiry, original state/legacy; actual phone door review | Original native accessibility and survival feedback, 4.30 |


| 657 | Existing daily finite courier can collect ordinary known town stock, original spare ration and actual pickup/return records | `src/game-core.js` | Native searched-only, finite transfer, last ration, stale/door/danger, actual notebook, old regional courier; mobile local collection and offline | Original community logistics, 4.31 |


| 658 | [Barrel 02](https://polyhaven.com/a/Barrel_02), Jorge Camacho — [CC0](https://polyhaven.com/license) | `vendor/rain-collector-v1.js` | 420 verified vertex-color triangles, exact original fitted footprint and bounded cache; native/mobile actual full/reduced/fallback and resource state | Original source integration, 4.32 |


| 659 | All three finite courier source quotes use exact existing table/work reserve facts and explicitly reviewed reserved payment | `src/shelter-runtime.js` | Native exact stale/last/ordinary/three sources/save, original pickup and actual mobile review | Original community ration logistics, 4.33 |


| 660 | Original finite logistics, dispatch, visible courier and notebook declarations move into shelter runtime unchanged | `src/shelter-runtime.js` | Original declaration hashes/source-map, native current/prior/full/offline and actual mobile courier | Original architecture maintenance, 4.34 |


| 661 | Urgent mobile field brief shows actual currently accessible local provisions and preserves original guarded actions | `src/field-planning.js` | Native actual unknown/remote/unsafe/zero stock, guarded prior action, full toggle and mobile genuine shortage | Original phone survival usability, 4.35 |


| 662 | Per-save shortage pressure preference changes only actual stamina/movement effects, original Standard exact | `src/survival-clock.js` | Native threshold parity/forecast/wounds/cold/guard/save; actual mobile preview and no free stamina | Original survival difficulty accessibility, 4.36 |


| 663 | Actual town roof bounds and fitted entrance/shutter state affect existing rain and wind level | `src/audio-runtime.js` | Native exact roof/outside/open/shut/legacy and no state, actual mobile rain and original door action | Original acoustic immersion, 4.37 |


| 664 | Explicit community salvage uses actual existing garage fitting flag and genuinely loaned carried tool with timed pickup/condition/return | `src/shelter-runtime.js` | Native finite ownership, failure/no wear, duplicate prevention, actual return and saved loan; actual mobile original resource collection | Original community logistics, 4.38 |


| 665 | Pack/ledger actual loaned and returned tool condition and local access, no duplicate or remote gear | `src/field-planning.js` | Native away/returned exact ledger/card, real pickup and old loan, actual mobile record | Original inventory clarity, 4.39 |
