# ABSENT · Development roadmap

All 73 selections are planned. A checkbox means the feature passes its release test in a shipped build. Early demonstrations stay unchecked until then. Versions indicate proposed order, with no fixed dates.

## Creative commitments

- Lead with open survival, where community needs, exploration and lasting consequences drive play. Use physical reactions and sound for combat. Keep the original voiced story available separately.
- Start the optional story on Day Zero in a fictional American county. Open quietly from the player’s chosen occupation. Keep the origin of an evolving infection uncertain. Seed different evolution paths and rare discoveries per campaign.
- Design for phones first. Start fresh touch survival runs in isometric 3D. Keep third person, desktop controls, readable text and adjustable rendering. Respect prior camera choices. Let environmental audio carry quiet scenes. Reserve music for emotional turns.
- Mix a custom lead with established playable survivors. Give major characters memories, agency, loyalties and contextual conversations. Allow minor survivors to gain that depth. Let tone, silence, witnesses and broken promises matter. Balance horror with affection, humour and hope.
- Link authored chapters to a changing simulation. Use a restrained butterfly cue, delayed consequences and optional spoiler-safe chapter reviews. Require consent for time skips and resolve emergencies first. Show what changed during the gap. Let play continue after narrative endings.
- Keep familiar landmarks and vary events, interiors, scarcity and factions. Track recently seen events, retire resolved stories and let places change while the player is away. Routine work runs automatically. Skills develop through practice and teaching.
- Keep combat dangerous and consequential. Let players avoid it. Support reloadable Story mode and irreversible Survival saves with playable succession and inherited history. Communities can grow from a camp into independent societies or fall apart. Leadership stays optional. Judge actions through individual values.
- Ship single-player first. Separate world data from display and input. Keep stable survivor IDs and versioned saves for future co-op.

## 0.1 · One rainy morning

A short, complete first chapter around a crossroads. Two occupations, four accessible interiors, one recurring relationship, a shelter upgrade, an infected encounter and two ways the final call can play out. Build the chapter before expanding the map.

- [ ] **Character customisation** — Choose a name, jacket and starting occupation.
- [ ] **Enterable buildings** — Walk inside each marked location and see the roof lift.
- [ ] **Hidden butterfly effects** — Carry an early decision through a save and reveal its effect later.
- [ ] **Nonviolent resolutions** — Finish the chapter without fighting.
- [ ] **Stealth mechanics** — Move quietly past an infected survivor.
- [ ] **Sound-based detection** — Draw attention by running or calling out.
- [ ] **Cinematic conversations** — Frame the speaker and keep choices readable on touchscreens.
- [ ] **Dynamic weather effects** — Transition between drizzle and a heavier shower.
- [ ] **Offline play** — Complete a downloaded game with the network switched off.

**Release checks** — Finish both openings. Walk through the same choice twice with different outcomes. Reload mid-chapter without losing inventory, trust or world state. Verify Story retry and Survival succession. Test touch and keyboard, portrait and landscape, audio off, and a no-network launch. Block release on a broken route, lost save or unreadable choice.

## 0.2 · Camera and cast update

Third-person controls and three neural character voices are in the prototype. Verify phone performance, camera clearance and subtitle pacing before signing off.

## 0.3 · Last Stop

The playable second chapter adds a voluntary time jump, an eastern bus turnout, Penny, a tunable receiver, three outcomes and a fourth voice. The town map shows heading and routes. The graphics update adds a new character model, more roadside detail and wet road reflections. The full simulation goals below remain open.

## 0.4 · Blackwater County

A 25 km² streamed county connects nine named stops. Camera distance, sprint, stealth, pursuit, close combat, provisions, mobile controls and linked survivor encounters have a first implementation. Next priorities are more varied terrain and interiors, stronger obstacle navigation, more survivor routines, combat feedback and physical phone profiling.

## 0.5 · Aftershock

Street drills isolate combat from the campaign. Directional strikes, buffered follow-ups, dodging, movement-driven strides, pursuit around obstacles and visible rush cues are implemented. Check the timing on physical phones, especially with simultaneous joystick and attack input. The character animation is still procedural.

## 0.6 · Low Light

Articulated survivors and infected, stepped strikes, a group shove and directional threats are in play. Pursuers use last observations and search nearby when they lose sight. The camera can switch shoulders. The wet street now reflects moving characters at full quality. Next, check sustained frame rate and simultaneous touch input on a physical phone and tune recovery times in crowded encounters.

## 0.6.1 · Breakaway

Street drills now include a timed, nonlethal route to the diner. Movement and combat share collision checks, action direction is sampled on press, and the HUD keeps touch buttons mounted during combat. A shove can lead into a queued strike. Old campaign saves require no conversion.

## 0.6.2 · Sidestep

Walkers, runners and the player now share collision checks during movement, knockback and rushes. Bites must land in front of the attacker. The player can retreat in guard after a punch and counter a precisely dodged rush. The tests in `node test.cjs` cover the diner doorway from both sides, crowded strikes, timing, exposed targets and Breakaway without kills.

Next, test pursuit after losing sight at the diner corner and how groups move around each other on narrow approaches. Keep no-kill escapes viable. Check the visibility and timing of ↔ and the gold Counter button on physical phones.

## 0.6.3 · Hush

The clinic stealth drill and the campaign share a stone distraction. The landing point determines what the infected hear. Sight and footsteps take priority. New checks cover line of sight, interrupted throws, the alert radius, covert clinic entry, retry and campaign isolation.

Keep the one-throw route from the starting camera viable. For the next pursuit pass, check how infected resume their patrol after a search, especially near a blocked corner or a crowded doorway. On a phone, check whether the green aiming arc is easy to see in the rain and whether the thumb can reach Throw stone while moving.

## 0.6.4 · Footwork

A player walking sideways into a timed dodge could end up just beyond counter range. Sidesteps now account for movement across the rush. The fighter turns towards the threat independently of the camera. Dodge lights up during the timing window, the outside leg leads the step, and a strike flashes where it lands. A queued, unaimed strike can wait briefly for a missed rush to enter reach. Other available targets and explicit directions take priority.

A search near the diner could finish close to a patrol point on the other side of a solid wall. The infected now path back through the door. The single-infected regression covers both sides of the diner and all four variants. Two returning infected used to deadlock when perfectly aligned in that doorway. They now pass on opposite sides. The test checks both destinations and body clearance at 40, 60 and 90 Hz.

Next, check pursuit when one attacker loses sight at a corner and another can still see the player. A 60 Hz simulation with one infected starting eight metres ahead measured 7.6 steps per second for the runner (variant 1). During a successful charge, all four variants moved 0.38–0.46 m before the bite while their leg cycle stayed still. For the next animation pass, tune stride length for speed and animate the lunge and recovery without changing collision timing. Keep the clean Breakaway and Hush routes and the full sprint dodge intact. On a physical phone, check the Dodge cue and the feel of releasing the stick before Counter.

## 0.6.5 · Pursuit

Infected now take longer strides at speed and step through a rush. Their arms and torso load, reach and settle independently of collision timing. A runner covering 4.18 m/s now takes about 3.8 steps per second, down from 7.6. When the first direction of a search is blocked, the infected tries the other side and then straight ahead. The diner test compares two hidden positions while a second infected has a clear view. Only the witness changes its route.

Next, check group pursuit at the bus and how runners rejoin after a missed flank. The existing timing tests cover dodging, a clean counter, body clearance and withdrawal. Keep those timings and the no-kill drills intact. In the portrait Chromium capture, the backpack hid much of a head-on rush. The warning ring and Dodge cue remained visible. Check an offset approach and physical phone performance next.

## 0.6.6 · Close quarters

In third person, the player's upper body fades locally when it blocks a nearby attack. The effect uses the projected positions of both characters and tests for cover. The main view draws the player separately only during an overlap. Reflections and the isometric camera retain the normal character pass.

Both runners now try the other side when a flank is blocked and remember the open side while closing in. Tests cover both directions along the bus, groups coming around either end, interrupted sight, all three shoulder positions and three zoom distances. Keep the clean escapes and counter windows intact.

Next, check overlapping attacks from different directions and transitions between running, losing sight and searching. For lighting work, keep the wind-up readable in rain and after dark. Compare the frame cost of overlapping characters at both graphics settings on a physical phone when available.

## 0.6.7 · Blindside

Blindside adds two opposing rushes. Its original warning graphics were retired in 0.7. The drill still rotates its start to suit the selected camera.

## 0.7 · Open survival

The diner, eight persistent loot sites, shared locker, rain filter, June’s supply runs, time skips and succession work independently of chapter flags. Keep the open survival slot separate from the existing story. No timed button changes, enemy symbols, rear warnings, hit markers or stone reticles. Keep the sidestep counter available on Strike. The 29 voiced story lines stay in the optional campaign.

## 0.7.1 · Searching by ear

Searching away from the diner leaves the clock running until the container opens. A quiet search takes longer. A loud latch can draw multiple infected, even through a nearby wall. Interrupt with movement or a combat action. Search state is transient and cannot survive a save. Open survival blocks fast travel in close pursuit. The title adapts to both save slots on short screens.

The Node suite covers interruption, hand pose, hearing, a search turning into pursuit and 72 group approaches to doorways. The separate three-day simulation included both occupations and a reload after every rest. The character models, map bounds, engine, camera and voice files are unchanged.

## 0.7.2 · Quiet stops

Open survival saves a shuffled visiting order. Five of nine named stops have a visitor each day. Every absent visitor is scheduled the next day. The people at the current stop stay in place across midnight until you travel, leave the area or sleep. The older save migration keeps the current stop occupied. Keep June’s supply trips and the optional story separate from the visitor rotation.

A tin mug or a note under a stone on the crate indicates local activity. The crate remains usable either way. Cal’s delivery can wait for Ruth. Survival lighting now fades through dawn and dusk over 90 game minutes. Tests cover all nine shifts, deals, no duplicate payouts, stop persistence and the twilight curve.

## 0.7.3 · Rain at Four Corners

Changed open survival rain intensity with time, including the existing evening collection window. Street lighting follows the six lamp locations. Wheel paths hold water and the reflection pass shows rain striking close puddles. In third person, your figure fades when it covers a nearby supply lid. A nearby visitor uses the smaller jacket fade. Combat keeps priority. No changes to AI hearing, hunger, visibility ranges or aim.

Tests cover crate occlusion at three chase distances, three shoulder settings and three viewport sizes. A separate comparison against 0.7.2 replayed identical inputs in all five drills at 40, 60 and 90 Hz with identical player and foe positions. The browser harness includes rain, night, search and supply screenshots. Check sustained hardware frame rate and rain clarity on real phones when available.

## 0.7.4 · Weathered storefronts and supplies

The four town businesses have weathering below the roofline, taped notices and rough repairs. Open survival counters show the existing stock of tins, water, dressings, fuses and scrap. Removing individual items leaves a paper slip and the remaining supplies. The renderer reads the same container data used by the inventory. No new save fields or collisions.

Terrain generation writes directly into a reusable Float32Array before each WebGL upload. A local comparison with 0.7.2 matched 460 terrain uploads byte for byte. To repeat the timing check, use Node with a stub WebGL context, alternate the camera between (0,0) and (-512,0), then between (31,0) and (33,0). Call stream after each move. Exclude the first five calls and compare medians of 56 calls per case in the same process. Observed approximately 22 to 4 ms for travel and 7 to 1 ms for boundary crossings. This measures CPU work and excludes real GPU upload time, rendering and phone thermal limits.

Next, measure real scrolling and camera movement during county transitions when a physical phone is available. Keep the county mostly quiet. For audio, verify snarl direction after camera turns. June’s trips currently use an offscreen clock. Test the two saves on physical iOS hardware when available.

## 0.8 · Field Kit

New mobile survival runs support an overhead start, pinch zoom and one-touch camera switching. Field packs show needs, load and individual wounds. Decide which injury to treat when dressings are scarce. Keep both old local slots and the optional story. The installable web app caches its game and 29 voice clips under the project path.

Before marking offline play complete, verify a full offline run, cold start and audio interruptions on a physical iPhone. Check portrait and landscape safe areas, including transitions from Safari to a separate Home Screen installation. Preserve scoped caching when adding sounds. Keep combat feedback physical and encounters sparse.

## 0.8.1 · Porch Light

The diner now has a repairable dusk circuit. Delivery bonuses use the time June arrived even when sleep crosses dawn. Idle infected can investigate the lit steps once per night per spawned actor. The eight remote outposts have weathered signs and local traces built into their terrain mesh. Preserve the shelter collision data, visitor rotation and separate story power.

Chromium run 50028307651 covers wiring, both camera angles, touch screens, all named outposts, offline resumption and audio byte ranges. Physical phone tests remain open. Keep spatial sound separate from AI noise so the infected do not alert each other on every footfall.

## 0.8.2 · Footfall

Track spatial effects in camera coordinates, including during a snarl. Give each infected a footfall at the same half-cycle as the leg animation. Keep these local sounds independent of AI hearing. A low-pass filter approximates cover and rear direction. The current implementation uses point checks against the movement grid. It does not simulate reflections or sound diffracting around doors.

County screenshots from 0.8.1 revealed entire frames blocked at long chase distance and at isometric tree-lined stops. Check the canopy at South Mill and the tree cover at Mercy Field after camera changes. Preserve physical collisions when clearing foreground geometry.

The two Node suites cover timing, channel direction, mute on pause, wall checks, campaign behaviour and offline audio. Chromium run 50072082730 verified both orientations, rendered stereo levels before and after a camera turn, and exercised the county routes. Screenshots show the crate and survivor again. A low rim from the shed can remain at the bottom of the widest view. A separate comparison with 0.8.1 matched 30 simulated traces across all five drills, both cameras and 40, 60 and 90 Hz. For the next pass check June’s supply trip against the porch timer when crossing dawn. Physical iPhone listening, interruptions and thermal testing remain open.

## 0.8.3 · Second Key

June checks shared supplies at 08:00 when entrusted with the key. Keep the opt-in flag separate from the visitor permutation. Resolve departure, rain and delivery in time order even during sleep or fast travel. Food, water and dressing runs have a visible work period at the Orchard, Coldwater and Mercy Field respectively. The road legs remain abstract. June can hand over one item per trip. The saved remainder and arrival-time porch bonus determine the delivery. Earlier saves retain manual trips and leave the key with the player.

Visitors follow short routes at their stop, face a nearby survivor, avoid visible infected and wait before resuming trade. They can still be approached after a missed deal. New patrols start clear of the work area at every outpost, even on quiet days. They can enter the area during play. Visitors do not fight or permanently leave because of an attack. Keep NPC actions independent of combat targeting. Current routes are bounded lanes and NPC bodies do not block movement.

The Node suite checks all three outings and nine visitor lanes, an interrupted encounter, saved fear and deals, and permission and delivery accounting. A separate comparison against 0.8.2 matched both saved slots and all 30 drill traces across two camera modes and three update rates. A clock comparison matched inventory and logs across 192 five-day scenarios. Chromium run 50086055997 verified the handoff, Cal’s retreat and trade, Ruth’s return and the existing camera and offline tests. A separate grid test checked 13,360 patrol placements. Check real phone scrolling in the longer diner menu, as well as hardware audio, before calling mobile testing complete.

