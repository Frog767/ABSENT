# ABSENT · 100-resource expansion ledger

First 70 approved 27 December 2026 at 15:10; 30 more approved at 15:36. All 100 are authorized. Use free licensed versions only. Each row is complete only when there is a meaningful working use (including actual development-time tools), source/licence evidence, relevant tests and a published release. Avoid redundant runtime dependencies, keep save compatibility, mobile budgets, and offline support. The prior four approved additions are already live in 0.27–0.28 and are not counted here.

| # | Resource | Intended application | Status |
|---:|---|---|---|
| 1 | Tiled | Author an explorable map or room layout, export own data | 0.38: actual Tiled-authored maintenance annex, exported original layout, GPL editor dev-only |
| 2 | gl-matrix | Model transformations | 0.29: imported-prop vertex transforms, MIT |
| 3 | Meshoptimizer | Optimize mesh delivery and vertex/index data | 0.30: actual Kenney mesh simplification 584→432 triangles, MIT dev-only |
| 4 | Zod | Save candidate validation | 0.29: compatible Zod Mini recovery validation, MIT |
| 5 | Seedrandom | Persist deterministic world variation | 0.29: new-world visitor seed and permutation, MIT |
| 6 | Comlink | Off-thread world preparation | 0.38: actual local Comlink worker decoding wildlife frames, Apache-2; fallback native |
| 7 | Fast-check | Property regression tests | 0.29: 1,200 generated cases on shipped bundle, dev-only MIT |
| 8 | Lucide | Mobile readable UI icons | 0.30: selected equipment category icons, ISC/Feather MIT |
| 9 | ambientCG | Detailed surface textures | 0.31: Asphalt012 tagged road material, CC0 |
| 10 | Freesound | Individually verified CC0 nonmusical sound effects | 0.32: CC0 door creak and quiet conditional rain loop |
| 11 | KayKit Resource Bits | Resource props | 0.32: stock-linked cog and folded cloth, free CC0 |
| 12 | KayKit RPG Tools | Physical equipment and tools | 0.32: displayed hammer and garage wrench, free CC0 |
| 13 | Yuka | NPC steering or interaction behavior | 0.38: actual Yuka transient deer steering with native collision, MIT |
| 14 | bitECS | Manage a discrete high-volume entity system | 0.38: actual bitECS rain particle pool preserving exact positions, MPL-2 |
| 15 | glTF Validator | Validate imported geometry assets at build time | 0.30: all three derived GLBs validated zero errors/warnings, Apache-2 dev-only |
| 16 | Basis Universal | Offline compressed texture pipeline | 0.31: validated offline ETC1 texture blocks with ETC2 and fallback, Apache-2 dev-only |
| 17 | Tween.js | Visual/state-independent transition interpolation | 0.36: actual non-gameplay toast fade, MIT |
| 18 | fflate | Compressed optional save export | 0.30: compressed IndexedDB recovery copies, legacy text readable, MIT |
| 19 | Tweakpane | Developer balancing and tuning controls | 0.37: actual editable local survival balance simulator, export and reset, MIT dev-only |
| 20 | Game-icons.net | Attributed inventory icons | 0.30: food and first aid resource icons by Delapouite, CC BY 3.0 |
| 21 | Recast Navigation | Offline navigation mesh or new map district | 0.38: actual Recast Detour precomputed known-cache routes, MIT + Zlib dev-only |
| 22 | ROT.js | Visibility or underground rooms | 0.38: actual ROT.js cell visibility masks for original annex, BSD-3 dev-only |
| 23 | Mistreevous | NPC behavior tree distinct from existing state | 0.38: actual Mistreevous deer behavior tree, MIT |
| 24 | D3-Delaunay | District distribution or procedural layouts | 0.38: actual D3-Delaunay annex district labels, ISC dev-only |
| 25 | Fuse.js | Inventory search | 0.30: fuzzy carried-equipment search, Apache-2 |
| 26 | TinyQueue | Prioritised scheduled events | 0.33: priority queue for discrete survival clock advances, ISC |
| 27 | SunCalc | Sun, dusk, moon calculation | 0.33: fictional world moon phase and subtle night lighting, BSD |
| 28 | WebGL Noise | Environment shader variation | 0.36: actual Ashima simplex source compiled and baked cloud texture, dev-only MIT |
| 29 | Stats.js | Developer frame performance measurement | 0.37: actual local frame counter and repeatable measurements, MIT dev-only |
| 30 | Spector.js | Developer WebGL diagnostic capture | 0.37: actual local WebGL capture and true draw/triangle summary, MIT dev-only |
| 31 | axe-core | Actual accessibility audit/regression | 0.37: actual audit and scoped accessible markup fix; MPL-2 dev-only |
| 32 | Vitest | Repeatable development-only tests | 0.29: four test cases in shipped-bundle property suite, MIT |
| 33 | Quaternius Cars | Vehicles | 0.32: selected detailed sedan replaces two central cars, CC0 |
| 34 | Quaternius Animated Animals | Wildlife | 0.34: actual deer walk samples and rare skittish wildlife, CC0 |
| 35 | Quaternius Animated Fish | Fishing | 0.34: fish swim samples and renewable spring fishing/cooking loop, CC0 |
| 36 | Quaternius Ultimate Buildings | New exterior variety | 0.34: masonry and roof conduits on existing exterior, CC0 |
| 37 | Quaternius Downtown City MegaKit | Urban district objects | 0.34: window frames and cornice on original clinic/garage, free CC0 |
| 38 | Quaternius Modular Men | Survivor mesh variety | 0.31: fitted near hero hoodie and local worker vest, CC0 |
| 39 | KayKit Restaurant Bits | Diner props | 0.32: fixed Red Pine stove and cooking pot, free CC0 |
| 40 | KayKit City Builder Bits | Street clutter | 0.32: selected dumpster and fire hydrant in existing scenery, free CC0 |
| 41 | MakeHuman | Realistic character proportion mesh exports | 0.31: near anatomical head/eyes on original rig, core asset CC0 |
| 42 | EZ-Tree | Natural foliage meshes and LOD | 0.31: six optimized natural tree templates, MIT dev-only |
| 43 | Sketchfab CC0 | Individually verified scanned prop | 0.31: Chester Telegraph Relay verified listing, direct creator data CC0 |
| 44 | Smithsonian Open Access | Individually verified CC0 scan | 0.31: distinct Morse-Vail Telegraph Key CC0 scan |
| 45 | CGBookcase | PBR surface material | 0.31: concrete wall material on existing concrete pads, CC0 |
| 46 | TextureCan | Weathered surface material | 0.31: weathered brick surface on Fir St 17, CC0 |
| 47 | 3DTextures | Additional surface material | 0.31: Wood Planks 012 surface on original floor planks, CC0 |
| 48 | KayKit Forest Nature | Distant foliage/clutter | 0.31: selected grass and shrub mesh details, free CC0 |
| 49 | Materialize | Offline texture material authoring | 0.33: faithful GPL-3 offline source adaptation generated v2 brick-relief atlas; source alone separate from runtime |
| 50 | GLSL Film Grain | Optional atmospheric grain, performance-tested | 0.36: actual upstream two grain frames baked and used subtly, MIT |
| 51 | InkJS | Persistent branching interactions | 0.33: original branching Len duty conversation, MIT |
| 52 | Tracery | Varied lore and survivor reports | 0.33: generated original daily bulletin records, dev-only |
| 53 | JSON Rules Engine | Conditional world events | 0.33: rule-driven base inspection and saved report, ISC |
| 54 | Faker JS | Offline fictional identity data | 0.33: fictional bulletin identities generated offline, MIT |
| 55 | Wave Function Collapse | Procedural map/room patterns | 0.38: actual WFC floor-state patterns in authored annex, MIT dev-only |
| 56 | Poisson Disk Sampling | Natural scatter | 0.38: actual Poisson Disk Sampling four finite cache placements, MIT dev-only |
| 57 | Bezier.js | Curved world paths | 0.38: actual Bezier.js curved service-line geometry, MIT dev-only |
| 58 | Earcut | Irregular planar geometry | 0.38: actual Earcut triangulated floor overlay around a hole, ISC dev-only |
| 59 | Quaternius Survival Pack | Physical survival props | 0.34: actual stock-linked water bottle and aid case, CC0 |
| 60 | Quaternius Animated Zombie Pack | Infected mesh/animation variations | 0.32: calm stationary idle pose samples, original rig retained, CC0 |
| 61 | Quaternius Ultimate Crops | Visible growth stages | 0.34: actual lettuce growth stages on optional third crop, CC0 |
| 62 | Quaternius Farm Buildings | Farm sites | 0.34: existing Orchard shed replaced by footprint-fitted Small Barn, CC0 |
| 63 | Quaternius Ultimate House Interior | Furnished enterable rooms | 0.34: fitted existing fridge and stool, CC0 |
| 64 | Quaternius Modular Streets | Street/building approach variety | 0.32: real roadside parking sign, CC0 |
| 65 | Kenney Particle Pack | Visible environmental particles | 0.34: original near rain sprite and subtle running dust, CC0 |
| 66 | ZzFX | Original nonmusical sound effects | 0.30: actual generated original nonmusical radio static, MIT dev-only |
| 67 | Kenney Interface Sounds | Inventory/crafting sound feedback | 0.30: selection clip on successful crafting, CC0 |
| 68 | SortableJS | Touch inventory interaction | 0.37: actual touch pack reorder, accessible arrow fallback and persistent display order, MIT |
| 69 | GLSL FXAA | Mobile-friendly antialiasing | 0.37: optional original FXAA with bounded FBO and native fallback, MIT + BSD-3 |
| 70 | Barlow Condensed | Readable consistent type | 0.30: local Latin 600 UI headings, OFL 1.1 |
| 71 | Graphology | Persistent faction network | 0.38: actual Graphology known contact graph from live relationship ledger, MIT |
| 72 | @ankhzet/goap | Autonomous NPC planning | 0.38: actual optional GOAP self-directed Len duty planning, MIT |
| 73 | Simple Statistics | Survival balance simulation | 0.38: actual Simple Statistics deterministic seven-day balance analysis, ISC dev-only |
| 74 | Turf.js | Spatial trade and territory operations | 0.36: actual region membership classifications in county map overlay, MIT dev-only |
| 75 | Polygon Clipping | Irregular base footprints | 0.36: actual district reach unions and overlap geometry, MIT dev-only |
| 76 | D3 Contour | Flood and hazard contours | 0.36: actual fictional elevation low/high contour map, ISC dev-only |
| 77 | USGS 3DEP | Public-domain elevation reference | 0.35: source-spectrum fictional terrain variation in streamed cells, federal PD |
| 78 | NOAA Climate Data | Seasonal weather reference inputs | 0.35: monthly climate and deterministic seasonal visual/audio rain, federal PD |
| 79 | USDA FoodData Central | In-game food nutrition reference | 0.35: tracked fictional food consumption ledger using exact generic inputs, CC0 |
| 80 | Colyseus | Local prototype co-op, no paid hosting | 0.38: actual tested Colyseus two-client localhost co-op prototype; no public hosting, MIT dev-only |
| 81 | GLSLify | Developer-time shader modules | 0.36: actual dev shader modules compiled to working atlas and math, MIT |
| 82 | Khronos Tone Mapping | Lighting/exposure reference | 0.36: actual PBR Neutral reference highlight rolloff, Apache-2 |
| 83 | GLSL Fog | Atmospheric distance fog | 0.36: actual exponential-squared fog in full graphics, MIT |
| 84 | HSLuv | Perceptual environment colour | 0.37: actual authored coherent seasonal palette, MIT dev-only |
| 85 | MSDF Atlas Generator | World text and sign atlas | 0.35: actual offline Barlow MSDF-derived native road sign glyphs, MIT dev-only |
| 86 | Oxipng | Developer PNG optimisation | 0.35: three losslessly optimized app icons (-24.76% bytes), MIT dev-only |
| 87 | TWGL | Focused WebGL helpers | 0.37: upstream static mesh buffer uploader, MIT |
| 88 | KayKit Dungeon | Basements and tunnels | 0.35: accessible original isolated cellar with actual modular tiles/walls, free CC0 |
| 89 | Quaternius Modular Ruins | Broken/abandoned structures | 0.35: rubble inside the cellar, CC0 |
| 90 | Quaternius Modular Sci-Fi | Grounded labs/bunkers free subset | 0.36: cold clinic wall vent and strip light, free CC0 |
| 91 | Quaternius Ships | Harbour or waterways | 0.34: small abandoned decorative Coldwater rowboat, CC0 |
| 92 | Quaternius Ultimate Food | Food model variety | 0.34: stock-linked bread and decorative orchard apple, CC0 |
| 93 | Quaternius Ultimate Nature | Terrain and foliage details | 0.36: selected mossy stone/log/stump off-road detail, CC0 |
| 94 | Kenney City Kit Industrial | Warehouse/factory scenery | 0.35: Ash Freight warehouse fitted to existing footprint, CC0 |
| 95 | Kenney Train Kit | Rail scenery | 0.35: damaged railway visual crossing at Ash Freight, CC0 |
| 96 | Kenney Impact Sounds | Original nonmusical foley | 0.34: actual confirmed shove and furniture movement foley, CC0 |
| 97 | Web Vitals | Local-only measurements, no telemetry | 0.37: actual local browser vitals measurement, Apache-2 dev-only |
| 98 | Lighthouse | Developer mobile PWA analysis | 0.37: actual local simulated mobile audit; no external telemetry, Apache-2 dev-only |
| 99 | Pixelmatch | Visual regression assertions | 0.35: repeatable controlled rendered fixture comparison and intentional change detection, ISC dev-only |
| 100 | Fake IndexedDB | Offline recovery tests | 0.33: legacy record migration, separate slots, corrupt-current fallback tests, Apache-2 dev-only |

0.38: 100/100 integrated in this release, including actual development-only tools and a localhost co-op prototype. Dev dependencies are not served or cached as runtime resources. Runtime licence notices in vendor/THIRD_PARTY_NOTICES.txt.