## 0.8.4 · Under Stone

Open survival now keeps optional caches at the nine named crates. Cache contents live in the survival save, separate from first-search flags, the locker, deals and the story slot. Visitors respond only to a meal deliberately left under the lid. Their reply resolves when the player opens the compartment after the next rotation, including after several days away. Preserve the midnight hold. The journal lists the last contents seen. The blue cloth uses the existing geometry batch. Both transfer panels retain scroll position and paired buttons as counts change.

The Node tests cover every stop, reclaiming a meal, reloading, time skips, the original deals and stock totals. A separate comparison matched both 0.8.3 save slots, June’s active run, the voice cast and 30 drill traces. The offline bundle has the same asset list and worker cache. The worker refreshes the HTML on online navigation. Chromium 50101506369 passed portrait and landscape transfers, reload, offline restart and county checks using reduced render quality. Separate simulations checked 324 stocked crates, 2,505 reachable approach positions and succession. Check small-screen scrolling and touch interruptions on physical hardware when available.

## 0.8.5 · Red Canvas

An unbounded collision check on the yellow bus blocked movement and sight through the northern half of the map at x ≈ 22.5 m. Keep the back edge at z = −11.96 m. Regression coverage includes six open crossings and three blocked sight lines through the vehicle.

Reuse deals and answered meals as permissions for nine hand-placed supply bags. Keep the order of the trails stable for saved bag indices. The extra stock is independent of whether the roadside crate was already searched. Only a requested direction appears on the compass. The map reveals no survivor positions. All nine destinations are within the existing map. The worker still refreshes the HTML on navigation and its bundled asset list is unchanged.

Node checks cover separate inventories, route selection, interruption, saved progress, combat drills, the story routes and offline audio. A separate comparison with 0.8.4 matched both slots, a night trip, the voice cast and 30 drill traces. Simulated stick input reached all nine roadside bags in both views with infected disabled. Chromium run 50109381946 passed touch interaction, journal directions, separate pouch transfers, simulated backgrounding, both orientations and offline reload at reduced render quality. Next check phone interruptions during sustained movement and journal scrolling with enlarged text on hardware.

## 0.8.6 · First Cut

The optional diner tray uses one saved deadline for the current growth stage or for expiry. Resolve growth before the 18:00 shower so a stage finishing then can immediately take up rain. Finish due trips and apply spoilage before June checks the tray at 08:00. She needs both the locker key and explicit permission to preserve one tin before her shortage check. The player spends pack scrap. June spends locker scrap and must leave one. Old saves have no tray until the player builds one. The planter uses the existing diner geometry batch and keeps the doorway and player collision area unchanged.

The Node suites cover both crops, individual portions, expiry, reload, inheritance, weather, permissions, storage, story, drills and offline audio. A separate check compared 1,920 six-day clock schedules, including sleep and travel. Both 0.8.5 save slots, an active outing, the voice cast and 30 simulated drill traces matched. Only the HTML changed at runtime. The worker refreshes it through online navigation and all bundled assets are unchanged.

Chromium run 50120779711 passed both touch orientations, enlarged garden text, preserving, overnight rain and offline restart. No physical device test yet. This is the first part of farming and spoilage. Seeds are unlimited, growing time is compressed and only fresh greens perish. Check long-term resource balance before adding more crops or changing sealed supplies in old saves.

## 0.8.7 · Night Watch

Diner alarms use the saved clock. They offer fixed durations and near-term events with a second confirmation. Recheck pursuit and projected food and water costs on confirmation. All rests use the existing eight-hour sleep simulation with the selected duration, including changed patrols. Keep the direct eight-hour button. Route estimates share the same hunger and thirst rates as time skips. A crop warning uses the current expiry deadline and may be averted by June sealing tins.

Keep input and audio updates on each animation frame. While an inventory or planning panel covers the scene, draw its background at most once per 160 ms. The title and story use a 50 ms interval. A panel change, rotation or return to play redraws immediately. A simulated 60 Hz run drew 12 scenes across 120 paused callbacks and all 20 after returning to play. These are render counts, not device frame rates or battery measurements.

The two Node suites cover interrupted rest, event collisions, previews, timing, story, drills and offline audio. A separate simulation opened 1,579 previews and checked the resulting time and needs for 986 permitted rests. Both 0.8.6 slots, an active trip and 30 drill traces matched. The network-first HTML still uses the same worker and bundled assets. Chromium 50146532813 passed touch play in both orientations, alarm, travel, menu cadence and offline reload. An additional migration check loaded 22 simulated 0.5 saves covering eleven stage values and both jobs with matching voice cast. Check real device audio, thermal behaviour and screen rotation before claiming hardware performance.

## 0.9 · Fir Street

Two homes west of Four Corners add ten separate stashes, physical doors, breakable windows and barricades to open survival. Search quietly, spend scrap on entry or risk drawing infected. Pursuers can break through. The houses share a mirrored two-room layout and a pair of linked clues. The general building goal remains open.

Keep the original story and drills on their existing terrain. For the next pass, test extended chases through both openings on a physical phone, especially camera cutaways in landscape. Check saves with damaged barriers and partially searched furniture before introducing other layouts.

## 0.10 · A Place to Sleep

Keep Red Pine as the community base. A survivor can claim one of the two Fir Street houses, set an alarm there, switch houses and leave supplies behind. The two tables and two dressers move between fixed positions. Their saved contents, collision footprints and visible supplies move together. The game checks the exits and nearby danger again before advancing time.

The town map reuses two small typed arrays for walking routes. Keep the old neighbour order so ties follow familiar streets. Regression tests cover both homes, every furniture layout and both entrances, rest, inventory limits and pursuit through barriers.

Next check an installed iPhone in both orientations. Verify stick reach while closing the door, slide a full dresser, switch houses, then go offline and recover a stored item. Compare close camera cutaways and long map routes on hardware before adding further layouts or inventory systems.

## 0.11 · Living Inventory

Survival now tracks individual equipment, carried load, three packs, five melee tools, clothing, a quick-use belt, medical items and two perishable foods. Find gear in town, in the Fir Street homes and at the Orchard. Damaged equipment, dropped bundles and the contents of moved furniture persist. The shared locker still handles the five original supplies. Clothing and temperature use simple outdoor penalties. This is a first pass on the wider clothing, illness and food goals.

For the next pass, check the full inventory on an installed phone, especially scrolling to the last action with both hands equipped. Verify a damaged tool through storage and offline pickup. Keep the separate story save and existing equipment IDs when extending crafting or dismantling.

## 0.12 · Shared Table

Add explicit, optional daily communal provisioning. June's shared breakfast uses the locker at 08:00 before her morning shortage check. Partial meals are recorded rather than inventing supplies, and complete meals give one extra supply on outings started that day. Existing runs and non-opted-in saves are unchanged. This is a small foundation for persistent survivor needs and community jobs, not a full settlement population simulation.

Next: add more resident responsibilities and reasons for choosing between shared resources, while preserving player control and avoiding surprise costs on upgraded saves.

## 0.13 · Long Day

Add persistent fatigue in open survival, separated from immediate exhaustion. Day length and sprint effort build fatigue; rest in a secure shelter recovers it. Pack meters and time previews expose the cost and high fatigue slows stamina recovery. Older saves start rested and story/drill behavior is unchanged. This is an initial fatigue loop, not a full sleep disorder or mental health model.

## 0.14 · Coldwater

The county spring has a daily finite supply of untreated bottles. They use the existing unique-item ownership and load systems; they cannot satisfy player thirst or community rations until treated at Red Pine. The existing rain filter and the new work station create a repeatable supply route with time and travel costs. Story, existing clean-water resources and saves need no conversion.

## 0.15 · Supply Board

Add saved settlement resource priorities to June's existing opt-in morning route. Balanced maintains legacy behavior; focused food, water or medical targets trigger outings until the target is met. Urgent care takes precedence, active routes do not change, and the last ration and player supplies remain protected. This is an initial one-resident assignment system and a base for future roster jobs.

## Follow-up · A different account

Replay the chapter from another perspective. Confirm that secrets survive loading and no review reveals an undiscovered path.

- [ ] **Secret storylines** — Unlock a side story by connecting two clues.
- [ ] **Unreliable narrators** — Let evidence contradict a witness.
- [ ] **Multiple narrative endings** — Carry different chapter outcomes into continuing play.
- [ ] **Unsolved mysteries** — Leave at least one clue open to interpretation.
- [ ] **Living radio network** — Update broadcasts as local events change.
- [ ] **Personal secrets** — Let a disclosure change a relationship.
- [ ] **Independent NPC ambitions** — A survivor pursues a goal while off screen.
- [ ] **Conflicting loyalties** — A promise to one person strains another bond.
- [ ] **Dynamic human encounters** — Vary the encounter with witnesses and reputation.
- [ ] **Procedural character histories** — Generate consistent memories from a campaign seed.
- [ ] **Interactive world map** — Track discovered places and changed routes.
- [ ] **Spatial audio** — Locate an unseen source using headphones, with visual equivalents.
- [ ] **Minimal HUD mode** — Hide routine information while keeping danger legible.

## After Last Stop · Staying alive

Run a three-day expedition. Check recovery, stealth, scarce supplies and accessibility across both difficulties.

- [ ] **Detailed injury system** — Track wound location, treatment and recovery.
- [ ] **Mental health simulation** — Give stress, grief and support gradual effects.
- [ ] **Food spoilage** — Track storage and elapsed time.
- [ ] **Water purification** — Distinguish safe water and untreated supplies.
- [ ] **Clothing system** — Simulate weather exposure and wear.
- [ ] **Automatic routine management** — Handle routine needs with consent and available supplies.
- [ ] **Survivor exhaustion** — Balance sleep, travel and rest.
- [ ] **Scent tracking** — Give specialised infected a distinct tracking behaviour.
- [ ] **Environmental threats** — Make a damaged location change route choices.
- [ ] **Combat injuries and trauma** — Carry consequences into later scenes.
- [ ] **Rare infected encounters** — Vary behaviour across campaign seeds.
- [ ] **Custom difficulty settings** — Expose independent survival and accessibility options.

## Planned · A place to stay

Run a settlement through a shortage and leadership dispute, then leave it to govern itself.

- [ ] **Animal companions** — Build trust and track needs.
- [ ] **Romantic relationships** — Develop mutual adult relationships over time.
- [ ] **Funerals and memorials** — Preserve memories after a death.
- [ ] **Birthdays and celebrations** — Recognise milestones during quiet periods.
- [ ] **Mentorship** — Teach skills through shared work.
- [ ] **Farming and agriculture** — Plan crops and harvests.
- [ ] **Livestock** — Balance feed and production.
- [ ] **Electricity restoration** — Prioritise services with limited power.
- [ ] **Trade networks** — Respond to shortages in nearby towns.
- [ ] **Settler occupations** — Assign duties by skill and preference.
- [ ] **Community laws** — Show different reactions to community rules.
- [ ] **Elections and leadership changes** — Transfer leadership without ending play.
- [ ] **Faction diplomacy** — Carry agreements across settlements.
- [ ] **Settlement architectural expansion** — Expand living and working space.
- [ ] **Community rebellions** — Let deep grievances cause a split.

## Planned · The county changes

Return to the same town after a season and verify that damage, resources and residents agree with the recap.

- [ ] **Underground locations** — Connect a basement route to the street.
- [ ] **Environmental destruction** — Keep changed structures across saves.
- [ ] **Seasonal changes** — Alter scenery, food and travel.
- [ ] **Dynamic wildlife** — Move populations in response to disturbance.
- [ ] **Flooding and natural disasters** — Change routes and recovery priorities.
- [ ] **Hunting and fishing** — Tie food availability to local populations.
- [ ] **Vehicle maintenance** — Carry wear and fuel between journeys.

## Planned · Public playtesting

Test accessibility, save migration and recovery on desktop and mobile. Keep external reporting optional.

- [ ] **Character-specific musical themes** — Change a motif as a relationship develops.
- [ ] **Voice-acted major characters** — Record original performances and verify subtitle timing.
- [ ] **Photo mode** — Pause safely and hide overlays.
- [ ] **Original opening cinematics** — Match the introduction to the chosen start.
- [ ] **Campaign statistics** — Keep a private end-of-chapter record.
- [ ] **Jam bug reporting** — Offer voluntary recording after consent.
- [ ] **Cloud saves** — Resolve conflicting saves without silent overwrites.
- [ ] **Automatic game updates** — Offer updates at a safe checkpoint with rollback.
- [ ] **Game soundtrack** — Release original tracks with credits.
- [ ] **Community feedback system** — Accept opt-in feedback with a build identifier.

## 1.0 and beyond · Legacy and shared worlds

Validate long campaigns before opening creation tools and cooperative sessions. Co-op needs a separately hosted service.

- [ ] **Family formation** — Track households and kinship through succession.
- [ ] **Generational campaigns** — Follow descendants through changing communities.
- [ ] **Time capsule system** — Find traces of previous survivors.
- [ ] **New Game Plus** — Offer new conditions after an ending.
- [ ] **Mod support** — Version and validate content packs.
- [ ] **Scenario editor** — Export and replay a custom start.
- [ ] **Future co-op** — Test two players reconnecting to the same world.


## 0.16 · A Second Bed

Len can become a persistent second resident at Red Pine after his original Coldwater deal. One journey, one daily meal and water, one optional garden job, and a voluntary release back to the existing visitor rotation. Time-skips and saving use the same clock, so no doubled visitor, rations or work. Len works offscreen for now. More resident identities, interpersonal decisions, evacuation and physical routines are future work.


## 0.17 · Orchard Harvest

A bounded, renewable daily food source complements the spring and Red Pine garden. Picking fruit takes time and requires a quiet approach; fresh items occupy individual inventory slots with independent expiry. Existing finite loot and visitor deals do not reset. The store and stash systems use the same existing item records.


## 0.18 · Empty Stomach

Two reversible deprivation bands affect stamina capacity and movement. Rest and travel use the same limits and show warnings; the player can still reach renewable supplies, eat/drink to recover, and escape. Successors no longer inherit their predecessor's thirst and hunger. Story and drills remain isolated. Long-term lethal deprivation is deferred until failure paths and resource balance are fully verified.


## 0.19 · Clean Filter

A recurring base maintenance requirement links renewable water from the spring to rain collection. The installed filter has twelve bottles of capacity between free thirty-minute cleanings. Partial rain yields, clock ordering, unsafe service attempts, save compatibility and continued access to water are tested.


## 0.20 · Fresh Table

Renewable orchard fruit and the physical food inventory can support daily community meals. The fresh shelf preserves individual expiry and ownership. June and Len select complete, oldest available fresh meals before tins and retain their existing order, water cost and work conditions. Forecasts use actual expiry at the next breakfast. Fix Coldwater's absent-visitor note after Len moves to Red Pine.

The deterministic seven-day established-community simulation starts with finite resources and no further injected items, disables infected combat and places the player near local interaction points while using actual travel, gather, treatment, sharing, eating, sleep and reload actions. Both residents receive every breakfast. The run finishes with 1 meal and 1 water in the pack, 4 tins and 11 bottles in the locker, and 7 filter uses remaining. This establishes a viable survival resource loop, not a proof of physical mobile performance or combat balance.


## 0.21 · Fragile Trust

Len has a persistent shortage streak, warning, offscreen departure, recovery after a full meal and water, and a brief re-recruitment cooldown. The departure is a soft consequence, not a permanent loss of the original deal or cache. The original visitor rotation resumes only after he reaches Coldwater. Tests cover reloading, skipped days, re-entry and warning reset.


## 0.22 · Home Faces

A persistent recruited resident has a visible home routine derived from the existing ledger, including the garden path and a home idle pose. No extra saved NPC state or duplication, and the story stays unchanged. Add a repeatable actual Chromium mobile-emulation smoke test with WebGL software rendering, touch joystick and simultaneous stance, portrait/landscape, Pack, view switch, diner setting, save/reload and offline Continue. This is not physical iPhone testing.


## 0.23 · Hold the Line

Existing Fir Street barriers gain visible condition, repairs, a reinforced barricade tier and restoration of broken frames. Maintenance costs time and scarce materials, requires safe access from inside and creates noise. Infected breach thresholds and house rendering use the same persistent barrier state; existing ordinary boards and saved damage remain compatible.


## 0.24 · Workbench

A shared crafting interface on two accessible benches provides basic material recipes and a cloth-based repair alternative. New unique material finds are added once across old and new saves. Access, time costs, carried inventory, output ownership and damaged equipment are tested; recipes stay original to the game.


## 0.25 · Open Foundations

Integrate vetted local open-source algorithms in small, tested seams rather than replace the game engine. EasyStar.js 0.4.4 (heap 0.2.6), RBush 4.0.1 (quickselect 3.0.0) and XState 5.33.5 support fallback pursuit, dense collision queries and resident state transitions respectively. Bundle generated with esbuild 0.28.2, MIT/ISC/PSF notices retained. Exact existing collision boundaries and saved shortage counts are preserved. The worker caches the bundle and notices; no runtime CDN, account, cost or network dependency.

In a synthetic Node 24 comparison of 100,000 point queries across 90 rectangles, the indexed result matched the original linear test (1,270 hits each), with observed repeated trial times of about 12–26 ms indexed versus 141–200 ms linear. This is not an overall game frame-rate benchmark or a hardware-phone result. The browser smoke suite and both Node suites passed.


## 0.26 · Field Motion

Free Standard UAL2 Quaternius animation samples, Poly Haven 64×64 forest-floor derived repeat texture, OpenSimplex 3.0.0 deterministic streamed colour variation and Howler 2.2.4 core dialogue playback with native fallback. No animation root motion, collision or save schema changes; no third-party music. Provenance and reproducible extraction source retained. Cache version includes v2 library, field asset data and both notices.


## 0.27 · Found Objects

Use free Kenney Furniture, Food and Nature meshes, converted offline with glTF Transform 4.5.1 into the original renderer. Only selected radio, pear and rocks are rendered; landmarks/collision are preserved. Cannon-es 0.20.0 fixed-step visual bundle drop groundwork for movable objects; saved bundle position and inventory stay deterministic. Local compact offline assets, provenance and reconstruction source included.


## 0.28 · Safe Keeping

idb 8.0.4 provides per-mode local backup transactions, a previous fallback and a missing/corrupt-save recovery menu. The original localStorage slots are authoritative, and an intact save or recorded final loss cannot be overwritten. Both modes independently recover without touching the other. Local browser storage can still be evicted or cleared; cloud sync is not implemented.


## 0.29 · Field Tools

Begin the approved seventy-resource expansion, using small purpose-specific integrations and development tools outside the shipped runtime. gl-matrix handles selected mesh transforms, Zod Mini retains the legacy backup validity contract, and Seedrandom gives each newly started survival world a reproducible visitor permutation without changing existing saved worlds. Vitest plus Fast-check check the actual browser bundle against legacy validation and transform formulas and test visitor permutation properties. See EXPANSION.md for the per-resource ledger.


## 0.30 · Kit and Signal

Nine further source integrations: real fuzzy carried-item search, backwards-readable compressed local backups, asset simplification and GLB validation (build-time), selected Lucide and attributed Game-icons symbols, local Barlow Condensed UI heading font, CC0 Kenney selection sound, and one original nonmusical ZzFX-generated radio-static clip. No gameplay collision or source inventory ownership changes. Keep the older offline-cache bundles for existing installed copies.


## 0.31 · Weathered World

Eleven further approved sources applied in a cohesive art pass, with existing world geometry, animation rig, procedural PRNG draw order, saves and collision intact: four CC0 material textures in one map, detailed human heads and two fitted garments, naturalized trees and shrub ground cover, two distinct public-domain scans, and a hardware-compatible Basis texture path with the old fallback. Optimized and sparse assets preserve the same draw batching.


## 0.32 · Road and Rain

Eight more source integrations: central sedan and sign, stock-linked resource/tools props, separate calm infected idle adaptation and licensed environmental sound effects, diner stove/pot and street clutter. Preserve interaction and collision logic, original renderer and legacy saves.


## 0.33 · Night Watch

Core base security and resident roles at Red Pine: optional watch post with persistent condition, precisely scheduled 22:00 wear, food/water-gated guard assignments and spare-material repairs; guarded fresh arrivals begin farther from the diner without reducing combat or cancelling existing pursuit. Rule-driven inspection, original branching dialogue, daily fictional message board and visual-only moon phase, with compatible older saves. Materialize upstream source adaptation generates enhanced brick relief offline; original GUI not used.


## 0.34 · Living County

Optional renewable fishing and cooking integrate the existing load, expiry, safe access, travel and resident breakfast mechanics. New lettuce uses the same proven garden clock and shows actual growth meshes. Skittish moving wildlife reacts to player noise; observation and fleeing persist on the current day. Further CC0 house, barn, urban, consumable, boat and particle details plus two original licensed impact sounds. Original procedural placement and saved collision geometry remain intact.


## 0.35 · Below the Surface

Ten additional integrations: a finite, accessible, separate walkable cellar under Fir Street with layered ground items and the surface-patrol return ledger; actual industrial warehouse and rail pieces; official offline public world-input datasets for consumption tracking, weather and relief; crisp MSDF-derived signs, lossless icon reductions and actual rendered visual regression checks. Existing save data, collision footprints and hunting/fishing/garden loops remain intact.


## 0.36 · Clear Air

Eleven further source integrations: source-derived shader clarity/fog/tone/light variation, actual geographic-free fictional map overlay geometry, cosmetic toast easing and selected clinic/forest fittings. Preserve native WebGL1 renderer, reduced graphics fallback, save state, traversal and combat.


## 0.37 · Steady Hands

Ten further source integrations: optional bounded FXAA, native buffer helper, perceptual seasonal palettes, touch pack order with saved IDs and accessibility improvements, local performance diagnostics and balancing tool. Lazy optional wildlife and sorter loading reduces initial script parsing without removing local offline assets. Software renderer measurements are explicitly not physical phone performance.

### Expansion foundation 0.38
- Original underground annex, fog-of-discovery, finite caches and route guidance built on actual authored/generator inputs; existing save and surface paths preserved.
- Additional local AI: known contacts, optional resident duty planning, wildlife response, worker-based animation preparation and particle pool.
- Development-only balance analysis and local two-client networking proof. Public co-op remains future work.

### Mobile foundation and second expansion 0.39
- Conservative central meadow visibility ranges preserve original geometry and native collision; actual mirrored/normal WebGL static pixels checked.
- Start the second 100-resource expansion with release-manifest schema, image dimensions and version compatibility gates. All remaining sources are defined in EXPANSION_2.md and require a meaningful implementation, licence and tests.

### 0.40 workshop foundation
- Finite fuel supplies, actual carried fuel ownership and a timed optional generator with stock-accounted powered repairs and a daily unverified radio check.
- Realistic fitted mechanical props with lazy offline loading and authored YAML tuning; earlier systems remain independent.

### 0.41 visual foundation
- Twenty distinct real surface details on existing world surfaces, tightly packed into one offline local atlas; original geometry and collision unchanged and source colours retained.

### 0.42 agricultural foundation
- Finite garden equipment, optional irrigation-only rain capture, shared-water hose protecting last reserve, carried gloves with work wear, and carryable harvested produce with original deadline.
- Four actual garden props and five source-derived lighting tints, native offline render and original season preserved.

### 0.43 base storage foundation
- Finite reusable containers with explicit per-container capacity, native ownership and saved contents, recoverable when empty.
- Actual KDBush point-index acceleration preserves original layer, sight and strict distance rules.

### 0.44 community comfort and household survival
- Optional waste management, stock-accounted powered cooking/water preparation, practical wet-weather footwear and original safehouse rest.
- Real source-derived comfort models; local static-index parity/CPU benchmark uses actual generated blocks without replacing existing collision.

### 0.45 practical roadwork and defensive foundation
- Finite actual repair tools and garage parts, abstract saved vehicle condition, freight cart salvage, optional reinforced fence wear and a player-operable native collision shutter.
- Native route simplification and independent PathFinding/SAT verification. Vehicle driving remains planned, not claimed by this pass.

### 0.46 notebook and readability
- Local authored field help and discovered-history search, persistent optional formatted notes with sanitization, keyboard focus handling and viewport-clamped mobile popup.
- Optional readable font; actual contrast and glyph coverage developer verification.

### 0.47 architecture and optional direction
- Canonical native source + cacheable emitted core, ordered deferred scripts, local source map and actual offline dependency checks.
- Optional objective board records real milestones without rewards or mandatory progression. Typed authored content, checked UI and scoped coverage support future changes.

### 0.48 Map Room
- Spoiler-safe annex labels and confirmed-contact graph; optional county map pinch, zoom reset and drag.
- Bounded real morning locker history and partial opt-in Spanish Map Room UI.
- Local developer balance charts consume actual test observations, not simulated telemetry.

### 0.49 Field Resilience
- Local portable recovery: checksums, mode validation, explicit restore and no overwrite/final-loss bypass.
- Original nonmusical Annex ambience, developer spectral analysis and shader initialization fix.
- Offline asset/migration/snapshot tooling: native geometry and save behavior retained; future performance review should measure in real devices.

### 0.50 Quiet Interface
- Optional compact survival HUD with unchanged movement/combat/interaction buttons; persistent heart/stamina/time and danger labels.
- Severe exhaustion is visible in both survival HUD layouts. Original story HUD and standard layout preserved.
- Test live mobile browser portrait/landscape, readable warning and accessible stamina semantics; installed physical iPhone testing remains outstanding.

### 0.51 Learn by Doing
- Bounded practical skills progress from successful original tasks, with modest time reductions and no resource multiplication.
- Actual craft, catch, and cooking progression checks; offline save migration and story isolation.
- Third 50-resource expansion approved; track real uses and exact publication separately in EXPANSION_3.md.

### 0.52 Places Remember
- 35 genuine, locally reworked CC0 models with verified scene use and source metadata. Preserve original stock accounting, existing furniture footprint and collision.
- New glTF Transform functions preprocessing, actual per-model triangle checks and location-lazy loading.
- Third expansion model assets plus pipeline source: 36/50 after verified release; remaining 14 software tools pending.

### 0.53 Second Chances
- Finite seed-stable one-time discarded freight search, no duplicated resources; original hollow garden tray mesh.
- Bounded fixed-prop transform cache for mobile rendering.
- Independent checks for actual threat states, original/moved furniture geometry, native calendar and original audio. Exploratory test-fixture cluster review and concurrency-limited reproduction.

### 0.54 Field Ready
- Optional virtualized quick carried-equipment directory and original item actions; normal/reduced-motion menu check.
- Local GPU-catalogue and real WASM capability checks; no telemetry, no network benchmark dependency and no measured performance claim.
- Real mobile stick comparison and independent standardized browser audio sample check. All 50 third-expansion source uses complete after verified publication.

### 0.55 Maintenance Shift
- Optional resident upkeep role with real filter/fence/refuse state, ordered breakfast and one-job-per-day accounting.
- Preserve last scrap and manual/self-directed assignment choices; no new free resources or surprise automatic maintenance on older saves.

### 0.56 Settlement Textures
- 25 fourth-batch source-derived CC0 models located in original scenes and existing installed-item states; no free stock.
- Ten distinct authentic source materials in a second compact local atlas; actual native mesh tag checks.
- One finite mixed-fruit hamper, original decay and pair breakfast semantics.

### 0.57 Shift Notes
- Read-only next maintenance preview using the exact native job priority; actual resident task-specific movement/pose along existing clear route.
- Optional private CSV export of real morning stock history.
- Independent transaction, priority/stock, discrete-event, known-contact graph and task-window checks against native state.

### 0.58 People and Promises
- Bounded native resident shift history with stable in-game identifiers, validated actual costs and no retroactive records.
- Authored maintenance-rule selection and exact small-fruit pairing, preserving existing job and ration behavior.
- Actual checkpoint lossless round-trip and generated validation/malformed-record proofs; no invented gameplay history.
- Fourth expansion: all 50 source uses complete after deployment verification.

### 0.59 Rest Rota
- Opt-in two-completed-shifts/one-rest policy: one breakfast, no free work or simultaneous assignments.
- Persistent streak and recorded rest, explicit disable, no automatic change to existing saves.

### 0.60 Watch Forecast
- Transparent conditional next-night perimeter forecast derived from actual existing native event.
- Read-only, no fabricated completed duties and no changes to the original event accounting.

### 0.61 Reserve Policy
- Explicit configurable optional-job reserve floors for water and scrap, preserving one-item legacy default.
- Real breakfast accounting remains before optional jobs. No automatic free inventory or restriction on explicit manual use.

### 0.62 Second Bed
- Second optional recruit within the existing rare Red Hollow visitor rotation and finite cot construction.
- Actual two-resident ration, job, reserve, departure and contact records; no duplicated travellers or free supplies.
- Native home animation, clock cuts, old-save defaults, mobile recruitment and offline persistence tested.

### 0.63 Shared Table
- Real next-breakfast stock snapshot with expiry, arrivals, per-person shortages and departure warnings.
- Opt-in alternating or Dee-first resident breakfast priority; unchanged default and exact morning work accounting.

### 0.64 Rain Catchment
- Material- and time-costed second rain collector expands base water production from two to three possible bottles per rain.
- Unchanged finite filter capacity, preserved wear throughout construction, and resident maintenance threshold matches the collector.

### 0.65 Garden Table
- Connect existing agriculture to shared resident food without requiring scrap for every meal.
- Finite timed harvest and real portion/expiry ledger, actual breakfast and forecast parity.

### 0.66 Morning Harvest
- Optional direct garden breakfast connects genuine ripe crop stock and the shared table.
- Existing default unchanged; exact crop deadline, portion and water use, no unnecessary preservation before meals.

### 0.67 Irrigation Duty
- Link existing finite irrigation catch to real manual and self-directed resident garden work.
- Preserve clean bottle reserve and existing watering stages; no duplicated rain catch.

### 0.68 Wet Clothes
- Persistent exposure and sheltered drying with bounded existing stamina penalty.
- Same deterministic integration for travel, walking and rest; oilskin protection, save compatibility and visible previews.

### 0.69 Cold Front
- Tie existing seasonal weather, persistent clothing wetness and worn gear to outdoor cold exposure.
- Bounded existing stamina effect, meaningful route preview, no new damage mechanics.

### 0.70 Field Interface
- Redesign main menu, pack and category-first inventory for mobile with one/two-touch core actions.
- Preserve all previous item, care, journal, equipment, save and combat behaviors.
- Fifth visual batch: 50 new verified CC0 assets shortlisted, integrate and verify meaningful world/interface uses.

### 0.71 Weathered County
- Twenty source-derived color materials visually upgrade actual walls, roads, interiors and ground.
- Original cinematic menu background, no copied game art; native collision and mobile renderer retained.

### 0.72 Lived-in Spaces
- Eighteen real source models replace visible furniture or add functional building silhouettes.
- More organic town tree geometry with bounded detail choices and unchanged collision.

### 0.73 Forest and Field Gear
- Seven final source models in useful stock, storage and scenery roles; four genuine source-geometry item thumbnails.
- Original alpha-cutout pine foliage, shared atlas sampler, no terrain collision or RNG change.

### 0.74 Inventory Atlas
- Extend actual item art to the existing carried gear catalog, from already credited geometry.
- Preserve all inventory actions, counts, conditions, search and accessibility.

### 0.75 Clear HUD
- Refine existing mobile HUD visual hierarchy and touch surfaces, no changed combat controls or floating markers.
- Show only actual survival warnings and preserve standard/compact preference.

### 0.76 Natural Ground
- Replace tiny blocky ground vegetation with lighter deterministic blades.
- Preserve original seed, original imported vegetation and collision/route tests.

### 0.77 Inventory Focus
- Live filtering without input replacement, real carried stacks and item results.
- Restore navigation category and per-category scroll position while preserving save ownership and existing actions.

### 0.78 Locker Quantities
- Optional quantity-based locker transfer, exact count and directional confirmation.
- Existing single transfers, pack load, no item duplication and save behavior retained.

### 0.79 Quick Loot
- Optional bulk ordinary-supply collection with load preview and actual container identity.
- Individual pickups, special equipment, search rules and authority remain intact.

### 0.80 Red Pine Hub
- Actual resident/stock/perimeter summary and mobile-friendly grouped base management actions.
- Existing crafting, defence, crew, garden and map features remain reachable without new rules.

### 0.81 County Sandbox
- Separate safe new-game checkpoint and selectable starts for a substantial original sandbox overhaul.
- Persistent actual wounded/defeated patrols across travel/rest and bounded slow reinforcements.
- Legacy survival and story slots, local backups and portable recovery remain separate.

### 0.82 Lasting Survival Strain
- Sandbox-only gradual recovery from prolonged hunger and thirst; exact time integration.
- Bounded stamina/pace, real food/water and rest recovery, no new lethal or medical mechanics.

### 0.83 Survivor Backgrounds
- [x] Separate sandbox starting backgrounds and saved familiarity.
- [x] Learn scavenging via real unique completed searches; no repeat/cancellation reward.
- [x] Learn gardening through finite actual produce harvesting.
- [x] Preserve legacy skill behavior and separate successor experience.

### 0.84 Field Dashboard
- [x] Replace long Diner / pack action lists with actual section-based navigation.
- [x] Direct pictured carried stock and actual equipment-slot view.
- [x] Fixed action dock and bounded body in portrait and landscape.
- [x] Preserve existing action indices, inventory ledger, contextual use and save compatibility.

### 0.85 Field Kit
- [x] Live search and category filters directly on the carried-item cards.
- [x] Actual compatible slot picking, finite ownership and stale-selection checks.
- [x] Consolidate condition state under its own tab.
- [x] Preserve advanced inventory and original save format.

### 0.86 Community Workspace
- [x] Actual shared and carried stock comparison; separate transfer/fresh sections.
- [x] Separate workbench craft and repair navigation.
- [x] Compact community roster, duties and records with accessible rules.
- [x] Preserve exact costs, actual shifts, safe transfers and save compatibility.

### 0.87 Safe Updates
- [x] Explicit synchronized shell/core/worker build identity and install rejection.
- [x] Coherent cached HTML during a partially deployed update.
- [x] Non-disruptive update notice and verified safe save/refresh.

### 0.88 County Rooms
- [x] Eight named county interiors with physical access and textured furnishings.
- [x] Sixteen distinct finite searchable containers with persistence.
- [x] Existing noise, search time and skills apply to county interiors.
- [x] Original survival/story geometry and saves unchanged.

### 0.89 County Furnishings
- [x] Fit cabinet, shelf and bench geometry to existing county search fixtures.
- [x] Render actual remaining ordinary stock; remove visual items after transfers.
- [x] Rebuild only the affected district; isolate state on checkpoint changes.
- [x] Preserve collision, finite ownership and saved inventory.

### 0.90 County Doors
- [x] Operable doors and physical obstruction; occupied openings and leaf positions protected.
- [x] Existing infected awareness drives real finite barrier damage and breach.
- [x] Material/time-gated repair and restoration; noise and independent persistence.
- [x] Safe legacy migration: previously enterable rooms default open.

### 0.91 County Shelter
- [x] Distinct roof integrity with real shelter/weather and drying effects.
- [x] Local full-roof/cutaway transition preserving loaded neighbours and collision.
- [x] Temporary gated rest with real time, health needs and local threats.
- [x] No change to Story or original Survival shelter rules.

### 0.92 County Atlas
- [x] Responsive distinct district and building map views.
- [x] Physical discovery and observed-only room condition/stock records.
- [x] Bounded collision-checked local entrance path and persistent optional compass.
- [x] Travel-to-district and clear-waypoint operations; no auto-walk or combat markers.

### 0.93 County Caches
- [x] Reversible regional resource storage at each of sixteen searched fixtures.
- [x] Capacity and weighted-scrap validation, quantity previews and revalidation.
- [x] Same actual persistent stock and visible contents; single and bulk retrieval.
- [x] Responsive Take and Store sections with persistent Leave control.

### 0.94 Field Workstations
- [x] Six finite county fixture gear records with safe one-time migration.
- [x] Restricted local aid-station dressing recipe.
- [x] Physical South Mill workshop craft/repair access; same materials and skill system.
- [x] Remote or stale actions safely rejected; outputs and finds persist.

### 0.95 Community Collection
- [x] Trusted resident collection order from actual known county cache.
- [x] Finite ration cost, timed travel, explicit pickup and delivery events.
- [x] Actual stock contention, observed danger and persistent in-transit cargo.
- [x] No generated pickup/return extras or overlapping daily trips.

### 0.96 Passing Survivors
- [x] Four rare physical county contacts with deterministic, nonoverlapping presence windows.
- [x] Finite separate contact packs, one-time barter and optional aid.
- [x] Threat-aware conversation suppression and observed retreat through open escape.
- [x] Persistent unverified shelter rumors without exposing unvisited inventory.


### 0.97 Medical Resident
- [x] Two-stage trusted invitation and physical clinic berth, finite fit cost and timed arrival.
- [x] Separate finite medical cloth reserve and actual donation.
- [x] Daily dressing production using reserve and shared water; incorporates real breakfast forecast.
- [x] Separate resident/reserve/records workspace, persisted shortages and departure.


### 0.98 Wound Pressure
- [x] New individual county wound sources, targeted dressing and no retroactive migration.
- [x] Bounded fictional time-based pressure, recovery and stamina/pace effects.
- [x] Condition and route warnings, saved strain and clean successor state.


### 0.99 Roadworthy
- [x] County sedan engine restoration from finite parts, alongside existing tire maintenance.
- [x] Actual shared sealed-can fuel economy and finite engine wear servicing.
- [x] Physical unique sedan, bounded road travel previews and real parking collision at all nine districts.
- [x] Saved parking, fuel and wear, walking-independent transport and threat-aware departure.


### 1.00 Cargo Run
- [x] Finite mobile trunk with shared capacity and ordinary weighted quantity transfers.
- [x] Separate equipment ownership, no transfer of equipped items, real durability and expiry.
- [x] Cargo-sensitive fuel and wear, actual mobile storage and retrieval, saved physical location.


### 1.01 Forest Verge
- [x] Replace angular county conifer canopies with textured existing cutouts, preserving physical obstacles.
- [x] Two textured verge transitions alongside county roads; leave crossings open.
- [x] Responsive single-line resource capacity count.


### 1.02 Town Canopy
- [x] Original green/autumn broadleaf alpha cutouts in unused existing atlas cells.
- [x] Replace angular central town trees with grounded textured foliage; retain deterministic layout.
- [x] Separate town tree draw range uses existing foreground cutaway and reduces visible occlusion.
- [x] Sandbox orchard rows use broadleaf cutouts at original solid footprints.


### 1.03 Red Pine Door
- [x] Optional physical diner door built with finite scrap, fuse and time.
- [x] Open/close from both sides; collision, line of sight and occupied threshold.
- [x] Alerted observed-target infected can batter and destroy the door.
- [x] Interior repair/rebuild requires materials and quiet; doors persist across reload.


### 1.04 Home Watch
- [x] Exactly-once conditional offscreen entrance damage after failed perimeter.
- [x] Read-only forecast with explicit away condition, active-site isolation.
- [x] Fed maintenance resident real door repair/restoration uses protected shared stock.
- [x] Visible resident path stays inside a closed gate; recorded door work and state persist.


### 1.05 What Remains
- [x] A real new county kill seeds a finite personal-effects record, not a generic reward.
- [x] Physical, timed, interruptible body search with actual noise and one scavenging credit.
- [x] Sparse original personal traces can be recorded; finite resource ownership and patrol reload.


### 1.06 The Burden
- [x] Physical contextual drag of recorded bodies, including depleted bodies.
- [x] Coupled player/body movement with actual slower pace, stamina, audible exertion and collision.
- [x] Safe explicit/automatic release; actual body position and possessions persist.


### 1.07 Clear Grounds
- [x] Actual recorded body positions determine capped additional night pressure.
- [x] Physical dragging beyond the grounds removes the pressure; read-only direction/distance record persists.
- [x] Compact Watch, Projects and Grounds defence dashboard with real status and fixed back action.


### 1.08 Field Readout
- [x] County compact HUD default with explicit existing preference preserved.
- [x] Live accessible hunger and thirst percentage meters, warning severity and no new combat markers.


### 1.09 Grounds Duty
- [x] Fed maintenance resident can schedule one real body clearance using safe approach and haul route.
- [x] Timed physical movement, safe cancellation, travel/offline continuation, exact skip partition.
- [x] Visible resident route and actual Grounds task status/result.


### 1.10 Street Detail
- [x] Directionally shaded sedan body/glass/tire materials with subtle original details.
- [x] Condition-tinted actual roadworthy sedan at all existing saved parking positions.
- [x] Named county stopped cars use shaped credited mesh, without changed obstacles.
- [x] Original detailed street bins replace decorative rectangles.


### 1.11 Rain Reserve
- [x] Optional finite untreated overflow reservoir with actual existing rain conservation.
- [x] Stored portions use finite filter capacity/time and transfer only to clean shared stock.
- [x] Fed resident can process one real reserve portion when locker water is scarce.
- [x] Compact Filter/Reserve/Upgrades tabs, actual gauge and conditional next-rain summary.


### 1.12 Cold Shelf
- [x] Finite cold cabinet installation and eight-unit individual food ownership.
- [x] Exact power-dependent expiry and no resurrection of expired food.
- [x] Explicit private/shared breakfast choice and real conditional forecast.
- [x] Compact cabinet controls and visible fitted model; existing generator integration.


### 1.13 Independent Shelter
- [x] Actual per-house rain collector with finite build and four-unit capacity.
- [x] Finite local filter using real cloth/scrap/time and four uses.
- [x] Unique untreated pack bottle, clean treatment and service tied to actual house.
- [x] Local status tabs and physical gauge persist after switching claimed shelter.


### 1.14 Shelter Worktable
- [x] Optional local handwork table with real claimed-house fit cost and physical access.
- [x] Same existing actual recipes, repair outcomes, tool wear and skill progression.
- [x] Worktable follows the actual movable table and persists at its separate address.


### 1.15 Home Dashboard
- [x] Compact shelter status cards linked to actual door, window, water and worktable state.
- [x] Dedicated Projects and Plan tabs with existing physical floor plan, fixed actions and preserved gameplay.

### 1.16 Home Cookery
- [x] Local stove fitting and actual finite fuel heat.
- [x] Original finite fish recipe with sufficient heat, freshness and cooking skill.
- [x] Existing hot-pot recipe shares the same native cooking function.
- [x] Separate saved address, physical stove and compact menu access.

### 1.17 Garage Crew
- [x] Existing temporary survivor Noel can accept a two-step invitation after actual trust and finite berth fitting, with delayed arrival.
- [x] Fifth resident breakfast consumes real shared resources, enters forecasts and departure consequences.
- [x] One finite condition-restoration shift uses spare locker scrap, checks parking, transit and nearby patrol danger.
- [x] Physical berth and survivor, compact controls, actual shift records and saved state.

### 1.18 County Signal
- [x] Actual relay interface fitting, finite materials/time and physical scene.
- [x] Powered ten-minute calls restricted to actually known contacts and their existing visit or retreat state.
- [x] One conditional one-day rendezvous extension; no remote recruitment or resources.
- [x] Saved timestamped call records and map summary with dedicated contact/records tabs.

### 1.19 Rooflines
- [x] Native stepped diner bonnet and cylindrical flue.
- [x] Shallow clinic hipped roof and fascia.
- [x] Industrial garage sawtooth roof and clerestory.
- [x] Relay service roof, rounded exhaust and rails with existing cutaway and collision.

### 1.20 Restful Home
- [x] Physical optional bedding fit, consumed materials and actual saved bedroom.
- [x] Exact locality-dependent fatigue recovery, projected against the same elapsed time and needs.
- [x] Prepared-bed thirty-minute nap with finite time and unchanged provisions cost.
- [x] Actual Rhea and Noel arrival and morning-check alarm slots.

### 1.21 Clear Controls
- [x] Responsive lower-profile three-column controls with actual unchanged actions, full-width context row and 44px targets.
- [x] Stable combat positions when contextual stone appears; active stance/pace visual feedback.
- [x] Reversible locally saved layout preference; Standard remains available and legacy default.

### 1.22 Field Settings
- [x] Compact grouped directly accessible preferences with preserved actual setting actions.
- [x] Separate expandable movement, survival, defense and keyboard guide.
- [x] Responsive 44px touch rows and proper Back from title or paused game.

### 1.23 Community Board
- [x] Real community at-home/road and conditional breakfast shortage dashboard.
- [x] Named roster moved into its own scoped scroll surface with preserved actual statuses.
- [x] Separate duty previews and record/locker forecast summary, preserving original actions.

### 1.24 Dry Shelter
- [x] Finite local warmth action integrated with exact elapsed weather/needs and existing heat.
- [x] Same actual action at Red Pine and independent shelter, with valid physical access and sufficient power only.
- [x] Dedicated Warmth tab and exact conditional wetness/time quote, original passive drying and persistence.

### 1.25 Wild Harvest
- [x] Real physical Red Hollow shrub patch and checked short local approach; no remote harvest.
- [x] Existing game calendar controls bounded seasonal daily supply and exact elapsed harvest.
- [x] Individually owned, expiring fruit with finite consumption and existing shared/cold food integration.
- [x] Actual visible ripe fruit, depletion and saved daily state; legacy and previous supplies unchanged.

### 1.26 Pantry Stores
- [x] Exact oldest eligible individually carried fruit selection, with spoilage guard through the full recipe.
- [x] Finite shared recipe consumes two fruits, one scrap, clean water and twenty minutes of existing power; yields one sealed game meal and real skill.
- [x] Actual local/diner kitchens, named confirmation and saved output, legacy untouched.

### 1.27 Late Care
- [x] Actual daily shortage-based resident care at the physical diner, clinic or garage actor.
- [x] Finite one-portion handovers from the carried pack, real time and no duplicate donation.
- [x] Complete daily care resets actual consecutive shortage streak, without replaying work or rewriting morning record.
- [x] Actual separate bounded care receipts and integrated resident support links with saved state.

### 1.28 Pantry Keeper
- [x] Existing rare Inez contact, two-step trust and finite actual berth with delayed arrival.
- [x] Sixth resident's real breakfast, order, forecast, late care and departure.
- [x] One actual oldest shared fresh-item transfer to a shared powered cold cabinet; respects privacy and capacity.
- [x] Physical berth and actor, actual shift records, support controls and saved ownership.

### 1.29 Fair Table
- [x] Optional deterministic whole-roster daily rotation with existing fixed and alternate priorities preserved.
- [x] One actual order shared by real breakfasts and conditional forecast, including timed arrivals and departures.
- [x] All resident meals before jobs, correct Len shift accounting, saved option and actual resource conservation.

### 1.30 Worn Identities
- [x] Four native distinct infected apparel profiles, palettes and silhouettes at near and reduced far distance.
- [x] Reuse credited workwear mesh for maintenance infected, plus original scrub and raincoat features.
- [x] Bounded original mesh generation and exact unchanged hero/resident rigs; actual WebGL portrait/landscape/third-person and offline.

### 1.31 Field Wear
- [x] Actual saved wetness bands drive jacket appearance with unchanged silhouette.
- [x] Real worn backpack and footwear durability drive restrained visual details without changing gear rules.
- [x] Bounded appearance mesh cache, actual drying and saved offline visuals, legacy unchanged.

### 1.32 Supply Ledger
- [x] Exact read-only actual known stock and individually stored items across existing storage ownership systems.
- [x] Resource filters, aggregate matching quantities, nearest recorded locations and scoped details.
- [x] Actual persistent location waypoint, existing safe local path, moving sedan and explicit clear.
- [x] Map/Pack integration, no unsearched reveal or remote transfer, legacy unchanged.

### 1.33 Pack Goals
- [x] Optional saved carried resource targets, exact real current amount and missing count.
- [x] Actual known-source lookup in supply ledger for the selected missing resource; no transfer.
- [x] Compact Pack/ledger entry points, immediate target completion and individual reset, legacy unchanged.

### 1.34 Marked Storage
- [x] Safe physical custom storage labels with actual optional categories and removal.
- [x] Small visible category plate on existing real container geometry.
- [x] Label identity follows actual empty container pack-up/replacement, preserving capacity and contents.
- [x] Actual named ground menu, journal, supply ledger, packed item hint and offline persistence.

### 1.35 Abandoned Trunks
- [x] Actual fixed car trunk proximity with twelve-minute first finite inspection and original collision.
- [x] Individually owned finite sealed fuel can at two named real cars; no respawn.
- [x] Eight-load independent actual trunk storage with finite transfers and exact capacity.
- [x] Known-only supply ledger, physical waypoint and visible remaining fuel, saved depletion and legacy unchanged.

### 1.36 Road Notebook
- [x] Same-route conditional return estimate from the actual existing departure quote, without blocking otherwise valid one-way trips.
- [x] Actual completed-drive record of fuel, wear, time, route, cargo and cumulative recorded distance.
- [x] Bounded saved Road notebook and existing legacy/vehicle behavior preserved.

### 1.37 Field Lamp
- [x] Actual finite flashlight and two spare battery discoveries at existing local furniture.
- [x] Exact saved charge consumption, automatic expiry/drop and real finite replacement.
- [x] Directional bounded WebGL light with sampled local obstruction and original unlit render.
- [x] Actual night perception tradeoff and quick pack/item controls, saved offline state and legacy unchanged.

### 1.38 Quick Light
- [x] Direct carried-only Lamp switch and keyboard L, preserving original actions and real game state.
- [x] Actual visible remaining charge and finite disabled/drop behavior, no extra consumption.
- [x] Stable 44px narrow/landscape controls, existing HUD positions and offline state.

### 1.39 Charge Bench
- [x] Finite actual workshop charging bench fitting and visible installed detail.
- [x] Shared existing generator power for exact forty-five-minute recharge of actual discharged carried lamp.
- [x] Conditional quote, no spare/fuel creation, real local access and saved legacy-isolated state.

### 1.40 Home Glow
- [x] Actual local stove power drives separate physical address light sources clipped to the house footprint.
- [x] Small actual active burner glow and bounded intensity fade through the last ten minutes of heat.
- [x] Exact real expiry, stop and saved power, original legacy/gameplay and existing render passes preserved.

### 1.41 Cellar Shelf
- [x] Actual claimed cellar shelf fitting and physical solid storage model.
- [x] Private six-load real apple/pear transfer, exact passive freshness and no other food or remote transfer.
- [x] Local touch tabs, saved independent ownership and known supply ledger, original legacy unchanged.

### 1.42 Field Care
- [x] Finite actual cloth use gives conditional temporary control of individual existing bleeding wounds, never restores health.
- [x] Independent ninety-minute expiry integrated precisely through travel/rest and actual blood-loss forecasts.
- [x] Individual wound state and real duration in condition view, aligned with genuine dressings, reload and succession.

### 1.43 Close Quarters
- [x] Contextual smooth physical interior zoom with strong portrait framing, gentler landscape framing and original outdoor range.
- [x] Real optional saved camera preference, unchanged manual scale and bounded existing zoom.
- [x] Dark underground cutaway background instead of outdoor sky, existing geometry, lighting and third-person camera preserved.

### 1.44 Food Clock
- [x] Direct pack entry to actual ready-to-eat, raw and spoiled freshness groups with real sorted deadlines.
- [x] Earliest eligible eat shortcut protects actual emergency belt, raw fish and sealed/stored food; local raw cooking availability.
- [x] Exact confirmed batch removal of spoiled carried records with stale ownership rejection and saved state.

### 1.45 Resupply
- [x] Real shared locker and local pack-goal shortcut offers exact explicit multi-resource resupply up to actual capacity.
- [x] Ordered survival resupply preserves predicted next breakfast supplies and existing optional work reserves, no generated materials.
- [x] Clear quote and stale/remote guard conserve exact pack/locker ownership, save and legacy behavior.

### 1.46 Visible State
- [x] Actual temporary wraps add original cloth geometry to corresponding rigged body regions.
- [x] Actual active/expired wrap colour, dressing removal and bounded existing character mesh cache reflect saved state.
- [x] Actual private cellar fruit items appear as rounded shelf contents with distinct fruit and spoiled appearance, live removal.

### 1.47 Shelter Register
- [x] Read-only known address register with current home first and retained previous claims.
- [x] Actual recorded barrier, project, searched furniture load, fruit storage, collector and finite stove status, no unsearched stock reveal.
- [x] Local/county map and journal access with saved physical shelter approach waypoint, no remote actions.

### 1.48 Outpost Pack
- [x] Store only surplus above active pack goals in actual local searched private furniture, with exact furniture load and heavy-first priority.
- [x] Refill active goals from actual private stock up to normal carried capacity, preserving unconfigured resources and individual gear.
- [x] Exact reversible-direction quote, stale and remote access guard, actual surface revision and saved ownership.

### 1.49 Trunk Collection
- [x] Actual inspected county trunks join June's known-source collection list, excluding unsearched cars and individual fuel.
- [x] Real spare ration, daily limit, actual trunk travel point and finite clock pickup and return with actual existing stock only.
- [x] Trunk collection state persists independently, respects actual changes before pickup and original local danger/legacy behavior.

### 1.50 Field Handoff
- [x] Actual safe local post-pickup June encounter may hand one collected unit to the player, leaving the last for the shared locker.
- [x] Exact handoff ownership reduces actual return delivery, rejects pre-pickup, remote and repeated use, persists active state.
- [x] Actual current collection and bounded completed receipt notebook records real requested, handed, delivered, source and recorded cost.

### 1.51 After the Rain
- [x] Deterministic bounded recent-weather moisture memory and gradual road drying across travel and saves.
- [x] Existing anchored asphalt/rut/puddle/reflection shading follows actual retained moisture with current rain splashes, no extra pass.
- [x] Actual tread sound distinguishes damp outdoor surfaces from roofed locations and the existing weather readout reports road state.

### 1.52 Rain Cover
- [x] Existing county infected movement hearing uses bounded actual current heavy rain masking only when both positions are outdoors.
- [x] Original direct vision, immediate crouch proximity, discrete noises, dry/roofed hearing, and legacy perception preserved.
- [x] Existing mobile weather report explains partial outdoor cover from actual current rain and remains consistent after reload.

### 1.53 Cold Strain
- [x] Persistent bounded fictional cold exposure follows real game weather, actual clothing wetness and protection, exact partial weather intervals.
- [x] Existing shelter, rest and warm drying recover accumulated strain at finite rates; actual stamina and movement caps combine with other needs.
- [x] Actual condition and time preview report cold strain and cap, offline state and succession/legacy isolation.

### 1.54 Warm Meal
- [x] Actual freshly cooked fish and hot meal portions receive independent forty-five-minute warmth clocks, no change to spoilage or recipe costs.
- [x] Only actual consumption of still-warm carried meal eases bounded accumulated cold strain, no instant HP or clothing changes.
- [x] Individual warmth readout, expiry, chilled storage cooling and offline/legacy ownership preserved.

### 1.55 Weather Window
- [x] Actual exposed-route forecast integrates rain and heavier rain over the existing fixed weather intervals, including partial intervals.
- [x] Read-only three-hour shelter versus outdoor weather window projects actual clothing wetness and cold strain with currently worn layers.
- [x] Existing mobile weather and route quote links expose actual time conditions, protected vehicle travel remains distinct, offline/legacy behavior unchanged.

### 1.56 Warm Shelter
- [x] Actual existing local stove in sealed house gives finite cold-strain recovery benefit only while physically inside.
- [x] Exact elapsed heat expiry splits normal and warmed recovery; open barriers and independent address state remain meaningful.
- [x] Existing weather report and time quote show real warm shelter duration/projection, actual saved heat/strain and legacy preserved.

### 1.57 Wall Lockers
- [x] Distinct actual reachable Signal Hill relay wall locker with finite fuse and physical shallow original geometry.
- [x] Distinct actual Mercy Field emergency cabinet and Coldwater boathouse locker with finite site-specific medicine/water and visible contents.
- [x] Stable extra search IDs, actual separate capacity/known stock and room records, original positions and old fixture identities preserved.

### 1.58 Road Cots
- [x] Actual optional county roofed refuge cot fitted with finite carried materials, time, physical local access and secure room checks.
- [x] Actual fitted cot adds local geometry/collision and independent regional saved ownership, not a new home claim.
- [x] Nearby cot enhances original rest fatigue recovery by 25%, with exact time/needs, known record and no remote/legacy benefit.

### 1.59 Road Water
- [x] Actual regional roofed-room right-wall collector fitting uses finite real materials, time and local secure conditions.
- [x] Independent three-portion untreated reserve follows the original scheduled rain event when present or away, real visible fill and known room record.
- [x] Physical draw of one actual untreated item costs five game minutes, no invented clean water and saved regional ownership.

### 1.60 Road Filter
- [x] Optional independent regional filter fitting uses actual carried material/time and finite three-charge capacity, visibly attached local prop.
- [x] Actual local stored or carried untreated water treatment consumes exactly one portion and one charge over fifteen game minutes, no extra water.
- [x] Exhausted filter disabled, finite material/time servicing, actual local tabs, known record and offline ownership.

### 1.61 Refuge Register
- [x] Split private and actual known roofed regional shelter records into separate touch tabs, developed refuges first.
- [x] Actual recorded local door, searched stock, cot, finite collector and filter state without unknown item reveal.
- [x] Direct saved actual regional entrance marker, unchanged private claim and no remote operation.

### 1.62 Clear Interiors
- [x] Nearby actual county isometric interiors gain foreground-specific cutaway walls to expose real furniture and fitted projects.
- [x] Matching visible trim and original third-person geometry, both intact and ruined rooms, no extra frame rebuild.
- [x] Identical actual collision, movement and local scene across camera selection, offline and legacy isolation.

### 1.63 County Rooflines
- [x] Distinct original Orchard packing-shed, forester and boathouse pitched roofs with individual trim and silhouette.
- [x] Distinct Signal Hill lean-to corrugated utility and Mercy Field shallow hipped clinic roof geometry.
- [x] Existing exterior/cutaway geometry rendering, actual unchanged collision and original ruined/legacy areas.

### 1.64 Side Hatch
- [x] Actual alternate service openings at Orchard, Ash Freight and Coldwater default sealed and preserve original footprint.
- [x] Physical inside opening, alternate crossing and exterior closure, actual observed infected breach and finite local restoration.
- [x] Secure shelter checks and actual known regional record include independent side hatch condition, saved separately from door.

### 1.65 Field Notices
- [x] Five actual original regional noticeboards with distinct site-specific fragments and physical quiet reading access.
- [x] One-time five-minute read, reported known building clue only, no fabricated loot or remote access.
- [x] Recovered notice list, searchable existing notebook and optional actual entrance route persist with original county story records.

### 1.66 Safe Passage
- [x] Actual county contact records when witnessed danger has passed, preserving original retreat/departure and calendar rules.
- [x] Local quiet one-time five-minute reassurance after true recent danger earns one bounded trust point and no supplies.
- [x] Distinct original contextual replies and saved prior help, non-transactional relationship route without changing legacy or recruitment costs.

### 1.67 Regional Identity
- [x] Eight actual county interiors have original distinct role-specific stationary wall details, no false supplies.
- [x] Actual intact exterior facades use individual window frame colors and fixed shutter details, cutaway visibility respected.
- [x] Original room footprints and physical item ownership unchanged; existing static geometry and offline rendering.

### 1.68 County Pack
- [x] Shared proven goal quote works at actual searched regional ordinary fixture capacity.
- [x] Exact optional surplus store and missing-goal refill from independent actual cache, no individual gear transfer.
- [x] Local quiet access, exact stale quote protection and actual surface refresh/independent saved ownership.

### 1.69 Specialist Orders
- [x] Rhea's selectable actual shared dressing target changes real one-shift work eligibility with original finite inputs and default.
- [x] Noel's selectable actual sedan condition threshold defers or permits original repair at real location and protected scrap cost.
- [x] Inez's selectable actual shared-food chilling priority preserves real power/space/expiry and legacy default, policies persist independently.

### 1.70 Personal Effects
- [x] Four additional actual jacket palettes with original indices preserved.
- [x] Five actual face complexions at both mesh distances.
- [x] Three selectable casual headwear appearances, with equipment taking priority and old saves retaining default.

### 1.71 Weathered County
- [x] Irregular natural gravel and leaf patches along county verges.
- [x] Deterministically clustered roadside grasses and seed heads outside walkable junctions.
- [x] Old surface repairs on asphalt and building-side growth with service openings clear.

### 1.72 Pack Flow
- [x] Direct cards and occupied equipment slots return to the source section; detailed inventory operations retain their own category.
- [x] Each pack tab remembers its scroll position within a visit.
- [x] Accessible one-tap reset of both actual search and category filters.

### 1.73 Mend the Roof
- [x] Actual quiet local damaged roof repair using finite real game supplies and elapsed in-game time.
- [x] Patched regional roof geometry with genuine weather coverage, existing shelter rest and project eligibility.
- [x] Repaired explored locations appear in actual regional refuge register and persist independently.

### 1.74 Lived-in Rooms
- [x] Role-specific original woven runners, clinic mat and boathouse tread.
- [x] Weathered industrial floor service markings.
- [x] Local threshold mats, material trim and scuffs, with unchanged walkable floor.

### 1.75 New Beginning
- [x] Compact responsive setup with essential inputs and fixed visible actions.
- [x] Optional appearance and guide sections expand on request; draft choices survive confirmation back-navigation.
- [x] Explicit same-mode save replacement confirmation, changed-save check, all other saves unchanged.

### 1.76 County Crossings
- [x] Actual main road centre and edge lines clip to the road intersection.
- [x] Weathered stopping marks fit only approaching road halves at relevant junctions.
- [x] Original three-dimensional roadside signs, preserving saved collision and legacy roads.

### 1.77 Road Kitchen
- [x] Actual local roofed refuge cooking station fitting uses finite materials, occupancy checks, elapsed time and true collision.
- [x] Actual saved finite fuel interval, secure room warmth effect and visibly active burner.
- [x] Actual existing fresh cooking and drying recipes use the new independent local heat and real supplies.

### 1.78 Long Road Rest
- [x] Actual longer regional sleep at fitted cot under real local safety and needs restrictions.
- [x] Actual time-based dawn/dusk alarm options with confirmation and stale clock checks.
- [x] Actual saved local before/after sleep vitals and elapsed clock summary.

### 1.79 Refuge Light
- [x] Actual secured local lamp installation with finite materials and saved wall-mounted model.
- [x] Actual independent spare battery charge, switching and elapsed drain while away.
- [x] Actual local bounded WebGL illumination from installed lamps and existing active road stoves.

### 1.80 Refuge Directory
- [x] Actual regional project and last sleep records available in the existing register.
- [x] Accessible facility/available heat and light filters restrict to actual explored refuges.
- [x] Actual nearest matching known-refuge entrance marker with revalidated local records.

### 1.81 Field Gear Stash
- [x] Actual independent bounded regional gear compartment in searched fixtures.
- [x] Exact individual gear transfer from carried inventory with equipment protection, local stale check and unchanged expiry.
- [x] Actual visual gear bundle presence derived from saved physical fixture contents.

### 1.82 Hold the Door
- [x] Actual finite local door reinforcement project with inside access, occupancy and safety checks.
- [x] Actual observed infected impact consumes extra layer first, then original door pressure.
- [x] Actual condition-linked visible reinforcement, saved independent state and door report, unchanged traversal.

### 1.83 Word Given
- [x] Actual rare contact supply promise with real local fulfillment, finite transfer and persistent trust.
- [x] Actual simulated time resolves missed deadline once; local honest withdrawal or departing contact treated separately.
- [x] Actual known-only field notes promise record and optional pending room entrance waypoint.

### 1.84 Abandoned Motors
- [x] Original bounded damage morphs differentiate actual county wrecks.
- [x] Actual sedan condition-linked rust, paint and glass wear.
- [x] Actual inspected trunk lid and visible finite rear cargo, preserving existing storage and collision.

### 1.85 Walk the County
- [x] Actual county walking pace choices with original normal travel retained.
- [x] Actual derived arrival forecast, stamina/exhaustion and revalidated route state before departure.
- [x] Actual route preparation from carried food/water, allowing recalculated conditions before committing.

### 1.86 Field Triage
- [x] Actual finite temporary wrap renewal near expiry, real elapsed work and stale-wound rejection.
- [x] Actual existing game blood-loss forecast and wrap expiry for multiple durations/activity choices.
- [x] Explicit actual highest-priority dressing action preserves manual treatment and exact resource ownership.

### 1.87 Broken Ground
- [x] Actual visible deterministic glass patches near selected county wrecks, with unchanged collision.
- [x] Actual local patch increases existing movement hearing by stance and contextual step sound, with original rain behavior.
- [x] Actual finite local glove/time clearing project, persistent ground and noise state.

### 1.88 Know Your Limits
- [x] Actual conditional highest-urgency survival HUD warning, hidden when healthy.
- [x] One-tap actual context-appropriate first-aid/condition navigation.
- [x] Actual current stamina limit marker and accessible cap indication.

### 1.89 Smooth Field
- [x] Actual persistent manual full/reduced graphics preference.
- [x] Actual measured local gameplay frame diagnostics separate from GPU tier estimates.
- [x] Opt-in real adaptive graphics with sustained thresholds, cooldown and manual override.

### 1.90 Roof and Rain
- [x] Actual roof/opening condition affects local rain and wind playback.
- [x] Original quiet localized procedural active stove sound with real finite fuel gate.
- [x] Actual smoothed audio transition and sound-off/pause behavior, no change to simulation hearing.

### 1.91 No One Unhurt
- [x] Actual sustained immediate visible threat can injure rare individual contact, with slower withdrawal and altered original pose.
- [x] Actual local finite dressing aid under safety and timing restrictions, first trust reward only.
- [x] Actual witnessed local care records persist without hidden survivor tracking.

### 1.92 Care Roster
- [x] Actual local diner shared locker late-care handover above protected reserve.
- [x] Actual roster board tracks recorded missing breakfast/late care, shortage streak and physical location.
- [x] Actual reachable priority care navigation and source-aware receipts, no remote gift/second work.

### 1.93 Light Through
- [x] Actual roofed interior daylight shade with real roof/weather/day gating.
- [x] Actual independent front door and side hatch directional daylight.
- [x] Original actual window-location diffuse daylight with shutter/weather/night distinction.

### 1.94 Low Visibility
- [x] Actual gradual outdoor dusk visibility affects infected detection without changing interior or legacy ranges.
- [x] Actual heavy rain attenuates outdoor visual detection independently of hearing and obstruction.
- [x] Actual lower-visibility duration in weather outlook and exposed route preview.

### 1.95 Cook Before Dark
- [x] Actual county carried fish expiry ordering and freshness labels.
- [x] Actual batch cooking plan with finite water, heat, needs and sequential experience.
- [x] Actual confirmed sequential fish ownership, elapsed time, independent expiry and warmth.

### 1.96 Weathered Walls
- [x] Original actual regional foundations, material relief and entrance trim.
- [x] Original restrained deterministic material-dependent exterior wall weathering.
- [x] Actual roof condition drives shallow gutter/downpipe vs damaged brackets, no new water or collision.

### 1.97 From Pack to Pan
- [x] Actual local road, home and diner cooking station readiness from raw pack/food clock.
- [x] Actual direct selected fish cooking using current ownership, resources and time.
- [x] Actual contextual local batch access and direct return to source detail.

### 1.98 Watch Your Step
- [x] Actual local observed roadside glass discovery and persistent personal clearing.
- [x] Actual known-only map, travel and road hazard journal.
- [x] Actual local walking guide avoids recorded noisy patch and leaves free manual movement.

### 1.99 Breakfast Basket
- [x] Actual eligible fresh breakfast donation planner, complete shared half meal, protect equipped food.
- [x] Actual sealed meal and water shortage quote above existing pack goals.
- [x] Actual confirmed physical local transfer, reject stale/remote plan, preserve normal breakfast.

### 2.00 County Silhouettes
- [x] Original region-specific solid outbuilding roof silhouettes and varied materials.
- [x] Original clearly boarded frontage, shallow foundation and corner relief, existing collision.
- [x] Original purpose-specific vents, chimney, fascia and exterior seams, legacy preserved.

### 2.01 Your Hands
- [x] Actual optional mirrored bottom touch controls without changing input or upper HUD.
- [x] Actual adjustable normalized movement stick size in portrait and landscape.
- [x] Actual fine/standard/steady deadzone preference and safe input release, locally persisted.

### 2.02 Clearer View
- [x] Actual optional bounded scene midtone readability lift, original default.
- [x] Actual separate gentler moving film grain across renderer modes.
- [x] Actual gentler foreground rain streaks without changing simulated weather.

### 2.03 Clearing the Roofs
- [x] Actual procedural tree/roof intersection clearance and bounded crown narrowing.
- [x] Actual ground greenery and real entrance approaches remain free of procedural clutter.
- [x] Actual site groves and orchard use same deterministic clearances without new collision or RNG.

### 2.04 Morning Work
- [x] Actual precise medical target/cloth/water work eligibility and shift receipt.
- [x] Actual recruited specialists' current assignment, work and role navigation board.
- [x] Actual next-table conditional medical readiness and per-specialist meal coverage.

### 2.05 Lighter Load
- [x] Actual smaller payload via token-gap whitespace compaction with exact parse/tree/token/source map proof.
- [x] Actual local startup timing and browser-reported resource size/transfer diagnostics.

### 2.06 Pack Check
- [x] Actual physical heaviest-first load contributions with original action navigation.
- [x] Actual worn/critical durable equipment maintenance review.
- [x] Actual current load and carried backpack capacity comparison plus explicit equip action.

### 2.07 Behind the Wall
- [x] Actual tighter county isometric solid foreground fade, wider foliage carve unaffected.
- [x] Actual optional old wide cutaway local preference with unchanged collision and true shelter.

### 2.08 Stamina Budget
- [x] Actual accessible action cost/shortfall and concise denied feedback.
- [x] Actual optional dynamic action cost text with original default.
- [x] Actual shared recovery-rate formula and conditional cap/refill note.

### 2.09 Sound Balance
- [x] Actual independent rain/wind/shelter ambience level.
- [x] Actual independent procedural, spatial and UI effects volume, game hearing unchanged.
- [x] Actual dialogue volume across existing playback paths and persisted device mix.

### 2.10 Separate Skies
- [x] Actual original shader module extracted, exact token/AST and source map retained, main core size reduced.
- [x] Actual offline shader chunk cache and mixed-release fail-closed version coherence without save mutation.

### 2.11 Wind in the Pines
- [x] Actual bounded wind-driven tree foliage in full graphics, respecting existing clearance and collision.
- [x] Persistent still-foliage accessibility and automatic reduced-graphics/device-motion fallback.

### 2.12 Work in Batches
- [x] Actual bounded dressing batch with quantity, exact skill-adjusted cost and per-unit checks.
- [x] Actual full patch action for severely worn carried equipment with the two original repair costs.

### 2.13 Field Preferences
- [x] Actual five-category mobile settings workspace with fixed Back and retained navigation context.

### 2.14 Last Seen
- [x] Actual persistent observed-only contact meeting history with last-known entrance compass and legacy records without fabricated dates.

### 2.15 Woodland Edge
- [x] Actual soft natural-ground transition across the town/streamed woodland edge without changing geometry or road surfaces.

### 2.16 Actor Workshop
- [x] Actual actor rendering declarations extracted with exact previous source and emitted AST proof.
- [x] Actual actor chunk atomic offline/startup coherence with existing core and shader.

### 2.17 Quiet Morning
- [x] Actual home resident visual route with real collision checks, smooth pauses/turns and distance-linked stride.
- [x] Actual contained countertop idle motion using the original inverse-kinematics rig, no change to simulation.

### 2.18 Through the Trees
- [x] Actual isometric whole-trunk reveal with separate balanced/wide ranges and unchanged root geometry/collision.

### 2.19 Water for the Walk
- [x] Actual carried untreated portions processed at fitted independent home filters with finite charge and time.
- [x] Actual Red Pine carried water batch with per-portion time, capacity and rain interruption.

### 2.20 Grey Daylight
- [x] Actual day/weather-driven outdoor exposure, spatially masked to preserve roofed interiors and night.

### 2.21 Canopy Veil
- [x] Actual bounded foreground foliage veil retains the real tree silhouettes while revealing the survivor, separate from wall and other camera cuts.

### 2.22 Soft Ground
- [x] Actual retained-moisture footing penalty on exposed natural ground with smooth road/path verges and actual sprint drain.
- [x] Actual intact rubber boot mitigation with broken boot fallback and truthful current Condition readout.

### 2.23 Bedtime
- [x] Actual county alarm duration and readiness on the list, with stale quote and remote-rest guards.
- [x] Actual persistent per-home before/after sleep outcome summary, no invented legacy history.

### 2.24 Rain-soaked
- [x] Actual retained-moisture natural ground color patches, independent of roads and interiors.

### 2.25 Stay Packed
- [x] Actual county inventory consumption stays in the current pack, with immediate saved need and stock updates.

### 2.26 Rest Prep
- [x] Actual home alarm preparation with finite carried provisions and fresh readiness.
- [x] Actual independent regional cot preparation with strict locality, security and ownership.
- [x] Responsive actual wake summaries with readable, unbroken before/after values on phone.

### 2.27 Earthworks
- [x] Actual licensed FastNoiseLite domain-warped natural material shading, independent of roads/floors and no extra texture.

### 2.28 Fluid Motion
- [x] Actual Sprung analytical automatic focus camera transition, bounded and velocity-continuous.
- [x] Actual BezierEasing search reach/withdrawal on original pose rig, same timers.

### 2.29 Within Reach
- [x] Actual RBush-KNN dense county pile selection, exact original distance/layer/sight and tie semantics.

### 2.30 Rain Ripples
- [x] Actual derivative-aware GLSL-aastep wet roadway splash crests, original low/unsupported/legacy fallback.

### 2.31 Groundwork
- [x] Actual county ground/storage tab navigation retaining existing actions.
- [x] Actual finite selected bulk pickup with exact quote and revalidation.
- [x] Actual finite selected drop/storage transfer with capacity and ownership.

### 2.32 Fieldwear
- [x] Actual bounded near hero rounded clothing and arm profile geometry.
- [x] Actual rounded carried-pack roll and curved straps on existing spine bone.

### 2.33 Survival Clock
- [x] Actual exact source extraction of 22 survival clock/needs/forecast declarations and retained original core AST.
- [x] Atomic offline/startup coherence and source mappings for survival clock module.

### 2.34 Beyond the Wall
- [x] Actual obstruction-aware county movement hearing, exact legacy/discrete/direct vision rules.
- [x] Actual coarse muffled-footstep investigation without hidden-player tracking.
- [x] Actual second clear investigation probe from last observation only.

### 2.35 Rest Planning
- [x] Actual individual county community rest schedule planning and local toggles.
- [x] Actual specialist independent rest after two completed jobs, same breakfast and stock.
- [x] Actual Dee delayed grounds completion rather than assignment counts toward rest.

### 2.36 Field Light
- [x] Actual near outdoor hero posed-mesh smooth directional lighting in original vertex color stream.

### 2.37 Field Grime
- [x] Actual persistent county grime from physical wet ground and body handling.
- [x] Actual finite local clothing wash with real time/needs.
- [x] Actual grime tint tiers on current survivor clothing, independent of equipment geometry.

### 2.38 Downwind
- [x] Actual clock-derived county wind direction, weather readout and matching visual foliage/rain.
- [x] Actual bounded open-air downwind bleeding scent investigation from coarse observation, other cues prioritized.

### 2.39 Infected Workshop
- [x] Exact actual infected observation/patrol/pathfinding declarations extracted into AI source module.
- [x] Atomic offline and startup version guard, exact source maps for AI chunk.

### 2.40 Open Hands
- [x] Actual post-render idle interval for paused-world panels while preserving immediate interaction redraw.
- [x] Actual opt-in adaptive graphics counts previously discarded slow foreground frames.

### 2.41 Field Brief
- [x] Actual field report groups present survival data and collapsible explanations, with fixed actions.
- [x] Actual forecast compares sheltered and outdoor outcomes at each existing interval.

### 2.42 Echoes
- [x] Actual initial group call has local distance, solid-wall attenuation and coarse investigation without hidden-player targeting.

### 2.43 Worn Soles
- [x] Actual equipped near-hero work and rubber boots use distinct rounded silhouettes and saved wear/grime on the original rig.

### 2.44 Wind Exposure
- [x] Actual bounded outdoor wind cooling, protected oilskin, sheltered/legacy parity and exact forecast integration.

### 2.45 Exposure Workshop
- [x] Exact environmental exposure/footing declarations consolidated in existing survival module with reproducible source proof.

### 2.46 Underfoot
- [x] Actual outdoor natural-ground moisture and gradual verge affect infected movement hearing without changing roads, glass or sheltered behavior.

### 2.47 Field Plan
- [x] Actual state-aware optional early-game plan, local navigation and persistent journal access.

### 2.48 Path Queue
- [x] Actual original infected route search uses stable priority heap with exact old route parity and fewer frontier comparisons.

### 2.49 Duty Follow-through
- [x] Actual Len grounds duty only counts on completed route; interrupted work resets rota.
- [x] Actual specialist readiness and community duties reflect due rest and latest grounds outcome.

### 2.50 Rain Shell
- [x] Actual near worn oilskin distinct protective shell, real durability/wetness/grime and cache identity.

### 2.51 Field Footfalls
- [x] Actual player procedural step audio responds to the current material and stance, original audio/AI separation kept.

### 2.52 Audio Workshop
- [x] Actual original local audio declarations separated with exact source/AST, source-map and atomic offline version guards.

### 2.53 Keep the Route
- [x] Explicit actual local walking destination persists across menus/reload with safe clear and arrival.

### 2.54 Find Your Way
- [x] Actual local walking guide catches nearby crossed dots and replans boundedly after deviation; physical departure, partial routes and arrival remain honest.
- [x] Remove the duplicate no-context Pack action while preserving the permanent pack, physical context interactions and keyboard access.

### 2.55 Map the Walk
- [x] Actual read-only town map walking route preview, walking versus direct distance, reachable approach indication and more readable labels.

### 2.56 Workshop Stories
- [x] Distinct actual garage bench, shelving, drawers and mounted fixtures within original solid footprints; real collectable tools remain independently visible.

### 2.57 Map in Hand
- [x] Actual phone town-map keeps chart and Return stable with independent destination scrolling in portrait and landscape.

### 2.58 Right Door
- [x] Correct actual garage shutter location across physical geometry, interaction, vision, walking route and older saved ownership.

### 2.59 Search Under Pressure
- [x] Actual mobile search progress with accessible values and concrete cancellation reason, no extra loot, time or enemy markers.

### 2.60 First Hand
- [x] Fresh sandbox optional finite starter tool in pantry, actual visual ownership and equipment guidance without automatic pickup/equipping or old-save refill.

### 2.61 Ready in Hand
- [x] Actual optional field-plan action for carried equipment, one-tap or chooser, guarded ownership/safety and stable mobile actions.

### 2.62 Weathered Threads
- [x] Actual near county casual apparel weathered hue-preserving palette and original garment seams/cuffs on existing rig, independent oilskin and legacy.

### 2.63 Metal in the Quiet
- [x] Actual garage roller shutter has distinct original SFX and local physical sound, wall-muffled hearing, no remote player reveal or audio-setting influence.

### 2.64 Close Behind
- [x] Actual fitted garage barrier usable during nearby danger, guarded against bodily obstruction and current combat actions; construction still safe.

### 2.65 A Way Back
- [x] Actual optional local return guide prefers current claimed home or Diner, explicit planning only with real distance and guarded destination.

### 2.66 At the Threshold
- [x] Actual partial walking guide provides one reached-approach notice without treating it as arrival; reopen access or continue manually.

### 2.67 Keep Composure
- [x] Actual fictional field tension responds to visible engaged infected and contact hits, calm/rest recovery, mild stamina recovery change, persistence and successor reset.

### 2.68 A Quiet Table
- [x] Actual nearby resident social pause with June, real time/needs, fictional tension recovery, saved availability and schedule/access guards.

### 2.69 Blue Collar
- [x] Actual optional county dog bond through finite physical offers, saved follow/wait and local collision-aware movement, travel only with a nearby companion; no story changes.

### 2.70 Water for Two
- [x] Actual companion needs advance deterministically; explicit finite care, actual visual following pace and forecasts, no automatic resource consumption or harm.

### 2.71 The Way Back
- [x] Actual optional remembered companion waiting-place compass and local path, persistent mark, physical proximity and invalidation guards.

### 2.72 Four Paws
- [x] County-only articulated companion mesh, distance-driven foot animation, smooth facing and actual waiting posture; no physical simulation changes.

### 2.73 Clear the Shelter
- [x] Actual local bus shelter camera cutaway, isolated overhead upper mesh, original physical barriers preserved.

### 2.74 At Your Side
- [x] Contextual bonded-companion care interaction and close visible third-person low-target silhouette easing without moving or revealing through obstacles.

### 2.75 A Moment of Calm
- [x] Optional actual quiet companionship with nearby nourished dog; finite time, exact forecast, tension cooldown and danger guards.

### 2.76 The Road Together
- [x] Physical companion departure line-of-sight guard and explicit actual walking/sedan quote with stale companion-state rejection.

### 2.77 A Place Remembered
- [x] Actual map preview of chosen fixed companion waiting-place marker; bounded route while available, compass-only fallback, no live tracker.

### 2.78 Field Kit
- [x] Dedicated mobile Field tab groups actual route planning and companion actions, preserving pack state and legacy layout.

### 2.79 Steady Scenery
- [x] Exact repeated static fitted-prop triangle emission cache with weak ownership and bounded chunk sizes; real geometry comparison and CPU timing.

### 2.80 Steady Pack
- [x] Actual county pack fixed responsive footprint and stable tab/footer positions, scrollable body; preserve legacy.

### 2.81 Homeward
- [x] Direct actual home approach mark and clear in Field pack at any day, same physical route and ownership rules.

### 2.82 Red Pine at a Glance
- [x] Stable county diner responsive geometry and exact active trip arrival/actual returned-supply status with saved real receipt, validated on unmodified day-one flow.

### 2.83 A Supply Decision
- [x] Actual ordinary June player-directed supply-run preview and guarded confirmation using the same planner as real departure.

### 2.84 A Restful Shelter
- [x] Live personal condition and actual last recorded sleep shortcut from county diner Rest tab; original simulation unchanged.

### 2.85 County Homeward
- [x] Actual remote home district distance and one direct county return planning action in Field pack, existing physical world and guarded route quote unchanged.

### 2.86 Ready to Leave
- [x] Direct guarded Field pack resupply quote with same-context return; existing reserves and inventory ownership unchanged.
- [x] Add reusable actual same-origin historical 2.19 multi-slot update regression guidance.

### 2.87 The Rare Scent
- [x] Rare deterministic rural infected variation using the existing actual blood-scent and coarse investigation mechanics, no added enemy count, no markers.

### 2.88 Quiet Country
- [x] Deterministic new wilderness patrol population, roster persisted alongside real bodies and refill, older and named district patrols preserved.

### 2.89 A Chosen Objective
- [x] County ordinary player-directed June logistics optionally choose meals, water or medical objective, using existing finite cost/guarded actual run and default planner.

### 2.90 Scarce Medicine
- [x] Finite new ordinary medical route reserve with actual capped deliveries, no wasted ration on exhausted route, explicit quote and old-save/in-flight compatibility.

### 2.91 Medical Route Ledger
- [x] Direct county Supply board, current actual ordinary medical reserve/exhaustion and actual known dressing ledger shortcut.

### 2.92 A Finite Pantry
- [x] Finite ordinary meal-scavenging reserve, exact actual delivery including porch, no exhausted ration waste, separate renewable spring and physical crops/cache preserved; Supply board report and known meal shortcut.

### 2.93 Another Way Home
- [x] Actual exhausted morning route fallback chooses only a viable genuine shortage, with the same finite cost/ETA and no needless ration use.

### 2.94 Roots of Tomorrow
- [x] Actual read-only county garden outlook from the Field tab and Supply board, next stage/expiry/earliest or rain-only harvest based on real saved crop, physical access guard.

### 2.95 Worn in Place
- [x] Distinct original town room floor/wall finishes and matte cutaway caps, low worn entrance mats with no movement, loot or collision changes.

### 2.96 Choose Your World
- [x] Title mode captions distinguish full County, classic Survival, practice and Story; actual per-mode continue times, unchanged accessible actions and save ownership.

### 2.97 A First Water Project
- [x] Field plan shows actual carried water-project materials and a guarded known-garage route or existing physical upgrade shortcut; no invented stock or cost.

### 2.98 Rest with Reserves
- [x] Direct actual spare locker provisions from safe Red Pine alarms, same breakfast/work reserve, no remote or protected consumption.

### 2.99 The Next Rain
- [x] Actual county water outlook from Field and Supply board with existing clean/raw/runoff forecast, filter capacity, locker stock and guarded station access.

### 3.00 Community Foundations
- [x] Consolidate exact original timed community resource declarations into the existing survival module, preserving gameplay and source maps with unchanged runtime budget.

### 3.01 The Supply Desk
- [x] Stable county Supply board stock/priority tabs, actual known clean-water ledger and current conditional renewable snapshots; legacy and real assignments unchanged.

### 3.02 A Shared Decision
- [x] Actual single and batch shared-locker take warning only for worsened scheduled breakfast or explicit work reserve shortfall; explicit override, stale/physical guard, direct spare and legacy preserved.

### 3.03 Muddy Footfalls
- [x] Bounded transient cosmetic alternating actual wet natural-ground steps, reduced graphics cap, no AI/stock/save changes.

### 3.04 Steady County Camera
- [x] Bounded actual County isometric camera follow with stop settling and large change snap, no change to actual joystick/position or legacy camera.

### 3.05 The Road After Dawn
- [x] Ongoing County Field plan beyond Day 2, actual guarded shared locker, garden, filter and community shortage priorities with no automatic costs.

### 3.06 Field Foundations
- [x] Dedicated declaration-only field-planning bundle, exact moved and retained AST, source-map anchors, versioned atomic offline/startup mixed-release guards, no gameplay changes.

### 3.07 Room at the Table
- [x] Local actual county resident invitation preview with first post-arrival breakfast care/shortfall and explicit guarded confirmation, no invented stock or automatic resident.


### 3.08 Underbrush
- [x] Original bounded folded-leaf county scrub in unchanged decorative positions, same mesh triangle budget and no gameplay or legacy-world change.


### 3.09 The Essentials
- [x] Direct guarded current immediate survival actions in County Field plan; consistent arrived community count, no invented stock or automatic actions.


### 3.10 Seasonal Earth
- [x] Original dynamic seasonal outdoor ground and broad-leaf tone, unchanged actual terrain/weather/game state and legacy.


### 3.11 Water for the Table
- [x] Actual garden work revalidation and explicit protected shared hose decision, retaining last water and existing crop rules.


### 3.12 Three Mornings
- [x] Actual three-breakfast shared water outlook and clean-once comparison using current filter/rain/roster, no automatic work or invented stock.


### 3.13 Feed the Community
- [x] Opt-in automatic next-breakfast priority using actual roster/fresh food and protected source stock; real existing finite route authority.


### 3.14 Meals Ahead
- [x] Actual expiry-aware three-breakfast shared food outlook with one-time virtual use, existing cold power and currently ripe permitted garden; no real stock changes.


### 3.15 Find Cover
- [x] Immediate outdoor shelter priority and nearest genuinely known refuge shortlist, guarded local marks and remote route quotes.


### 3.16 At the Locker
- [x] Direct guarded urgent local shared provision use, actual same reserve protection with explicit override, no intermediary transfer.


### 3.17 Worn Threads
- [x] Original bounded near infected irregular cloth wear, reduced geometry and isolated mode cache, unchanged gameplay/distant/legacy.


### 3.18 What to Plant
- [x] Empty-tray actual crop comparison with conditional harvest dates and guarded explicit plant choice.


### 3.19 Roadside Memories
- [x] Actual ordinary roadside conversations and deal snapshots in the existing Survivor meetings journal, no unseen location or date fabrication.


### 3.20 Leave a Way Back
- [x] Read-only conditional out-and-back County walking budget with selectable time on site and actual normal return to Four Corners.


### 3.21 Weathered Roofs
- [x] Original roof-plane weathering on three existing distinct County roofs; no layout or gameplay changes.


### 3.22 Before Nightfall
- [x] Local and remote conditional Red Pine safety review from Field plan; actual existing watch/door conditions, critical local priority and guarded repair navigation.


### 3.23 Give Space
- [x] Actual local ordinary roadside visitor alarm feedback and optional quiet, guarded five-minute wait; no free meeting or trust.


### 3.24 Critical Needs
- [x] Direct critical needs HUD-to-Field-plan action, acute vs stable injury priority, actual known-dressings navigation and unchanged consumption guards.


### 3.25 Out of View
- [x] Conservative exact town-business mesh bounds and clip rejection for County direct/reflection passes; unchanged meshes and legacy.


### 3.26 Ready to Play
- [x] Actual deferred startup-file progress and safe refresh if core fails to open; preserve existing build mismatch/offline and save protection.


### 3.27 Inventory Foundations
- [x] Existing inventory ownership and pack/gear declaration extraction with exact retained AST, independent bundle/source maps and mixed-release save guards.


### 3.28 County Frustum
- [x] Conservative exact loaded surface-cell clip rejection after existing gate; independent direct/reflected view, wind margin and unchanged physical geometry.


### 3.29 Shared Experience
- [x] Guarded actual resident mentoring for original skill counters; finite daily practice, local physical availability and saved record.


### 3.30 Pack Light
- [x] Actual Field plan overloaded pack summary, direct weight review and guarded larger-bag/locker actions, without automatic inventory changes.


### 3.31 Check Your Kit
- [x] Read-only actual carried tool condition, load and slot review with guarded explicit existing equipment swap.


### 3.32 Grounded Lives
- [x] Existing ground-contact shadow budget follows actual nearby visible living residents, infected and companions without additional draws.


### 3.33 A Safe Invitation
- [x] Distinct actual local invitation reason after completed roadside deal, with existing recruitment guards preserved.


### 3.34 Someone on the Way
- [x] Accepted resident arrival and first breakfast timeline in Field plan; guarded direct local alarm review.


### 3.35 A Roof Is Not a Lock
- [x] Local starting entrance protection planning and exact remaining existing watch/door project costs; no automatic construction or remote access.


### 3.36 Count Every Breakfast
- [x] Local next-breakfast coverage and shortage in Field plan, guarded direct existing forecast review.
- [x] Honor Len's actual completed fed idle shift for the original mentorship, without inventing duties or bypassing availability.


### 3.37 Field Tailoring
- [x] Curved near-player cargo pockets and knee fabric details on the existing animated thigh, unchanged far/legacy/other actor mesh.


### 3.38 Nearby Choices
- [x] Optional local overlap choice from Pack Field, actual reachable alternatives only, with original default and guarded existing interactions.


### 3.39 Before You Loot
- [x] Compact actual container-to-pack load preview and guarded stale bulk quote, without changing ordinary single-item transfer or legacy behavior.


### 3.40 Search What Is Here
- [x] Actual nearby overlapping town/fixture/furniture/crate search alternatives using the original physical search workflow.


### 3.41 Shelter Foundations
- [x] Exact original shelter runtime extraction, independent source map and atomic offline/startup release guard.


### 3.42 Materials for Home
- [x] Compact combined unfinished home project material budget, known-stock breakdown and actual capacity forecast with guarded ledger shortcuts.


### 3.43 Red Pine Counter
- [x] Authored bounded diner worktop, cupboard fronts and register geometry on the original land buffer.


### 3.44 Salvage With Purpose
- [x] Recorded home-budget review during field outings with strict local locker boundary and live remaining stock.


### 3.45 Worn Webbing
- [x] Curved actual near-hero shoulder webbing using the original triangle budget.


### 3.46 Field Headwear
- [x] Rounded near-player cosmetic cap and distinct actual wool-cap cuff on original head rig and triangle budget.


### 3.47 Route Foundations
- [x] Exact original route runtime extraction and atomic offline/startup version guard.


### 3.48 Mend What Holds
- [x] Exact installed perimeter repair budget, finite work hammer alternative, guarded recorded scrap review.


### 3.49 The Diner Door
- [x] Authored original installed entrance board and hardware detail, bounded open/closed/broken mesh with actual physical door behavior.


### 3.50 Before the Road
- [x] Compact exact personal kit/condition in existing field and outing review, live known dressing filter.


### 3.51 Shut Behind You
- [x] Live local fitted entrance status and guarded actual door-menu shortcut after construction.


### 3.52 Bring Enough Home
- [x] Remote recorded shared breakfast coverage and guarded actual known-supply review during outings.


### 3.53 Focused Field Plan
- [x] Compact priority/optional action tabs with fixed navigation and original actions retained.


### 3.54 Home Approach
- [x] Specific actual shut home entrance reason on local partial route and physical approach.


### 3.55 Share the Surplus
- [x] Direct local guarded breakfast basket review from Field plan, original quote and transfer behavior retained.


### 3.56 Wake Before Thirst
- [x] Optional current personal-needs rest alarm using exact existing rates, original sleep and preparation guards.


### 3.57 Growing at Home
- [x] Known garden stage/timing in Field plan; guarded local original kitchen and remote recorded outlook.


### 3.58 Garden Shoots
- [x] Bounded county cress/pea foliage, actual stages and remaining harvest; original growth and collision untouched.


### 3.59 Garden to Table
- [x] Conditional garden harvest timing against actual next breakfast, no unripe food counted, guarded original sharing review.


### 3.60 Find the Crate
- [x] County road arrival distinct from visible local crate, guarded approach, physical search only.


### 3.61 Finite Fittings
- [x] One-time cupboard salvage, actual work/condition/loading quote, physical guard and saved use.


### 3.62 Salvage Leads
- [x] Known empty unworked cupboard salvage in actual home materials plan, separate from ordinary stock, guarded local route.


### 3.63 Clear the Doorway
- [x] Truthful local occupancy feedback using original exact door geometry and unchanged collision.


### 3.64 Short Rest Preparation
- [x] Original finite personal preparation on ordinary county shelter rest, exact selected time and local safety retained.


### 3.65 Irrigation Kit
- [x] Actual garden equipment/catch report and guarded original irrigation review; clean and irrigation stock separate.


### 3.66 Behind Closed Walls
- [x] Actual secured county room occlusion in rest gate, unchanged active threat and opening defenses.


### 3.67 Road Alarms
- [x] Recorded next events in original short and cot refuge limits, exact explicit rest and stale event guard.


### 3.68 District Landmarks
- [x] Current county mapped crate and building approach in Field plan, known-only records and original guarded routes.


### 3.69 Clear the County
- [x] Truthful current physical door and hatch obstruction labels, original collision and operation guards.


### 3.70 Refuge Readout
- [x] Local county roof/openings/rest gate and truthful separate general work guidance in the Field plan.


### 3.71 One Minute More
- [x] Local road alarms include imminent recorded events using the original one-minute minimum, explicit confirmation and unchanged needs.


### 3.72 Break Contact
- [x] Truthful blocked road feedback and optional local road compass bearing without bypassing pursuit.


### 3.73 Weathered Thresholds
- [x] Bounded original door/hatch hardware and visible saved wear on both faces, unchanged opening collision.


### 3.74 Quiet Bearings
- [x] Context-aware default crate bearing and bounded mobile compass text with explicit waypoints preserved.


### 3.75 Pressure at a Glance
- [x] Concise actual pursuit/action HUD state from the original guard, no actor markers or behavior changes.


### 3.76 Refuge in Pack
- [x] Contextual local county shelter shortcut under the mobile Pack Field tab, original action gates.


### 3.77 After the Rest
- [x] Last actual local short-rest summary, true resident breakfast outcomes and separate recorded event times, unchanged simulation.


### 3.78 Compact Field
- [x] Bounded mixed-case phone Field tab context leaves more action space without hiding local or route status.


### 3.79 Home Alarm Minute
- [x] County home alarms include imminent actual events without extending existing rest limits or bypassing needs.


### 3.80 When the Ledger Is Empty
- [x] Relevant urgent supply filter and mapped unsearched town inspection fallback with no hidden stock.


### 3.81 Nearby in Reach
- [x] Contextual optional mobile nearby-action shortcut, unchanged default and original physical safety checks.


### 3.82 Roadside Finds
- [x] Original bounded roadside bag art reflects actual searched stock while closed bags conceal unknown contents.


### 3.83 Maintenance Landmark
- [x] Real mapped maintenance cover and original physical route, unknown stock remains unknown.


### 3.84 Leave the Spare
- [x] Optional finite maintenance salvage sorting, capacity preview and persistent actual leftover supplies; legacy direct search preserved.


### 3.85 Pack a Choice
- [x] Explicit multi-resource ordinary-loot quantity basket, projected load, persistent finite remainder and original guarded physical transfer.


### 3.86 Field Sorting
- [x] One-step access to the existing choice basket, stable paired mobile controls and native visual feedback for actual maintenance leftovers.


### 3.87 Clear Feet
- [x] Bounded actual-player orthographic roof-edge cutaway for the original town building geometry; no camera-center teleport, collision or sight change.


### 3.88 Before the Rain
- [x] Current-vs-conditional rain plan through existing physical home alarm, actual reserve math and personal needs guard; no forecast stock or automated rest.


### 3.89 A Working Collector
- [x] Native bounded rounded collector and actual capacity-dependent filter wear; original expanded catchment, reserve and physical rules retained.


### 3.90 Beyond the Town
- [x] Empty-ledger neutral county exploration fallback with real known record status, direct distances and original guarded route review.


### 3.91 Room for Rain
- [x] Optional post-foundation catchment quote, real material and load accounting, actual next-rain timing boundary and original guarded water work.


### 3.92 Replant at Dawn
- [x] Correct resident gardening ownership after final ripe portions are eaten; actual post-meal tray and existing one-job rules verified.


### 3.93 Their Morning
- [x] Actual saved resident breakfast/work outcomes and recorded departures in Field plan, with original read-only shift history shortcut.


### 3.94 In Your Hands
- [x] Guard original single-unit and individual gear movements with actual physical owner/source/target, no duplicate finite crate or stale remote stash.


### 3.95 Before the Watch Falls
- [x] Conditional minimum watch repair and actual one-time fitting leads in the original safety plan, no hidden stock or automated repair.


### 3.96 The Soil Clock
- [x] Explicit actual rain-vs-soil stage order and guarded original alarm review; no earlier harvest or automatic watering.


### 3.97 Keep the Alarm
- [x] Retain a chosen fixed shelter wake time through safe explicit provision preparation; recalculate dynamic needs alarms and preserve shared stock reserves.


### 3.98 One Ripe Portion
- [x] Quote one actual ripe crop portion and compare original needs/time limits with the next conditional water event without granting future water or eating remotely.


### 3.99 Break of Footfall
- [x] Distinct original audio-only spatial cue at actual infected lunge commit; no combat timing, AI hearing, legacy or save changes.


### 4.00 Tracks in the Rain
- [x] Nearby visible infected actual wet-ground contacts leave short-lived irregular prints within the existing full/reduced graphics budget; no hidden tracking or markers.


### 4.01 Water Beyond the Road
- [x] Actual Coldwater return budget includes original filter treatment/cleaning bound without assuming raw water is clean or the local path is safe.


### 4.02 Water at the Stove
- [x] Actual guarded stove water preparation consumes one carried untreated portion and finite stove heat; new local resource choice without free supply.


### 4.03 Another Way In
- [x] Optional actual crate approach sides from current mapped geometry; preserve original default and all physical access/pursuit rules.


### 4.04 Stay Awake
- [x] Bounded actual awake time in secured quiet diner with ordinary needs/strain instead of sleep benefits; explicit event and condition preview.


### 4.05 What Is Left
- [x] Actual shared sealed food and clean water visible as bounded physical tabletop items, no duplicated inventory or collision changes.


### 4.06 Carrying the Weight
- [x] Actual fatigue/deprivation affects only neutral hero posture and walking lift; same geometry and no gameplay or combat changes.


### 4.07 Two Stops
- [x] Manual slower mixed meal/water supply objective, actual finite shared return, no bonus or handoff, original daily limit and morning route parity.


### 4.08 Recovery Outlook
- [x] Explain persistent actual shortage strain and conditional recovery rates without spending time or provisions.


### 4.09 One Loose Fitting
- [x] One actual empty Red Pine pantry fitting converted to scrap through guarded finite work and carried tool condition, no ordinary loot refill.


### 4.10 Tomorrow’s Watch
- [x] Conditional actual next duty-night watch comparison and repair budget inside original Len work conversation; no assumed completed duty.


### 4.11 Last Light
- [x] Visible actual completed guard at dusk, safe doorway/return route and native lookout head motion; no new protection or saved state.


### 4.12 Watch the Hours
- [x] Bounded deliberate two/four-hour awake choice and local recorded events, actual hourly patrol and entrance interruption with ordinary costs.


### 4.13 Known Fittings
- [x] Finite actual garage parts-bench fitting and unified recorded pantry/garage/Fir Street work leads in current repair and catchment reviews.


### 4.14 Kitchen Clock
- [x] Native wall timepiece reading actual saved minutes and optional worn notice details, same wall footprint/no gameplay changes.


### 4.15 Garden or Guard
- [x] Conditional original garden job alternative in the existing next watch duty conversation, recorded growth/rain/current table and reserve math without granting work.


### 4.16 Cautious Walk
- [x] Optional current visible threat-aware local walking guide, existing collision and save, no hidden tracking or automated movement.


### 4.17 Next at Home
- [x] Compact next-home-event Rest card and direct original guarded awake review; no additional automatic actions.


### 4.18 Keep it Running
- [x] Original manual maintenance selection in unified Len conversation; conditional existing upkeep and recorded filter timing, no extra work.


### 4.19 One Watering
- [x] Guarded one-tap captured irrigation from actual empty carried can, exact original fill cost and rain-overlap retention.


### 4.20 Shared Dispatch
- [x] Explicit direct shared ration payment for original ordinary and mixed June runs, exact protection review and unchanged automatic reserve floor.


### 4.21 Completed Shift
- [x] Same-day completed guard credit survives a next-day assignment choice only while actual resident remains, no phantom return or future work.


### 4.22 Lighter Light
- [x] Original finite Float32 surface normalization hot loop simplification; native posed colour parity and actual browser CPU replay.


### 4.23 Rest in Reach
- [x] Compact Rest tab with the existing next-event review first and easy to reach on portrait mobile; no behavior change.


### 4.24 Weathered Watch
- [x] Native actual-condition reclaimed watch wood and hardware, existing physical footprint and reduced detail.


### 4.25 Red Pine Module
- [x] Exact declarative Red Pine subsystem extraction into existing shelter runtime, coherent offline build and test parity.


### 4.26 Before the Fitting
- [x] Readiness of only actually inspected fitting sources, separate ordinary gear and spent work, original local approach.


### 4.27 Irrigation Calendar
- [x] Conditional practical crop estimate using recorded rain, actual can/current catch and future fitted-bucket catch; actual original timing and no clean water.


### 4.28 Pack for the Build
- [x] Explicit real project requirement-to-pack-goal review, existing higher targets preserved, no automatic collection.


### 4.29 Pocket Field Plan
- [x] Optional compact real field summary and original Next/More actions, full plan always reachable unchanged.


### 4.30 Listen at the Door
- [x] Real short-lived audible exterior event in the fitted shut entrance review; no hidden position or safety guarantee.


### 4.31 Town Collection
- [x] Finite searched-local-cupboard community collection, spare ration, timed pickup, actual barrier/danger and notebook conservation.


### 4.32 Salvaged Drums
- [x] Verified CC0 weathered rain drum fitted to existing installed collector footprint, original reduced fallback and filter mechanics.


### 4.33 Courier Rations
- [x] Shared exact reserve review for all three finite couriers, original last ration protection, guarded explicit reserved cost and notebook.


### 4.34 Logistics Module
- [x] Exact original logistics and courier declarations consolidated into existing shelter runtime with source-map and offline parity.


### 4.35 Pocket Provisions
- [x] Critical HUD opens compact plan and current known accessible local provisions; original full plan/action and no hidden supplies.


### 4.36 Shortage Pressure
- [x] Per-save optional Standard/Harsh/Accessible shortage consequences, exact original defaults and live preview.


### 4.37 Town Shelter Audio
- [x] Original local town roof and real door/shutter state affect existing rain/wind ambience only.


### 4.38 Borrowed Tools
- [x] One actual finite known garage fitting can be collected by explicitly loaning an existing tool, exact ownership/condition/return and original cost.


### 4.39 Courier Tool Record
- [x] Actual live loan/returned ownership in Pack and ledger, original local pantry retrieval and no remote or duplicate gear.
