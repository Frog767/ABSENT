# ABSENT · Blackwater County

A phone-first survival game set in Blackwater County. Explore on foot in isometric or third-person view. Decide who eats, where to sleep and what to risk for the people who share your shelter.

[Play ABSENT](https://frog767.github.io/ABSENT/) · [Development roadmap](ROADMAP.md) · [Current expansion ledger](EXPANSION_6.md)

The complete release history is retained below. See the current expansion ledger for the latest tested changes.

## Play

Open the [hosted game](https://frog767.github.io/ABSENT/) in a WebGL browser. On an iPhone, use Safari’s Share menu, choose **Add to Home Screen**, enable **Open as Web App** if offered and tap **Add**. Launch the new icon online. Wait for **Ready offline** on the title screen in portrait. The game stores a local copy including all 29 voice clips. Reconnect to receive updates or restore evicted files.

Each browser or installed app may have its own saves. Continue an existing run where you started it. Clearing site data can erase both the game cache and progress. To play a downloaded copy on desktop, keep the voices folder beside index.html and open index.html directly.

## Field Kit

- New touch survival runs open in isometric view unless you already chose a camera. Use the left stick to move. Spread two fingers over the scene to zoom in or pinch to zoom out. Use **View** for third person and drag the world to look around. Camera preference and overhead zoom are saved locally.
- Check **Pack** for health, hunger, thirst and supplies. Above nine load units, sprinting burns more stamina. Scrap counts double. The thin bar below your name shows stamina.
- A hit while crouching can slow your stride. A hit from behind while upright slows stamina recovery. A forearm wound slows searches. Under **Pack → First aid**, decide which wound to dress. Each treatment consumes one dressing and restores one health point. Wounds from older saves have no added penalty. A successor keeps the pack and starts healthy.

## New survival

Start at Red Pine Diner. You can stay with June or go straight out into the county. The town map offers walking routes when you want them. The original voiced mystery has its own **New story** and **Continue story** options. Each mode has a separate local save. A new run replaces only its own slot.

- Tap **Diner → Search pantry**. Take what you need. Look at the back counter to see what remains. Tins, water bottles, dressings, metal and fuses disappear as you take them in the four town buildings. Individual items stay gone, including after a reload. Search seven other locations in town. Heavier packs burn through sprint stamina faster. Put spare items in the shared locker.
- In the field, stand still and tap **Search** or **Crate**. Rummaging takes about three quarters of a second. **Sneak** first to open things more quietly at half speed. The infected can hear a latch through a nearby wall and come to the place they heard it. Move, attack or tap **Stop** to cancel. The diner pantry is instant. The inventory panel pauses the world.
- Give June a bottle or a meal. She chooses a run based on your injuries, the locker and the rain filter. She goes out once a day and returns after 90 game minutes. Check the locker and the journal. Helping her again improves the return. You can meet her at the destination.
- Look for scrap and a fuse at the garage. Carry two scrap and one fuse to the diner to fit the filter. At 18:00 each day it adds two bottles to the locker.
- One second of active play advances a minute. Eight hours of sleep costs about 37 hunger and 50 thirst. Eat and drink from **Pack** first. You need some distance from the infected before you can sleep. They repopulate during the time skip.
- Robin can inherit the pack once. You can continue for as many days as you survive. Needs slow stamina recovery, reduce maximum stamina and walking/running speed at severe levels, and prevent sleep when supplies are too low. Hunger alone cannot end a run.

## Safe Keeping

The game keeps its original separate local Survival and Story saves, and mirrors checkpoints into a separate IndexedDB database when supported. **Title → Save backups** checks the local copies. If a mode's main save is missing or unreadable, an intact backup can be restored after confirmation. A valid active save, including a recorded final death, is not overwritten. Both copies stay on the same browser or installed app; this is not cloud storage, and clearing all site data may erase both copies. Older saves work unchanged.

## Found Objects

Kenney CC0 radio, pear and rock meshes from the Furniture, Food and Nature kits are now visible in the diner, Orchard and county landscape. glTF Transform converts selected meshes offline into the existing compact triangle format (no new collision blockers or runtime model loader). Cannon-es fixed-step physics adds a brief landing animation when dropping a supply bundle; its saved location, ownership and resources remain unchanged. All selected assets and source conversion are credited in [prop notices](vendor/PROP_ASSET_NOTICES.txt).

## Field Motion

Ground gains a tiny locally bundled CC0 forest-floor texture from Poly Haven plus deterministic OpenSimplex shading (terrain colours only; landmarks and collision stay unchanged). Selected Quaternius CC0 Standard animation curves are sampled and retargeted to ABSENT's original rig: infected walking and Len's watering pose. Combat timing and movement remain the existing simulation. Howler handles existing original dialogue clips in real browsers, with the native audio path as fallback. The assets and dependency bundle remain offline, free and credited in [field asset notices](vendor/FIELD_ASSET_NOTICES.txt) and [library notices](vendor/THIRD_PARTY_NOTICES.txt).

## Open Foundations

Three open-source libraries are now bundled locally without external runtime requests: EasyStar.js for a bounded alternate infected route if the original pursuit stalls, RBush for dense streamed-cell obstacle lookups, and XState for consistent resident breakfast/shortage transitions. Saved fields and original game systems stay compatible. The bundle is cached for offline play, including its third-party notices. See [vendor notices](vendor/THIRD_PARTY_NOTICES.txt) and [source entry](vendor/game-libs-entry.mjs).

## Workbench

Use **Diner → Workbench** or the searched garage parts bench. Clean cloth is a new finite scavenged material, found in the pantry, furniture at Fir Street and the Ash Freight cache. At a quiet bench, craft one field dressing from one cloth and one clean water in 20 game minutes, or a replacement canvas pack from two cloth and one scrap in 35 minutes. Patch damaged carried packs or an oilskin coat for one cloth and ten minutes. Materials and outputs use the existing inventory; nothing is cloned or refilled. Existing saves receive the new finds once, even in previously searched locations.

## Hold the Line

At either Fir Street house, stand inside near a window or door to check its condition in remaining hits. Ordinary boards withstand six impacts; reinforce an existing barricade for one scrap and 20 game minutes to withstand nine. Reinforcing preserves damage already sustained. Repair a damaged closed door, window or barricade for one scrap and 15 minutes. Rebuild a broken opening for two scrap and 30 minutes, restoring a functional unlocked door or window. Reinforcement is visible and lost if the boards are pulled down or breached. Maintenance requires a quiet area and a clear opening; work makes noise. The home floor plan reports each barrier's condition. Old saves retain existing boards and damage.

## Home Faces

Len is now visible at Red Pine after arriving and disappears from home when he leaves. On a successful garden-work morning he walks along the diner doorway to the tray and returns; otherwise he idles inside. His visual routine uses the same saved arrival, work and departure state, so reloading or travelling cannot duplicate him. The diner Community panel remains the way to manage his assignment. Short landscape touch buttons are at least 44 CSS pixels tall.

## Fragile Trust

Len tracks consecutive incomplete breakfasts. He skips work if hungry or thirsty, warns you after the third incomplete day, and leaves for Coldwater after a fourth. A full breakfast resets the streak. Check the community panel, pack, journal and time preview before skipping time. If he leaves, his travel takes 90 minutes and he returns to the normal visitor rotation; he will consider another invitation after two game days. His existing trade and cache remain. No resident is duplicated or permanently deleted.

## Fresh Table

Put fresh pears or bread rolls in **Diner → Shared locker → Fresh shelf**. Two unspoiled pears or one unspoiled bread roll count as one resident breakfast. June and Len eat the oldest available complete fresh meal before consuming a tin; both still need a bottle of water. The shelf displays current meals and meals that will remain fresh at the next 08:00 check. Food keeps its individual expiry and may be reclaimed or discarded; no food is added to the tin counter. A lone pear or food that expires at or before breakfast is not consumed.

## Clean Filter

The Red Pine filter treats twelve bottles before it needs cleaning. The daily rain collection and manual treatment share this capacity; if just one bottle of capacity remains, the next rain produces one rather than two. A fully clogged filter produces no clean water until you clean it. At **Diner → Water station**, safely spend 30 game minutes cleaning it without using scrap or water. Rain during that time uses the old capacity. Existing filters start clean, and wear persists through travel, sleep and reload.

## Empty Stomach

Hunger and thirst now affect maximum stamina and movement as well as recovery. At 85% thirst or 90% hunger, stamina caps at 70 and movement slows by 8%. At 95% thirst or 98% hunger, stamina caps at 45 and movement slows by 20%. Check the Pack and rest/travel preview for warnings. Eating and drinking remove the penalty as needs drop; stamina then recovers normally. Rest cannot give more stamina than your current needs permit. Existing saves gain these reversible effects, and successors start with fresh needs. The story and drills are unchanged.

## Orchard Harvest

At **Map → County → Orchard**, open the searched crate's false bottom and select **Orchard harvest**. Pick up to three pears per game day, ten game minutes each, when the surroundings are clear. Each weighs one unit, restores 24 hunger and 24 thirst, and spoils eight hours after picking. Keep tins for the community, eat fresh fruit in the field, or carry fruit to a stash. Harvesting never refills the original crate, changes the visitor's trade or consumes your existing supplies.

## A Second Bed

Help Len at Coldwater, then offer him a bed when the coast is clear. He walks to Red Pine in 90 game minutes and leaves the rotating visitor schedule while recruited. The original deal and trail cache stay intact. At the diner open **Community** to check his arrival, breakfast and garden assignment or ask him to leave. He takes one meal and one bottle daily at 08:00, after June's breakfast and before her morning run, never from your pack. If fed and assigned to the garden, he plants cress in an empty tray, waters a dry crop with spare locker water, or seals two ripe portions with spare scrap. He does one job a day and keeps the last water and scrap for other needs. If short on food or water, he rests. Recruitment, travel, assignment and ration history survive a reload. Len appears at the diner after his arrival; see Home Faces.

## Supply Board

After helping June and giving her the locker key, open **Diner → Morning runs → Supply board**. Choose Balanced, a four-meal reserve, a four-bottle water reserve, or a two-dressing medical reserve. At the next 08:00 check she tries to fill the chosen shortage, or falls back to the existing balanced routine when the target is met. Urgent dressings take precedence if you are injured. She still leaves the last ration in the locker, needs a spare ration for the trip and goes out only once per day. The assignment persists but does not redirect an active trip. Taking back the key pauses future trips.

## Coldwater

Visit **Map → County → Coldwater**, search the marked crate, then reopen its false bottom and choose **Spring bottles**. There are three untreated bottles per game day. Each adds one load unit; they are not usable as drinking water and can be dropped, stashed or recovered like other gear. At Red Pine, fit the rain filter and open **Diner → Water station**. Each treated bottle takes 15 game minutes and becomes one normal clean-water bottle. The spring count and individual bottle locations persist. Safe collection and treatment require quiet surroundings. The existing rain collection system still works.

## Long Day

Fatigue builds as game time passes, faster while sprinting. Above 70% it slows stamina recovery, with a larger penalty at 90%. Sleeping in a secure diner or claimed safehouse reduces fatigue; check the alarm preview before resting or travelling. A fresh survivor (including a loaded older save without a fatigue field or a successor) starts rested. Fatigue and its treatment stay separate from hunger, thirst and short-term stamina.

## Shared Table

At Red Pine, open **Diner → Shared table** and start shared breakfast if you want to reserve one tin and one bottle from the locker for June every day at 08:00. It is off by default, including on old saves. She takes what is there, even the last ration; keep stocking the locker or switch back to manual sharing. A complete breakfast adds one extra supply to trips she starts that day. Morning-run permission stays separate. The panel and journal record missed rations, and the pack shows the current day's status while you are out. The policy runs through travel and rest; it never uses your personal supplies.

## Living Inventory

In survival, choose **Map → Garage**. Search the parts bench and take the claw hammer. Open **Pack → Inventory → Tools → Claw hammer → Equip main**. A hit wears the hammer down. Missing costs stamina only. A broken weapon leaves you fighting barehanded. Spend one scrap to restore up to half its original durability. Keep a second weapon in your off hand and swap from Pack.

| Tool | Stamina per swing | What to try |
| --- | ---: | --- |
| Kitchen knife | 7 | Conserve stamina at close range. |
| Chair leg | 10 | Keep a spare in the off hand. |
| Claw hammer | 13 | Knock a pursuer back. |
| Crowbar | 15 | Pry the lock at 14 Fir St without scrap. |
| Wood axe | 24 | Drop an infected with one clean hit. |

- **Carrying.** A canvas pack handles 9 load, a trail pack 13 and a frame pack 18. Check the dresser at 17 Fir St or reopen the emptied Orchard crate. Sprinting overloaded wears the straps. A broken or unequipped pack leaves a comfortable load of 5. Excess load slows movement, increases sprint drain and adds 4 stamina to each strike.
- **Storing.** Leave gear in searched Fir Street furniture or use an item’s **Drop here** action. Use **Pack → Ground** for individual supplies and nearby bundles. Your journal records directions. Stored items retain condition and expiry through travel, sleep and reloads.
- **Clothing.** A wool cap helps on cold nights. The oilskin coat helps in rain and absorbs hits until damaged. Work boots protect the legs while sneaking. Cold and wet conditions slow stamina recovery outdoors.
- **Food.** Pears restore hunger and thirst. Bread restores more hunger. Pears last eight game hours, rolls sixteen. Time starts when the run first loads this inventory. Tins keep. Clip a snack or care item to your belt to access it from Pack.
- **First aid.** Infected hits can leave a wound exposed. Use disinfectant or finish dressing all wounds within four game hours. Fever slows recovery and requires antibiotics. Painkillers suppress injury penalties for 90 game minutes. Try the clinic cabinet.

Existing saves gain the new gear once, including in previously searched locations. Previously collected supplies stay collected. The voiced story and street drills use their original combat and inventory.

## A Place to Sleep

Open **Map → 17 Fir St** in town. Stand on the doormat, open the door and walk in. Move clear of the threshold and close it. Open **Pack → House → Claim safehouse** and confirm. A folded blanket marks your bed. You can claim either house. Moving to the other one leaves the previous supplies and furniture in place. June and the community locker remain at Red Pine.

- **Rest.** Open **Pack → Safehouse → Set alarm** inside your claimed house. The alarm uses the same hunger, thirst and time costs as the diner. Sleep advances June’s errands, crops and weather. If a door or window broke, board the gap. If infected are close, the house is unsafe. A claim gives you somewhere to sleep, with no immunity from pursuit.
- **Store.** Search any piece of furniture in either house, then choose **Store supplies**. Scrap takes two spaces. Everything else takes one. The bedside holds four spaces, the table six, the fridge eight, the cupboard ten and the dresser twelve. The table and dresser show the items left on them. Your journal records what you left at each searched spot.
- **Rearrange.** Search the table or dresser and choose **Move**. The dot on the floor plan is you. The amber rectangle shows where the furniture will land. Step away if you are in the way. Sliding the piece changes cover and walking space and may draw infected. Items move with the furniture. You can put it back the same way.

## Fir Street

In survival, open **Map** and pick **17 Fir St**. Follow the dotted line west of Four Corners. Stand by the doormat and tap **Door → Open door**. Walk through with the joystick. Step clear of the frame before you close it. Look for scrap in the kitchen cupboard.

Across the road, **14 Fir St** is locked. Pry the lock for one scrap or break the kitchen window for free. Breaking glass carries much farther. Walk through the gap and unlock the front door from inside if you want a second exit.

Search the fridge, cupboard, table, dresser and bedside in each home. Each stash keeps what you leave behind. Try sneaking to reduce the noise. The journal records a clue from each address.

From inside, spend one scrap to board a door or window. Boards buy time against pursuers. Listen for the impacts. If you need to escape, pull the boards down to open the gap. You lose the scrap. Broken glass, splintered doors, boards and supplies persist when you continue. The diner is still home.

## Night Watch

Use **Diner → Set alarm** to rest for an hour, four hours or eight hours. When an event is between one minute and eight hours away, you can also choose to wake for June’s return, evening rain, daybreak, the morning supply check, the next garden stage or half an hour before fresh greens spoil. Events that coincide share one button. Selecting a time shows what your hunger and thirst will be when you wake. Confirm to sleep, or change your mind without spending time.

Try giving June a bottle and choosing **June home**. If you wake at 18:00 with the filter installed, check the locker for both June’s delivery and rainwater. Infected patrols change during sleep. You need to shake nearby pursuers and have enough room on both hunger and thirst meters. A short nap may work when eight hours would cost too much.

The county travel screen also estimates arrival time, darkness, hunger and thirst. A warning flags fresh greens due to expire by arrival. Marking a walking destination still costs no time.

## First Cut

Take scrap from the garage parts bench to **Diner → Kitchen garden**. One scrap builds a permanent tray. The diner has seeds for two crops. Growth times are compressed for play.

| Crop | Waterings | Fresh portions | Each portion reduces |
| --- | --- | --- | --- |
| Cress | Two stages of 8 hours | 2 | Hunger by 40 and thirst by 12 |
| Pea shoots | Three stages of 12 hours | 4 | Hunger by 55 and thirst by 12 |

Use one bottle from your pack to start a stage, or wait for the 18:00 rain. Rain also works without a filter. A dry tray waits. Try watering cress before 10:00, then sleeping eight hours. The evening rain can finish the job while you explore. Check **Pack** for the next watering or expiry.

Eat fresh portions at the diner within 24 game hours of ripening. To keep food for the road, use one scrap from your pack to preserve two portions as a tinned meal in the shared locker. You can plant again after the tray empties. Existing tinned meals keep indefinitely.

Once you have given June the locker key through **Morning runs**, you can also choose **Let June seal tins** in the garden. At 08:00, if she is home, she can preserve one pair of portions using spare locker scrap before deciding what supplies to collect. She leaves the last scrap. Taking back the key also cancels this permission.

## Red Canvas

Complete a trade or collect a reply to a meal. Open **Pack → Journal** and choose a bag for written directions. Each stop has a different lead, including deals already made in older survival saves. If you need a bearing, choose **Mark bag on compass**. To turn it off, choose **Clear compass** in the journal. Following the directions on foot costs time and exposes you to patrols.

For example, after helping Cal, walk east from the Four Corners crossroads. At the next crossing, look southwest for a red pouch on a crate. Stand still to search. Choose **Open red bag** if the outer crate still has supplies. You can take one item and leave the rest. Once the bag is empty the lead disappears. Helping the same person twice gives one bag.

Phone interruptions now save survival progress as the game pauses. The active search stops. If you were playing, use **Resume** to return to the street.

## Under Stone

Open the amber crate at a named stop and take its supplies. Open **Crate** again to use the false bottom. Leave heavy scrap for later, or put a spare bottle along your route home. You can see the pack load before each transfer. A strip of blue cloth marks a crate you have used for storage. Check **Pack → Journal** for your last count at each stop. Ordinary roadside caches still have a single haul.

At a quiet stop, you can also leave a meal under the lid. It comes from your pack. Change your mind and you can reclaim it before the visitor returns. Come back after their next shift begins and look inside for a handwritten reply and a small supply. If you stayed at the stop through midnight, walk out of the district and return so the shift can change. Each person responds once. They leave your private stash alone. A meal for Ruth keeps Cal’s water delivery available.

## Second Key

Start at the diner and **Give June water** while healthy. She heads to the Orchard. **Pack** tells you where she went and how long until she gets home. Try travelling there, finding the shelter and looking to the left of the crate. June wears a pale blue jacket. She withdraws if infected get close. Lead them away and give her time to come back.

June goes to Mercy Field for dressings when you are hurt and the locker has none. Her other routes are Coldwater for water and the Orchard for food. She spends part of each 90-minute trip on the road. Only her time at the destination is visible. A trip is independent of the local visitor rotation. When you find her, you can take one item early. That leaves one less for the diner. The porch bonus still depends on the actual return time.

After you first send June out, choose **Diner → Morning runs → Leave June the key** if you want her to use the locker. Try storing two bottles and leaving the food shelf empty. At 08:00 June checks for shortages. She can take one spare bottle or tin for the road and leaves at least one of that item behind. She never takes from your pack. She skips a trip if both shelves hold two or more and dressings are not needed, or if she has already been out that day. Taking the key back stops future automatic departures. Check the journal for departure and delivery times, including after you sleep.

County visitors now pause to face you and move away from infected they see. Trading resumes after danger passes. A quiet stop still has its supplies and a trace of the person who left.

## Street drills

Choose **Street drills** on the title screen to practise combat, escape a group in Breakaway or sneak past the clinic lookouts in Hush. Practice leaves your campaign save untouched. When an infected loads its weight onto one leg, interrupt the rush with Strike or dodge. A second tap during recovery queues the next strike. Release the stick to backstep or steer for a directional dodge. Hits no longer open a dialogue mid-fight. Nearby infected shorten your recovery window when they surround you.

Try the three-infected drill. Let two close in, face them, tap **Shove**, then sprint past them. A shove costs 24 stamina, interrupts rushes and deals no damage. A strike costs 11 and a dodge costs 18. Look over your shoulder and listen for a snarl. There are no enemy markers, rear warnings or hit icons.

**Breakaway** starts after dark on the road east of the diner. You can look around and select Sprint before you move. Moving, fighting or calling out starts the clock. Follow the amber compass to the lit doorway and cross the threshold. Killing the infected alone won’t finish the drill. For a clean run, sidestep the first infected, sprint along the road and turn into the entrance before the last one catches you. Retry resets only this drill.

### Hush and stone throws

**Hush** starts in a crouch, facing down the road. Leave the camera where it is for your first throw. Tap **Throw stone** or press **T**. When the lookouts turn towards the clatter, move right along the road, then turn towards the clinic and step through the green doorway. If they see you, you can immediately retry.

The same trick works in both modes. Choose **Sneak** and aim the camera, or point the movement stick as you throw. In isometric view, your character faces the throw direction. A wall shortens the arc. Wait five seconds between throws. Seeing you or hearing your footsteps can pull it away from the stone. Stay low, change direction and give it time to lose interest.

### Blindside

Choose **Street drills → Blindside**. Two infected rush from opposite directions. Leave the starting camera in place and watch the approaching infected lean into the rush. Push the stick left or right and tap **Dodge** once. On a keyboard, hold A or D and press X. Both attackers have to miss the same dodge. A strike, shove, second dodge or injury ends the attempt. Retry restarts the drill and leaves the campaign alone.

### Sidestep and counter

Try **Street drills → One infected**. Walk towards an infected or let it approach. As the attacker plants its feet and draws its shoulders back, push the stick sideways across the rush and tap **Dodge**. Release the stick, then tap **Strike** as the attacker stumbles. On a keyboard, use A or D with X, release the movement key and press F. A clean counter can drop the attacker in one hit.

In third person, the part of your jacket and pack blocking a nearby attacker fades so you can see the wind-up. Your camera stays where you put it.

You need room to get sideways. An early dodge or a backstep can keep you safe, but neither earns a counter. Walls and other infected can block your return strike. At walking pace your character faces a nearby attacker as it winds up, without turning the camera. The sidestep counts the ground you covered while moving the stick before tapping Dodge. Release the stick before tapping Strike to queue a counter during the dodge. Keep holding a direction to aim the strike yourself. Sprint to turn away and take a full-length dodge.

### Combat and movement

- Point the stick or hold movement keys as you tap Strike or Shove. Strike favours that direction, with a turn to a close attacker if there’s no target ahead. Shove covers the direction you chose.
- You can queue one follow-up through recovery. Crossed-out moves cost more stamina than you have.
- An open backstep travels about two metres. A wall or an infected can block it. Angle away from a group to escape. Dodge after your hands connect to get out early.
- Footfalls follow distance travelled. Running blends in as you gain speed and the lead foot shifts as you step into a punch.

## Footfall

Turn on sound and listen at the diner door. Infected footfalls follow the planted feet. A dragging foot has a longer scrape. Wet ground changes the sound outside. The infected still react to the same player actions as before.

Swivel the third-person camera while an infected snarls. The voice tracks the camera turn. Sounds from behind lose brightness. Walls muffle a snarl or a bouncing stone, and distance lowers its volume. Isometric view keeps left and right aligned with the screen. The same distance and filtering work on devices without stereo panning.

At South Mill and Red Hollow, try the longest chase distance at the supply crate. The camera now cuts through the intervening shed. In isometric view, foliage and roofs in front of the survivor clear the centre of the view. Obstacles still block walking and line of sight.

## Porch Light

Take one scrap and one fuse from the garage. At the diner, choose **Porch light → Wire porch**. The lamps switch on at 18:30 and off at 06:00. If June returns while the lamps are on, she brings an extra item. The journey takes 90 game minutes. Infected on the street can spot the light and investigate the steps. Cutting power will not make them forget what they saw.

Out in the county, read the signs along the shelter roofs. Look for boot prints in the sawdust at South Mill and a stopped clock at Nine Pines. Scenery stays put when the visitors change shifts.

## Rain at Four Corners

In open survival, watch the crossroads as the evening shower builds towards 18:00. Rain changes with the game clock and the wind shifts across the camera. Light falls under the actual streetlamps. On full graphics, raindrops ripple through reflections in the asphalt. Reduced graphics keeps the wet wheel tracks and skips the reflection and ripple work.

Stand a step back from a supply crate and look towards the lid. If your character blocks the lid, your figure turns partly transparent. When facing a nearby trader, only the overlapping area fades. An incoming attack has priority. Movement and aim stay under your control.

## Low Light

The original low-poly characters now use a 13-bone skeleton with joint blending. The faster infected take longer strides. Watch their shoulders draw back and their knees bend just before a rush. A missed lunge leaves them leaning forward as they recover. Watch for the limp when injured, the raised guard at close range and the uneven gait of the slower infected. Nearby infected may investigate a disturbance together. Runners can curve around either side of you. If the bus blocks their preferred side, they can take the open side and stay on it until they close in or lose sight. Once you break sight, stay quiet and change direction. An infected searching your last position can check the other side of a corner if a wall blocks its first sweep.

## Getting around

Move with the left joystick or WASD. Drag the scene to look around. Q and R turn the camera. Under **Pack → Controls & settings**, change the chase distance from 2.8 to 7 metres or switch to isometric. Desktop shortcuts are +, − and V. Use Shoulder to cycle between right, left and centre. The camera moves closer near buildings.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Sprint | Tap Sprint, then move. Tap Walk to stop sprinting. | Hold Shift |
| Crouch | Sneak / Stand | C |
| Throw a distraction while sneaking | Throw stone | T |
| Strike nearby infected | Strike | F |
| Counter a missed rush | Strike after sidestep | F |
| Push nearby infected back | Shove | G |
| Change shoulder | Pack → Controls & settings → Shoulder | Z |
| Dodge in your movement direction or backstep at rest | Dodge | X |
| Interact or guide | Amber button | E |
| Pack | Pack | Escape |
| Routes | Map | M |
| Attract attention | Pack → Call out (Provisions in story) | Space |

Watch the green stamina bar. Running, dodging, shoving and striking drain it. Break sight and move quietly to lose pursuers. Above 75% hunger or thirst, recovery slows. Eat and drink in Pack or open Provisions in the story.

## County trips

Choose **Map → County** at the crossroads. Outside town, Map opens the county directly. Set a compass destination or use Travel now to skip the journey. Time and thirst advance. In open survival, break contact before skipping a journey. Look for the amber crate. County conversations are text only. Travel to Four Corners to get back to town.

In **open survival**, five of the nine named stops have a visiting survivor on any given day. Watch for a mug on the crate or a folded note under a stone. A quiet stop still has its supplies. If someone is away, come back the following day. If you stay overnight in the same area, leave and return to see the new shift. Reloading or travelling back on the same day keeps the same visitors.

If you meet Cal near the diner, try helping him before visiting South Mill. Your choice carries over even when Ruth is out. June still runs the diner and makes supply trips. The optional story keeps the original county encounters.

The 5 km × 5 km world generates nearby 64 m cells as you move. It reuses a temporary buffer to reduce pauses when crossing into a new area. There are nine named stops. Outlying terrain uses repeated woodland and roadside layouts. Only the central buildings have story interiors. Infected are simulated around the player and repopulate on long journeys. The existing two chapters are still set around the original junction.

## Optional story · The Second Shift

A new story replaces the browser-local story save. Changing browser, URL or device may separate progress. Storage for local files depends on browser settings. Story mode returns you to the diner after a loss. Survival passes the pack to one successor before a final loss. After chapter one, return to the diner to choose a shelter role. Explore the clinic and powered relay for an optional clue.

## Last Stop

Continue an existing 0.2 save in the same browser or play through The Second Shift. Once the diner has a shelter role, talk to June there again. Choose **Stay until dusk** to move the clock forward. Follow the eastern road and listen carefully at the bus. Your earlier choices affect what you hear. There are three possible outcomes, and you can keep exploring afterwards.

The map shows your position in blue and the next destination in amber. If the rain slows down your device, lower the graphics setting in the pack to skip the reflection pass.

## GitHub Pages

Upload the extracted files to the root of the chosen repository, keeping index.html, sw.js, manifest.webmanifest, the three app PNGs and the voices folder together at the top level. Offline installation requires HTTPS or localhost. Bump the cache version in sw.js when changing the bundled sounds or icons. Online navigation refreshes the HTML. Select the branch and root folder as the Pages publishing source. The game uses no credentials, external services or paid assets.

## Development

The single HTML entry point contains styles, procedural geometry, GLSL shaders, narrative state, movement, sound and input. Run `node test.cjs` from this folder for eight story combinations, travel, reload, shelter, death and all three Last Stop outcomes. Survival tests cover local stock, June’s delayed return, the filter, sleep, noise, interrupted searches and isolated saves. Group tests cover three infected entering or leaving all four buildings at three frame rates. Further checks cover visitor rotation, revisits after midnight, saved deals, dawn and dusk, cabinet stock, terrain buffer reuse and interaction visibility at three camera distances. Additional checks cover the skeleton, attack reach, stamina, visibility, walls and drill save isolation. The footwork tests include a 120 ms lead between steering and dodging, queued counters in both camera modes, and infected finding their way back through the diner entrance after a search. Field Kit tests cover simultaneous zoom and steering, cancelled gestures, targeted treatment, legacy health and succession. Safehouse checks cover both addresses, cancelled claims, danger before sleep, capacity, persistent storage, 80 walks through different room layouts and 24 pursuit cases. Run `node test-offline.cjs` with Node 20 or newer to check cache isolation, HTML refresh and byte requests against all 29 local MP3 files. The test harness simulates pointer input and stubs browser, speech and rendering APIs. Test in real browsers before a public release, especially mobile Safari, small-screen controls, WebGL availability, storage, sound and performance.

ROADMAP.md tracks the full 73 selections. The optional story covers two short chapters around a crossroads and a bus turnout. The infected encounter uses evasion and a shove. The cast uses 29 bundled MP3s generated with Kokoro-82M v1.0 through kokoro-onnx. June, Ellis, Dad and Nora have voiced lines. Replay and mute are available in dialogue. Device speech is a fallback if a clip cannot play. Narration and player choices remain text. No account, cloud save, multiplayer or external reporting is active.


### Optional rendered browser smoke test

Use Node 24+ on Linux. In a separate temporary directory, install dev-only pinned packages `npm install --no-audit --no-fund --ignore-scripts @sparticuz/chromium@158.0.1 playwright-core@1.66.1`. Run `ABSENT_BROWSER_DEPS=/path/to/that/directory node test-browser.cjs` from the repository. Optional `ABSENT_SCREENSHOTS` points to an existing output folder. The test starts an isolated loopback server/context, checks software WebGL, real emulated touch input, orientation, saved settings and offline Continue; it never touches a player's browser saves or requires a paid runner. Chromium emulation does not establish physical iPhone performance.

### Rebuild the optional library bundle

The committed browser bundle is generated from `vendor/game-libs-entry.mjs`. In a temporary directory install the pinned build inputs with `npm install --save-exact --ignore-scripts --no-audit --no-fund easystarjs@0.4.4 heap@0.2.6 rbush@4.0.1 quickselect@3.0.0 xstate@5.33.5 open-simplex-noise@3.0.0 howler@2.2.4 cannon-es@0.20.0 idb@8.0.4 gl-matrix@3.4.4 zod@4.6.7 seedrandom@3.0.5 fuse.js@7.5.0 fflate@0.8.4 tinyqueue@3.0.0 suncalc@2.1.4 inkjs@2.4.1 json-rules-engine@7.3.1 hash-it@6.0.1 clone@2.1.2 eventemitter2@6.4.9 jsonpath-plus@10.4.0 @tweenjs/tween.js@25.0.0 esbuild@0.28.2`, copy the entry file there, and run `node_modules/.bin/esbuild game-libs-entry.mjs --bundle --minify --format=iife --global-name=ABSENTLib --platform=browser --target=es2020 --outfile=game-libs-v8.js`. Copy the result only after checking the notices and regression tests. If changing library versions, use a new bundle filename and update the cache list.


## 0.29 · Field Tools

The first five resources of the planned seventy-source expansion are used at narrow seams. gl-matrix transforms selected imported meshes; Zod Mini validates backup candidates with the same acceptance rules as 0.28, preserving every saved field; Seedrandom generates the original nine-visitor rotation from a seed recorded on new survival starts. Existing saved rotations, collision and story remain unchanged. Fast-check and Vitest are test-only: 1,200 deterministic generated cases and focused legacy recovery tests, no new runtime test code or network requirement.

For the expanded property tests, in a separate temp directory install `npm install --save-exact --ignore-scripts --no-audit --no-fund fast-check@5.0.1 vitest@5.1.2 fake-indexeddb@6.2.9`, copy `test-foundation.test.mjs` into that folder, then run `ABSENT_REPO=/absolute/path/to/ABSENT node_modules/.bin/vitest run test-foundation.test.mjs` from the temp directory. See [EXPANSION.md](EXPANSION.md) for the seventy-resource implementation ledger.


## 0.30 · Kit and Signal

Search carried equipment by name, category or purpose from Inventory → Search equipment. Fuzzy search allows small typos and uses existing item IDs, not new copies. Backups are now losslessly compressed in IndexedDB; old text backups remain readable and upgrade when saved. The existing authoritative localStorage, mode-separated recovery UI, final-loss protection and old saves are unchanged.

The UI uses a local Barlow Condensed weight, selected Lucide equipment symbols, and two attributed Game-icons.net resource symbols. Crafting and the radio dial have short local sound effects (CC0 Kenney selection sound and original nonmusical ZzFX static). No network playback or paid content. The optimized Kenney props cut 584 to 432 source triangles and compact vertex payload by 27%; the derived GLBs pass Khronos validation. [EXPANSION.md](EXPANSION.md) tracks 14/70 resources after this release.

Developer asset build: `vendor/convert-props-optimized.mjs` uses the pinned official Kenney source radio.glb, rock.glb, pear.glb and Textures/colormap.png (see original PROP_ASSET_NOTICES and the script's SHA-256 checks). In a temporary folder install `@gltf-transform/core@4.5.1 meshoptimizer@1.3.0 gltf-validator@2.0.0-dev.3.10`, then run the script with source and output dirs. `vendor/MESH_PIPELINE_REPORT.json` records the actual results. UI asset builder accepts the Lucide 1.96.0 icons dir and the pinned Game-icons source SVGs; see UI_ASSET_NOTICES. Original ZzFX sound generation is reproducible via `vendor/build-radio-static.mjs`.


## 0.31 · Weathered World

Near the player, the original rig uses a detailed MakeHuman CC0 head and selected Quaternius CC0 clothing fitted to the existing animated bones. Original far silhouettes, costumes, movement, hitboxes and game state remain intact. EZ-Tree foliage and selected KayKit forest shrubs and grasses make exterior shapes more organic without altering saved procedural placement or collision. The original game renderer and distant geometry remain in place.

Four licensed CC0 source surfaces from ambientCG, CGBookcase, TextureCan and 3DTextures provide a compact 16KB texture atlas for asphalt, concrete, brick and wooden floors. The texture path supports an offline Basis Universal-derived higher-resolution forest-floor texture on compatible ETC1/ETC2 devices, with the previous uncompressed texture as fallback. The relay gains two actual public-domain Smithsonian telegraph scans: the Morse-Vail key and the Chester relay listed CC0 on Sketchfab and directly obtained from the creator's public source data. See the source-specific vendor notices and reproduction files. These are visual-only changes, not new interactions or physical collision.

[Expansion ledger](EXPANSION.md): 25 of 70 approved sources integrated, no paid additions. The game remains an original isometric/third-person survival game, not a photorealistic remake.


## 0.32 · Road and Rain

Two central parked cars use a correctly fitted detailed CC0 Quaternius sedan, with far procedural cars and exact original collision retained. A modular-street No Parking sign is a roadside prop. KayKit Resource Bits and RPG Tools add stock-linked cog, folded fabric and hammer appearances, plus a garage workbench wrench. Calm idle infected use a small original Quaternius pack-derived animation curve without affecting movement, combat, AI or existing UAL walk. Individually CC0 Freesound door creak and conditional quiet rain loop are bundled locally and respect the sound setting. [Expansion ledger](EXPANSION.md): 33/70. Additional free KayKit Restaurant and City Builder props include a stove, pot, dumpster and hydrant fitted to existing scenery.


## 0.33 · Night Watch

Red Pine can establish a perimeter watch post using two scrap and 30 minutes. Its 0–3 condition wears at 22:00, with an additional level of wear in heavy rain. A fed, hydrated resident assigned to the watch counters a level of wear and can spend spare locker scrap to patch it each morning. A maintained post positions fresh patrols a little farther away from the diner: no infected removed, no immunity, and existing patrols can still enter. Existing saves and the established garden/meal loop remain unaltered until the player builds the post. Inspecting a perimeter evaluates actual condition, nearby patrols, duty state and supplies, and records observations in the journal. Len can use an original three-choice Ink dialogue to take a garden, watch or rest assignment; the saved role controls daily work.

The new community noticeboard shows varied original unconfirmed messages with fictional names (offline Tracery and Faker authoring), and a SunCalc-derived moon phase provides subtle visual-only night variation, keeping the original game clock. TinyQueue schedules discrete events during travel, rest and crafting; no per-frame allocation of the queue. The brick atlas uses an actual faithful offline Materialize shader adaptation, not the original GUI. Source and GPL license remain standalone under tools/materialize; only generated CC0-derived bitmap/notice shipped.

The expanded [100-resource ledger](EXPANSION.md) now includes the 30 additional sources approved on 27 December. 41/100 integrated after this batch, including the actual isolated fake IndexedDB migration/fallback regression.


## 0.34 · Living County

Coldwater now offers an optional renewable fishing pool with reusable tackle, two catch opportunities per day and individually timed fresh fish. Red Pine can cook fresh fish using one clean bottle and 20 game minutes. Cooked fish is a full fresh shelf meal; raw and spoiled fish cannot be eaten. Original finite crates, water, other food, and breakfast accounting stay separate. A new optional lettuce crop grows through four actual visual stages using the existing garden clock. A skittish animated deer can be observed at the Orchard and flees when the player runs or makes nearby noise; it returns on another game day. The Coldwater pool includes a locally animated fish.

Selected CC0 barn, ruined-weathered exterior details, original house furniture, stock-based bread/water/first-aid models and a small Coldwater rowboat use existing scene geometry and native collision; no new boat travel. Actual Kenney particle atlas supplies subtle near rain and running dust, and two licensed impact samples play on successful shoves and furniture shifts. [Expansion ledger](EXPANSION.md): 53/100 after this release. Local source-specific licence notices and build scripts are included.

A browser playtest also uncovered an empty-patrol-list edge case during county travel; the update now guards the missing entry rather than dereferencing it.


## 0.35 · Below the Surface

17 Fir Street now has a small explorable cellar reached through the house menu: walk to the old crate and search once, then return to the ladder. Surface patrol positions and the exact return point survive entering, saving, reloading and exiting; existing surface collision and old inventories are preserved. Items left underground stay on that layer. The cellar uses selected free KayKit floor/wall pieces and actual Quaternius rubble. No free repeat loot or shortcuts through the county. The Ash Freight location gains an appropriately fitted industrial warehouse and a derelict rail crossing. Native world signs use offline MSDF-derived glyphs.

The field nutrition/weather panel tracks the fictional survivor's consumed modeled portions using verified generic public USDA source records, including calorie, protein and water estimates with untracked servings clearly identified. This does not change survival difficulty or provide real nutritional guidance. NOAA normals add seasonal visual/audio rain variation and in-game temperature; the original time/filter and gameplay weather logic remain authoritative. USGS-derived fictional relief varies streamed off-road terrain shading without reproducing real geography or changing traversable heights. Oxipng reduced three original app icons by 24.76% without altering pixels. Pixelmatch developer tooling compares actual deterministic WebGL screenshot fixtures and detects intentional visual changes; no external telemetry.

[Expansion ledger](EXPANSION.md): 63/100. Development visual tool source, world input data, precise licenses and conversion reports are included. The game remains offline and original.


## 0.36 · Clear Air

The original WebGL renderer uses substantially reduced surface and screen grit, a tiny offline-baked Ashima cloud and original GLSL film-grain texture, exponential-squared fog and Khronos tone mapping. Full graphics uses the added 16KB texture and reduced graphics bypasses its added samples. No engine swap or hidden postprocessing spend. The county map cycles between normal routes, fictional low/high terrain relief and district proximity layers, actually authored using D3 Contour, Turf.js and Polygon Clipping. They are not real flood maps or guaranteed safe territory. Existing route buttons and world positions are unchanged. Toasts fade gently with Tween.js without altering any simulation clock. Grounded clinic vent/dead light and mossy logs/rocks/stumps add detail without changing blocker footprints.

[Expansion ledger](EXPANSION.md): 74/100. Source shader build and map data pipeline are separate dev folders, no runtime network.


## 0.37 · Steady Hands

The original WebGL engine now uses a tiny upstream TWGL buffer helper for static mesh uploads. Optional mobile GLSL FXAA is off by default, available in full graphics below a strict pixel limit, and falls back to native antialiasing when reduced graphics or hardware limitations apply. Actual HSLuv-derived seasonal palettes subtly change sky and fog. The game does not use a second 3D engine. A larger wildlife asset is loaded locally on demand near relevant sites rather than blocking the title screen; the service worker still caches it for offline play.

Equipment can be reordered with touch drag handles and accessible arrows in Inventory → Organise pack. Display order persists independently of actual item IDs, ownership, weight and equipment slots. The sorter is loaded only on demand from a local cached file. Landmark/joystick labels and browser zoom permission address a verified mobile accessibility audit; automated checks are not a complete accessibility guarantee.

Development-only folder tools/access-tuning includes a locally tested Tweakpane balance simulator and actual axe-core audit. tools/perf contains actual Stats.js, Spector.js, local Web Vitals and Lighthouse harnesses/reports. The measured software-WebGL baseline showed a heavy static mesh and cold-load cost, not physical iPhone performance. No telemetry or external analytics. [Expansion ledger](EXPANSION.md): 84/100 after this release.

## 0.38 · The Annex

The original Fir Street cellar now connects to a separate 75-tile service annex. A Tiled-authored layout, WFC floor states, Poisson disk cache placement, Delaunay district labels, ROT visibility and Recast routes are actual generated inputs. Bezier and Earcut geometry create original maintenance markings and damaged floor details. Explore to reveal the map, optionally request a guide through known space, and search four finite caches. No repeated loot or surface fast travel; the exact original cellar and surface patrol state survive saving and returning.

The Red Pine community offers a known contact graph derived from completed relationships, and an optional self-directed work plan for Len that uses the existing stock, breakfast and watch rules. Deer use native collision with real behavior-tree decisions and steering, and visually flee once per in-game day. A local Comlink worker prepares animation frames with native fallback, and bitECS supplies a stable rain particle pool. No online service or telemetry is required.

The development tools include a deterministic seven-day Simple Statistics balance report and a tested two-client Colyseus localhost prototype. This is a future multiplayer foundation, not live online multiplayer. [Expansion ledger](EXPANSION.md): 100 approved resources in the release, with licences and actual uses documented.

## 0.39 · Meadow Light

The existing central landscape's 4,200 small ornamental meadow details now share one static WebGL vertex buffer with spatially bounded ranges. A conservative eight-corner clip test follows the actual vertex shader, including mirrored surfaces and both camera modes. Adjacent visible ranges are merged to limit draw submission overhead. Static building meshes, backgrounds, original collision, material attributes, and the simulation are unchanged. A same-camera, same-uniform WebGL test compares exact static framebuffer pixels and reduced submitted vertices in portrait/landscape and both cameras. In the software fixture, land geometry submitted across upright and reflected passes fell about 20–38%; that is not a physical iPhone FPS benchmark. The [second 100-resource expansion](EXPANSION_2.md) has been authorised. Its first development safeguards use actual image-size, Ajv and Semver in a release audit: bounded image dimensions, asset SHA format, script byte budgets, matching version and service-worker tags, and invalid-manifest rejection. Pin and reproduce with the local-only package in tools/release-audit/.

## 0.40 · Red Pine Workshop

Recover two finite sealed fuel cans at the garage and old roadside tool chest, and one separately searchable service cover. A portable generator at Red Pine costs actual scrap and a fuse to fit. One fuel can gives 120 game minutes of optional workshop power; starting makes noise. Use the powered vice to restore a worn tool with one scrap and time, or listen to one unverified radio signal per day. Existing manual repairs, porch light and rain filter remain independent. Stop or wait out a run; fuel is not refunded. The precise expiry, finite salvage and fuel ownership survive save/reload. The original narrative is untouched.

Six actual Poly Haven CC0 models are fitted into the existing scene and stock loop; model data is simplified, texture-sampled and locally lazy-loaded/cached. YAML authoring supplies the actual validated workshop rules without a runtime parser. [Second expansion ledger](EXPANSION_2.md): 10/100 after this release. All source provenance, credits and reproducible conversion notes are in tools/mechanics and vendor/MECHANICS_NOTICES.txt.

## 0.41 · Weathered County

Twenty individually sourced CC0 diffuse textures are applied on distinct original surfaces: worn roads and pavement, regional forest/leaf/muddy ground, orchard and garden soil, burned industrial ground, house plaster and barricades, weathered warehouse and relay metal, cellar walls and annex grate, roof tile, clinic floor, rug and folded workcloth. Existing first-expansion material slots remain authoritative where previously used. Real Potpack tiles fill a compact 192×240 region of a 256×256, approximately 32 KB PNG. The game loads the atlas locally with neutral fallback and no additional sample for untagged actors or old surfaces; reduced graphics uses a lower contrast. No mesh, blocker, save, or simulation changes. The actual WebGL test verifies all 20 material tags on world geometry, distinct source-derived pixels, shader effect and offline load. [Second expansion ledger](EXPANSION_2.md): 31/100 after this release.

## 0.42 · Rain Garden

Find a finite pair of garden gloves and a reusable watering can at the Orchard. Fit a catch bucket for one irrigation-only portion each scheduled rain, capped at two. Transfer those portions into the can and water the tray, or fit a hose connected to the existing shared water station; the hose consumes one spare locker bottle and retains the last. Existing hand watering and rain growth are unchanged. Carry a fresh crop portion in the original pack with its original expiry, limited to twelve hours; gloves reduce harvest time from ten to five game minutes and lose a wear unit. The original eat/seal options remain. Gear, crop expiry, catch, can contents and ownership persist with compatible saves.

Four actual low-poly derived Poly Haven CC0 garden models represent the new gear. Five individually sourced original HDRIs provide robust offline colour samples for dawn, storm, night, powered workshop and growing-tray daylight. Existing season palette, original weather and exposure remain; subtle source tints are optional visual blends, not a new simulation. No remote imagery or third-party runtime. [Second expansion ledger](EXPANSION_2.md): 40/100 after this release.

## 0.43 · Storage Roots

Find a reusable plastic storage crate at the garage and a cardboard carton at the post. Place either at your feet, or around an existing ordinary pile within its capacity, as persistent 12- and 6-load storage. They use the original single stock/item ledger; capacity applies to both commodities and equipment. Empty containers stay put until packed back up, returning the original container item, and all storage survives reload. Native proximity and line-of-sight rules remain authoritative. A compact transient KDBush point index now narrows nearby bundle searches and render candidates, preserving actual strict distances, layer and order. Two real CC0 storage models load locally on demand. [Second expansion ledger](EXPANSION_2.md): 43/100 after this release.

## 0.44 · Home Fires

Optional Red Pine upkeep: fit a covered refuse station, gather waste from actual shared breakfasts and clear it for a small same-day perimeter benefit. Gloves save time and wear with use. The original watch rules stay unchanged without the optional project. A powered kitchen station uses the existing timed, finite generator fuel to prepare one fictional water portion from an untreated bottle or cook two hot pot meals using a tin, fresh carried crop and a bottle of water. The original rain filter and manual cooking remain available. Find one finite pair of wet-weather boots at Coldwater; intact worn boots slightly reduce outdoor fatigue in heavy rain. Original boots, injury and survival systems remain compatible. Fir Street's fitted bed frame and bedside clock make the existing safehouse rest and alarm interface visible.

Eight actual Poly Haven CC0 native models are tied to these systems. Local developer Tinybench and Flatbush checks compare original county block geometry, strict collision boundaries, and existing KDBush pile lookups; the actual existing runtime collision code stays unchanged, and local CPU timings are not phone benchmarks. [Second expansion ledger](EXPANSION_2.md): 53/100 after this release.

## 0.45 · Roadwork & Defence

Ten more actual original CC0 mechanical models: finite pliers, hacksaw and work hammer with stock-accounted repair shortcuts, a finite pump and loose-rim salvage at the stranded vehicle, an Ash Freight cart, source-transparent chainlink fence, garage roller shutter, Annex pipe and workshop safety canister. Vehicle maintenance is a saved foundation, not driveable transport. The optional shutter blocks native movement and line of sight when lowered, is operable from either side, and cannot shut on an occupied threshold. Reinforced fence condition absorbs ordinary perimeter wear before the original watch post; repair it with actual scrap and time. Fit a finite canister to the optional generator station to unlock a service that makes the next startup quieter. Earlier tools, manual repairs, travel and shelter remain intact.

The original Recast Annex routes remain authoritative. PathFinding independently verifies all 300 grid routes; Simplify.js reduces 1,625 waypoints to 1,062 with 86,522 native clearance samples and original fallback, and the resulting table actually powers the explored-only guide. SAT independently checks native shutter collision against 567 sampled positions. The packs and source-derived wire opacity are cached locally. [Second expansion ledger](EXPANSION_2.md): 66/100 after this release; all 55 individually sourced external art/lighting assets now have working placements or tints. Remaining 34 are software/tooling resources.

## 0.46 · Field Notebook

The existing original field notes, route hints, and discovered history are intact. An optional local notebook adds up to forty personal notes, editable/deletable with confirmation, original guide cards and Lunr search over only local journal history, guide and notes. Markdown-it formats authored text and DOMPurify sanitizes it; no remote search, telemetry, or extra save store. Focus-trap makes the editor keyboard navigable, Floating UI anchors a quick-match popup safely inside portrait/landscape screens. The original game controls and raw combat marker policy are unchanged.

Settings now offers an optional readable Atkinson Hyperlegible font and higher-clarity panels, without replacing the original Barlow visual identity by default. Color.js checks actual menu contrast and Fontkit checks both shipped fonts' required glyph coverage. These are targeted quality checks rather than a complete accessibility audit. The notebook bundle loads locally only when first opened and works offline. [Second expansion ledger](EXPANSION_2.md): 74/100 after this release.

## 0.47 · Local Core

Blackwater's native engine now lives in a canonical source file and an independently cached, deferred runtime script rather than a large inline HTML block. Existing vendor scripts retain order. The initial document is about 20 KB; native engine data/code remain local and are not deleted. Acorn validates the original JavaScript, MagicString emits the cached core/source map, trace-mapping verifies actual lifecycle anchors, and es-module-lexer checks offline script imports. This improves the loading architecture without a physical device speed claim.

New optional Red Pine community objectives record actual accomplishments such as building storage, fitting a workshop, exploring the annex, and establishing a resident. These are derived strictly from the original saved simulation, never mandatory story chapters, combat markers or free supplies. Fourteen original authored CSV cards are validated with TypeBox; the actual evaluator is compiled from strict TypeScript, and its small focused tests reached full c8 coverage (not the whole game). Scoped ESLint, HTML-validate and Stylelint verify new developer scripts, the actual loading/objective panel markup and styles, including rejected negative fixtures. [Second expansion ledger](EXPANSION_2.md): 85/100 after this release.

## 0.48 · Map Room

The county map has optional local pinch/drag and reset, with normal route buttons and the existing movement controls unchanged. Known-contact diagrams are derived from the existing community relationships, not generated NPCs. Annex labels use the actual walkable region cells and appear only after their placement cell is explored.

Red Pine's Resource history shows up to 14 actual 08:00 locker snapshots after scheduled community work, with no invented past values or free supplies. The Map Room has an independent optional Spanish interface pilot (not a translation of the story or the entire game). The original English default remains. Developer-only uPlot uses the existing seven-day fixture data on a local server, and is not cached or loaded by the game.

## 0.49 · Field Resilience

Portable local recovery files detect accidental corruption using CRC-32 and SHA-256 (including a local fallback) and restore only a missing or unreadable checkpoint. Existing intact saves and recorded final losses are protected. Files stay on the player's device; no cloud account or new multiplayer service. Checksums do not prove authenticity.

The maintenance annex adds a six-second original seamless filtered-noise draft, audible only in the annex during play and paused by menus/mute. The game now explicitly initializes the reflection and sightline shader inputs before rendering, fixing the two missing-uniform diagnostics found by real WebGL Lint playtesting.

Developer-only tools review all 20 actual atlas tiles, verify alternative compression for the original Annex route geometry (not a runtime replacement), compare native save migrations with exact patch replay, check file hashes with a forced offline SHA-256 fallback, chart original sound characteristics and serialize an actual two-client loopback snapshot. The main game still uses its original geometry, single-player rules and existing storage.

## 0.50 · Quiet Interface

Optional Compact survival HUD uses less space on a phone as it removes the redundant name and normal walking caption while keeping health, clock, stamina, critical survival warnings and all original touch controls. Wounds, hunger, thirst, depletion, heavy pack, fever and severe exhaustion stay visible. Original Standard HUD remains default, and the preference persists offline. Touch targets retain their original sizes; stamina now exposes an accessible meter and unchanged warning text is not repeatedly replaced.

## 0.51 · Learn by Doing

Survivors learn Handwork, Fishing and Cookery by completing actual workbench crafting and ordinary patches, fish catches and fish preparation. Failed actions, menus, equipment preparation and old completed tasks earn nothing. After five completed tasks, time cost is ten percent lower (rounded down); after twelve, twenty percent lower. Resource cost, finite yield, access, threat checks and spoilage remain unchanged. View skill records in Pack → Field skills. Skills carry across save/reload; older saves start untrained. Story checkpoints remain independent.

## 0.52 · Places Remember

Thirty-five original CC0 Poly Haven scene models are introduced in three local, lazy-loaded low-poly bundles. Clinic supplies visibly match existing remaining kit counts; the diner, workshop, Fir Street rooms and nearby streets gain distinctive furniture, practical tools, lights and details. The sofa at 17 Fir occupies the original sleeping footprint. Existing search, movement, injury and resource rules are unchanged. A small ambient rat appears near the waste strip with a local flee response, not extra food. The models are decorative when they are not tied to existing stock or installed fixtures; they do not claim additional interactive supplies or free power.

The asset pipeline now uses glTF Transform's separate functions package to explicitly preprocess the original files, then simplifies geometry and samples colors for ABSENT's native renderer. All 35 model sources and original author credits are recorded with hashes and license notices.

## 0.53 · Second Chances

A single discarded freight bundle can be inspected safely at the freight yard. It consumes fifteen minutes whether empty or useful and yields at most one scrap or part. The original campaign seed deterministically fixes its outcome; it cannot repeat on reload or through stale actions. Existing crates and survivor resources do not refill. The built garden tray now has a real hollow JSCAD-derived geometric shape in its original footprint, and fixed scene-model vertex transforms are bounded and reused instead of recalculating each frame.

Developer checks compare actual threat observations to a Behavior3 tree, check 4,448 original and moved Fir furniture interior positions with Rapier, compare 731 native calendar days with date-fns, apply ML K-means to the existing seven real fixture days (exploratory only), verify original audio playback with Web Audio Engine, and reproduce the exact three asset bundles with p-limit bounded conversion. No alternative engine or telemetry.

## 0.54 · Field Ready

The optional Quick item directory in Pack → Inventory filters actual carried equipment and displays a bounded scrolling window for much larger inventories. Tap an item to open its original equip/use/repair/drop menu; no ledger changes occur simply by browsing. A restrained opening fade honors reduced-motion preferences. Device checks use bundled local mobile GPU data and actual WASM feature checks, without network calls, tracking, measured-FPS claims or automatic graphics changes.

The native mobile stick is retained after actual touch comparison against NippleJS. A developer-only Standardized Audio Context test verifies that the original Annex WAV is correctly decoded and gain-processed in a real browser. Full 250-resource ledger tracks 200 initial additions plus 50 further approved additions; no spend, no re-counting of prior source uses.

## 0.55 · Maintenance Shift

Assign Len to a maintenance shift at Red Pine after he arrives. At his normal 08:00 breakfast, a fully fed and hydrated resident can do exactly one upkeep job: clean a nearly clogged installed rain filter, repair one level of installed reinforced fence using one spare locker scrap (never the last one), or clear an installed refuse station once sufficiently full. If there is no eligible job, he checks the site and rests. An incomplete breakfast still prevents work and retains the original departure rules. Maintenance does not also provide a guard job, garden action or extra water, and can be ended or replaced by another manual role. Existing saves and self-directed work behavior remain unchanged unless the role is explicitly selected.

## 0.56 · Settlement Textures

Twenty-five additional original Poly Haven CC0 low-polygon food, workshop, town and maintenance props appear in existing native scene paths. Real pantry stock can show a long-life ration and the clinic's remaining water can show a thermos. At the Orchard, one abandoned mixed-fruit hamper contains one apple and one banana. It is a single finite find with actual carried-item ownership, eight-hour spoilage and native hunger/thirst effects; two small fresh fruits can be shared as a resident breakfast. The original daily pear harvest and prior crates remain unchanged. The ginger root, tools, fixtures, and other static props do not confer free stock or new interactive equipment.

Ten extra MD5-verified source-derived surface materials are sampled locally with a separate compact 256×256 atlas: more varied weathered wooden floors, plywood barricades, workshop concrete, clinic tiles, rusted shutters and worn walls. Existing material atlas, collision, camera, touch controls, optional story and old saves remain intact.

## 0.57 · Shift Notes

The community panel previews Len's next currently eligible maintenance choice, conditional on a full breakfast. After an actual completed upkeep job he now follows the existing safe-doorway route to the rain filter, fence or refuse staging area during the morning shift and visibly works; no additional work or resources are created. Original resident ledger, guard/garden assignments and safe fallback locations stay in charge. The resource-history screen optionally exports its exact recorded morning stock rows as CSV to the player's own device, online or offline.

Seven independent developer tools now verify actual native maintenance states rather than changing the game engine: immutable/reversible patch checks, constrained one-job allocation, four real morning scheduler events, known-contact graph analysis, and minute-by-minute visible shift interval checks. No invented factions or resource production.

## 0.58 · People and Promises

Red Pine now keeps the last 28 actual Len morning shifts in an optional Resident shift notes view. Each entry has a stable in-game identifier and records the real assignment, breakfast outcome, completed upkeep or rest, and any scrap or extra water consumed. A missed breakfast or departure is recorded as a shortage, not work. The history starts empty on older saves and never invents prior events. The existing maintenance priority is expressed with local authored rules and exhaustive labels, with the native fallback preserved.

The fresh shelf now distinguishes a complete community meal from a spare half fruit portion. Breakfast still requires two small fruits; a half never creates a free meal. Actual original save round-trip and generated validation fixtures check the stable record schema without inserting synthetic events into gameplay. All 50 fourth-expansion source uses are recorded in EXPANSION_4.md, bringing total approved additions to 300 once verified on deployment.

## 0.59 · Rest Rota

Residents can opt into a simple work/rest rotation at Red Pine. When explicitly enabled for Len, two consecutive genuinely completed work shifts are followed by a planned rest morning. His normal breakfast is still required. No perimeter repair, filter work, garden job or watch is produced on that rest day; the original departures after repeated shortages are unchanged. An incomplete breakfast, idle day or scheduled rest resets the streak, and the player can disable the rota at any time. The community panel previews the next scheduled rest and the resident's actual shift history records it. Existing saves and original daily assignments use their previous behavior unless this policy is enabled.

## 0.60 · Watch Forecast

The Red Pine watch post can show the next scheduled 22:00 perimeter check. The forecast uses the same native night-pressure calculation as the actual event: base pressure, simulated rain, the watch actually completed that day, the refuse station actually cleared, and the installed fence's remaining absorption. It shows the projected perimeter and fence condition before and after. It is strictly read-only, advances no time, spends no supplies and does not assume unfinished future resident tasks. Existing defense damage and reporting rules remain unchanged; 108 original-formula parity fixtures plus actual mobile event and offline reload verify the same result.

## 0.61 · Reserve Policy

The community can explicitly set one-to-five-bottle water and one-to-five-piece scrap minimums for automatic optional upkeep. The chosen reserves apply after actual resident breakfast consumption: Len's maintenance/fence work, autonomous or manual-assigned gardening/watch repairs, and June's automatic crop sealing use only surplus. The old default remains one spare item, and explicit player actions, resident breakfasts and June's supply trips retain their existing independent rules. The policy is optional, persists offline, and changes no resources simply by being viewed or edited. The original JSON Logic maintenance adapter receives the same actual configurable scrap threshold as the native fallback.

## 0.62 · Second Bed

Red Pine can fit a spare cot for two pack scrap and invite Dee after completing her original trade at Red Hollow during one of her existing rotating visits. She takes 120 simulated minutes to arrive; nobody duplicates in the visitor rotation. She consumes a genuine meal and water at 08:00 after June's optional table and Len's breakfast, before Len's optional job and her own maintenance task. Her one daily job follows the same maintenance priority and shared reserve policy. She can rest instead, depart voluntarily, or leave after four incomplete meals, with a warning after three and a return cooldown. Existing trade, cache, story and Len behavior remain intact. The fitted cot, native contact graph, exact shift notes, alarms, and resident status show this same ledger, including actual travel and shortages. Existing saves default to no Dee/no cot.

## 0.63 · Shared Table

The community and shared table offer a conditional, read-only next-breakfast forecast. It counts eligible arrivals, pantry tins, exact edible fresh portions at the 08:00 boundary, and current locker water. Each resident receives a projected meal and bottle result, including departure warnings where relevant. Reports do not assume any future rain, supply trip, preservation or donated food. When Len and Dee have both accepted invitations, the player can explicitly choose Len first (unchanged default), Dee first, or alternate each day (Len odd, Dee even). June's existing optional breakfast stays first; both resident breakfasts precede optional work. The chosen policy survives reload without changing any stock simply by viewing or choosing it.

## 0.64 · Rain Catchment

Fit a second rain collector at the Red Pine water station with three carried scrap, one fuse and 45 simulated minutes of construction. Rain during those minutes uses the original two-bottle collector. Once finished, subsequent rain can fill up to three bottles, still limited by the original twelve-use filter and its existing wear. No free water, filter reset or extra storage appears on installation. Len's and Dee's maintenance prioritises cleaning a nearly spent filter at the new three-bottle threshold; default unexpanded saves retain the original two-bottle threshold. A visible second collector and the water-station capacity snapshot reflect the actual saved upgrade.

## 0.65 · Garden Table

Harvest ripe greens directly to Red Pine's fresh shelf, or share greens carried in the pack. Each portion is removed from the actual crop or pack, respects the original crop deadline and twelve-hour carried-food cap, and costs the existing harvesting time and glove wear. Two small fresh portions (greens or fruit, including a mixed pair) make one resident meal without consuming scrap; a single portion is never counted as a full meal. The breakfast forecast uses the same exact portion and expiry rules as real consumption. Remaining greens can be eaten, reclaimed, or preserved under the existing rules. The shelf shows a limited visible representation of the real stored greens.

## 0.66 · Morning Harvest

An optional garden breakfast agreement lets residents use two already-ripe portions directly from Red Pine's growing tray if the fresh shelf cannot supply a full meal, before opening a tin. It consumes actual crop portions and an actual bottle, respects the crop's original spoilage cut and does not require scrap. When enabled, June's optional preservation takes place after resident breakfasts and their morning work instead of first. The forecast separates actual shelf and ripe-tray meals without assuming future ripening. The old manual garden and original preservation ordering remain the default for existing saves.

## 0.67 · Irrigation Duty

Len's manual garden or optional self-directed watering job now takes one actual captured irrigation portion from the installed garden rain bucket before spending a clean shared bottle. This shares the identical saved finite catch with the watering-can interface; no water is duplicated and the clean-water reserve remains intact. If the bucket is empty or not installed, the original surplus-clean-bottle rule applies. A full actual breakfast is still needed, and a watered tray cannot be watered again in the same stage. The shift log records the rain-catch source and clean-water usage stays exact.

## 0.68 · Wet Clothes

Survivor clothing now accumulates persistent wetness from the existing simulated rain and gradually dries indoors or during dry outdoor weather. Intact oilskin reduces wetting. Wetness uses fixed quarter-hour weather samples so skipped county travel, long shelter rests and frame-by-frame walking use the same integration. County travel is exposed even when starting indoors. The pack displays wetness, route previews estimate it, and soaked clothing continues the existing bounded stamina-recovery penalty until it dries. Existing saves start dry; no new death or permanent penalties were added, and succession starts the next survivor dry.

## 0.69 · Cold Front

Cold exposure now uses the existing fictional county air-temperature model instead of assuming every night is cold. Wet clothing reduces comfort, and a wool cap and intact oilskin improve it. Shelter protects against outdoor exposure. Cold and soaked conditions continue only the original mild stamina-recovery penalty; there is no added disease, lethal threshold, or real-world medical model. Route previews and the weather page show the modeled air temperature and cold exposure so players can choose their gear and timing.

## 0.70 · Field Interface

A new thumb-first main menu, survivor pack and inventory layout use clearly grouped actions, a visible last-survivor and day card, compact condition/resource cards, an all-items default inventory view including real carried resource stacks and their use/drop actions, category tabs, larger icon-backed item rows and lower-priority options separated from vital actions. All existing delegates, encounter and item operations are retained. Portrait and landscape use distinct responsive layouts. The cold-exposure preview also uses the existing fictional temperature and persistent wetness model, with clothing protection and the same bounded recovery penalty. Fifth visual expansion resources are tracked separately in EXPANSION_5.md and only counted when genuinely integrated and tested.

## 0.71 · Weathered County

Twenty additional CC0 photo-derived world materials use a bounded 512px color atlas, actual native building walls, floor surfaces, weathered asphalt, rural ground, timber, masonry and industrial elements. The original vertex format, collision footprints and existing material uses are retained. A new original cinematic title illustration is used only on the actual menu; this is not a gameplay screenshot or a counted external resource. The native WebGL renderer uses one additional texture sampler and source-derived repeating texels with wrap gutters. Individual sources and their tests are recorded in the fifth expansion ledger.

## 0.72 · Lived-in Spaces

Eighteen new CC0 source model assets replace or detail the original furniture and building shapes: realistic diner and clinic seating, actual cabinets and shelving, Fir Street chairs, exterior shutters and fixtures. They fit the native solid footprints without altering collision or adding pickups. Interior meshes are simplified from their original diffuse-mapped geometry and built into static scene buffers; street details load locally only when near the settlement and render with visibility/range limits. The nearest town trees use a greater proportion of the previously credited detailed or far source meshes, while preserving the original RNG and collision.

## 0.73 · Forest and Field Gear

The final seven fifth-expansion models become visible resource illustrations and actual existing storage, kitchen, pantry and workshop/relay geometry. Four original 128px inventory thumbnails are rendered from the corresponding credited source geometry, not third-party preview renders. Realistic, original transparent pine sprite variants use two crossed world-space cutout planes with a tangible trunk, replace many old triangular conifer silhouettes, and preserve the native collision footprint and deterministic terrain generation. The existing 20 source textures occupy the identical left pixels of a combined 1024×512 atlas; foliage uses the right half of the same sampler, keeping the WebGL sampler count unchanged. Existing actors, inventory, save and combat logic remain intact.

## 0.74 · Inventory Atlas

Twenty additional item thumbnails are rendered from the game's existing credited models, including tools, gardening gear, first aid, raw water, clothing, food, cooking and storage. They appear on actual owned resource and equipment cards and their details; counts, actions, expiry and condition remain authoritative. The source mapping is in the developer proof directory. This improves inventory recognition without adding or counting new external resources.

## 0.75 · Clear HUD

The survival HUD, action buttons and movement pad now match the new interface styling with quieter translucent surfaces, consistent shapes, preserved large mobile touch targets and visible condition warnings. Empty survival objective lines are suppressed; actual soaked-clothing and exhaustion warnings appear only when relevant. Action indices, raw combat, movement, accessibility and existing compact/standard HUD setting remain unchanged.

## 0.76 · Natural Ground

The original deterministic meadow and rural ground-cover placements now render as tapered irregular grass blades instead of tiny cuboids or spikes. Existing CC0 imported grass and bush variants remain; static terrain seeds, collisions and route boundaries are unchanged. The lighter meshes preserve the existing contiguous meadow visibility culling and reduce block-shaped foreground clutter without adding another source asset or runtime request. Exact native comparison: meadow vertices 152,832 → 48,396 (68.3% reduction), whole base land 318,927 → 214,491; identical final RNG seed. These are geometry reductions, not measured physical iPhone FPS.

## 0.77 · Inventory Focus

Search now filters carried equipment and actual resource stacks immediately as the player types, updating only the result list and preserving the input, keyboard focus and existing action indices. Enter and the existing Search button still work. Inventory reopens the last category during the survivor session, and returning from an item detail preserves that category's scroll position. A different loaded game resets this transient UI state, leaving saved possessions untouched.

## 0.78 · Locker Quantities

Red Pine's shared locker retains the original one-unit transfer buttons and offers a separate stack-transfer screen. Select a resource, direction and quantity (including all available); the confirmation button moves exactly that count from the real source to the real destination. The projected carried load warns of overload before taking supplies. Selection does not change stock, unsafe or stale transfers are rejected, and save/reload keeps the actual ownership ledger.

## 0.79 · Quick Loot

Searched town cupboards and Fir Street furniture now offer a clearly separated "Take all supplies" action with a projected pack load and explicit count confirmation. It moves only actual finite ordinary supply counters from that exact container. Individual selections, special equipment, search timing, safety, player ownership and moved-furniture visual revision remain unchanged. Unsafe, stale or moved-away confirmations leave stock untouched.

## 0.80 · Red Pine Hub

This release includes the tested 0.78 and 0.79 changes in the same atomic update.

The diner becomes a practical community management hub with actual resident, meal, water and perimeter status cards. Existing actions are organized into home/supply, daily routines, building and maintenance, and community records. All prior actions, indices, condition checks, ownership and clock behavior are preserved. The compact mobile layout makes routine base management easier to find without changing the simulation.

## 0.81 · County Sandbox

Start a separate open-world county sandbox from Red Pine, Fir Street, Orchard road or a random county stop without replacing the existing survival or story checkpoint. The new sandbox maintains remembered infected patrol outcomes in bounded 128m sectors: defeated infected stay defeated across ordinary travel, walking and rest; surviving positions and injuries persist when the player returns; after a two-day interval at most one vacant patrol slot per interval can be replenished. The ledger remembers up to 64 sectors and is bounded for mobile saves. Threats remain unmarked, with no omniscient enemy map. Legacy survival and story retain their original rules and saves. Local recovery and portable files recognize the new checkpoint separately and cannot overwrite another mode or restore a final loss.

## 0.82 · Lasting Survival Strain

This sandbox launch includes the tested 0.81 county mode in the same atomic update.

The separate county sandbox now tracks lingering fictional physical strain from prolonged severe hunger and thirst. Exact simulated time above each threshold accumulates bounded fluid or food strain; time well below the corresponding threshold gradually recovers it, twice as fast while resting. Drinking and eating still reduce the original need bars immediately, but a badly depleted survivor may need more time to recover full stamina and mobility. Existing injury and dressing mechanics are not reused or distorted by this system. Travel/rest preview and pack condition reflect actual strain; old survival/story rules and checkpoints remain unchanged.

## 0.83 · Survivor Backgrounds

County sandbox characters now select an independent starting background: untrained, tradesperson, store worker, gardener, cook or angler. A background provides five units of familiarity in one skill, not free stock or fictitious completed tasks. Distinct completed container searches earn scavenging practice, improving search time; repeat visits and cancelled searches do not award practice (bounded 128-container record). Actual collected produce develops gardening practice and improves harvest time while preserving finite output, expiry and glove wear. Handwork, fishing and cookery retain existing outcomes, and the original survival/story remain unchanged. A successor begins with their own untrained practice, not the previous character's abilities.

## 0.84 · Field Dashboard

The Diner and Survivor pack now have real mutually exclusive section navigation rather than stacking all actions in one long panel. Supplies, People, Upgrades and Rest offer the same authoritative Red Pine actions; a stable Step away/Open pack dock remains visible. The pack opens directly to pictured carried resources and real equipment, with separate Equipment, Condition and More sections, plus traditional searchable inventory and contextual item actions. Empty equipment slots show their actual state. Both dashboards keep a bounded independently scrollable content body, readable fixed section tabs, keyboard navigation and a reachable Resume/Step away action in phone portrait and landscape. No saved state or resource rules changed. The new 500-improvement ledger records the distinct implementation and tests in EXPANSION_6.md.

## 0.85 · Field Kit

The Items tab now has a real in-place search and category filter, with matching thumbnails and stable input focus rather than another separate screen for ordinary searches. The detailed inventory remains available for advanced sorting, directory and equipment navigation. Empty Equipment slots open a compatible carried-item picker: broken, incompatible, stored or stale selections cannot equip or duplicate anything. The Condition tab now contains actual health, injury, load, physical state and household details instead of a redundant disclosure taking up the inventory screen. Compact filters stay within the scroll body, and Resume remains accessible at small phone sizes and landscape. Previously available inventory, care, skill, journal and settings actions are preserved.

## 0.86 · Community Workspace

The same responsive workspace architecture now applies inside the Shared locker, Workbench and People at Red Pine. Locker and carried stock are directly comparable; Take, Store and Fresh food are distinct views, with bulk and exit controls always reachable. Workbench Craft and Repair tabs retain all costs, timing, access checks and ownership. The community screen surfaces the actual resident roster, assignments and breakfast status separately from duties and records; the detailed household rules remain available in a disclosure instead of filling the entire screen. The underlying daily simulation, shifts, resource conservation and save format are unchanged.

## 0.87 · Safe Updates

The HTML shell, emitted game core and service worker now share an explicit build identifier checked by the release audit. An incomplete or mixed release cannot activate: installation checks both downloaded files, and an active worker serves its own compatible cached HTML if the network has already begun exposing a different build. New service-worker control announces an available update instead of interrupting gameplay. Refresh from the title or Pack → More → Save & update game. An in-progress checkpoint is written and checked before reloading; a blocked write refuses the refresh rather than losing state. The first installation does not display a false update notification.

Future releases must advance `ABSENT_BUILD_ID` in the canonical game core, the `absent-build` meta tag in index.html, and the service-worker cache version together, rebuild the emitted bundle and regenerate verification reports.

## 0.88 · County Rooms

The separate county sandbox now has eight actual enterable damaged buildings: Orchard packing shed, Signal Hill service hut, South Mill workshop, Mercy Field aid station, Ash Freight dispatch office, Nine Pines forester hut, Red Hollow caretaker room and Coldwater boathouse. Each features its own textured cutaway interior, physical walls, a traversable doorway, collision-matched furniture, and two distinct searchable fixtures. Search takes real time and uses the existing stealth, noise and learned scavenging systems. The sixteen finite stock records are saved independently; empty shelves remain empty after travelling away or reloading. Single and bulk transfers use the existing resource ledger and reject stale or remote interactions. Original Survival and Story keep their previous geometry and checkpoints.

## 0.89 · County Furnishings

The sixteen county fixtures now use fitted benches, cabinets and shelving from the already credited CC0 interior collection instead of simple box furniture. Their collision and search positions are unchanged. Tinned meals, water, dressing packs, fuses and scrap are visibly present in the exact remaining stock and disappear as they are transferred to the player's pack. The affected district cell is rebuilt only after a successful single or batch transfer; unrelated cells remain cached. Travelling away, loading a checkpoint or starting a fresh sandbox keeps the rendered supplies consistent with the actual inventory. No additional asset-source credits or purchases are claimed.

## 0.90 · County Doors

Every county-room entrance now has a real operable door, initially open for safe migration from earlier sandbox checkpoints. A door can be opened, shut or damaged; the opening and leaf have collision and occupants must clear the appropriate area before moving it. Doors have three impacts of durability. Infected with a previous observation and a target across the opening can batter and splinter them: they buy time, not invulnerability. Noise carries on opening, closing and repairs. Repair from inside with one scrap and 15 minutes, or restore a splintered frame with two scrap and 30 minutes; work requires a quiet, unobstructed area and is checked again before spending. Door positions and damage save separately per room. The original Survival/Fir Street door systems are unaffected.

## 0.91 · County Shelter

Five county structures retain intact roofs; the South Mill workshop, Ash Freight dispatch office and Red Hollow caretaker room remain exposed ruins. A complete roof is shown from outside and cut away on approach, without changing physical wall collision or rebuilding unrelated districts. The existing clothing-wetness, drying and rain presentation systems now distinguish sheltered interior from exposed outdoors. Inside an intact, quiet room with an intact shut door, choose a temporary 15-, 30- or 60-minute rest. The same hunger, thirst, fatigue, weather, clock and patrol logic advances; stamina recovers gradually, and the safety and needs checks repeat on confirmation. An exposed ruin, open or broken door, or nearby danger prevents resting. These are temporary refuges, not invulnerable permanent bases.

## 0.92 · County Atlas

County sandbox maps now separate Districts from Buildings using responsive tabs and fixed navigation. Buildings are listed on the atlas, but roof, door and searched-stock records are displayed only after a physical visit or existing searched fixture. Unsearched contents and infected are never revealed. Choose a building to mark its actual entrance, or travel normally to the district and mark it on arrival. Nearby entrances receive a bounded, collision-checked walking path using local coordinates instead of the former world-origin route limit. The waypoint remains optional, survives save/reload, never moves the player automatically, and can be cleared from the map or Field notes. Original Survival and Story retain their existing county map.

## 0.93 · County Caches

Every searched county fixture can now become a regional supply cache. Separate Take and Store tabs use the same persistent contents and original ordinary-resource ledger. The first fixture holds eight load units, the second six; scrap weighs two per unit. Storage presents the actually available quantities and projected fixture load before transferring. Full, stale or remote transfers are rejected, and bulk retrieval consumes the exact existing contents. Stored supplies appear as individual visible items and remain at that specific fixture after departure and reload. No generated replenishment or duplicated resources.

## 0.94 · Field Workstations

Six one-time cloth/tool finds now occupy actual county fixture equipment records, separately from ordinary supplies and without restoring previously looted contents. Mercy Field's medicine cabinet provides a local aid station that crafts only dressings from clean cloth and water. South Mill's workshop bench supports the existing basic workbench recipes and patch repairs. A player must be physically at the correct fixture with a quiet area, real carried inputs, and sufficient time. The same existing outputs, material costs and handwork skill progression apply; original Red Pine and garage workbenches remain available. Special finds disappear from the location when taken or used and do not regenerate on reload.

## 0.95 · Community Collection

After earning June's trust through her ordinary runs, the county sandbox can dispatch a collection from a previously searched room to Red Pine. Choose a known fixture and ordinary resource, with up to five load units per trip (two scrap maximum). A spare shared-locker meal or bottle is spent; the last ration is protected and the existing one-trip-per-day limit still applies. Pickup happens at the actual scheduled site time and removes only supplies remaining in that exact fixture: withdrawals by the player before pickup reduce the cargo, and danger observed near June can prevent collection. Her cargo and return time persist through save/reload, and exactly that cargo enters the shared locker at arrival. No bonus supplies are generated by porch lighting or breakfast for these collection trips. Original supply runs and legacy modes retain their existing rules.

## 0.96 · Passing Survivors

Rhea, Ellis, Inez and Noel are rare, original physical county contacts, separate from the existing roadside rotation. They occupy their own rooms during staggered two-day windows derived from the saved world seed, and their actual carried supplies, help and trade choices are finite and remembered. Offer a one-time exchange or help without compensation; neither spawns duplicate resources. A trusted contact can report a possible shelter, explicitly recorded as an unverified rumor rather than an explored site. Nearby infected with real line of sight make contacts retreat and suppress conversation; sustained danger can cause them to withdraw only through a clear, open route. No new combat markers, permanent presence or automated trades are added. The original Survival/Story contact systems remain untouched.


## 0.97 · Medical Resident

Rhea can join the Red Pine community only through a trusted contact's return invitation and a fitted clinic berth. Fitting the berth consumes two scrap, one cloth and 25 game minutes. Her actual arrival takes 90 minutes, and she has a physical cot and character at the clinic. Donate real carried cloth into her separate finite medical reserve. When supplied with breakfast and a spare shared water bottle she can prepare one dressing per day if the locker needs one. The resident, reserve and records tabs show the real roster, supply balance, forecast and shortages. Repeated missed breakfasts warn of and can cause her independent departure. The original resident routines and separate game modes remain intact.


## 0.98 · Wound Pressure
New county sandbox wounds can cause active bleeding in the fictional survival simulation. Each wound has its own source and pressure rate; a dressing stops only its selected wound. Active bleeding gradually causes bounded strain as game time passes. It combines with existing hunger, fatigue and injury restrictions without causing immediate additional heart damage. Lingering strain clears with safe time and rest once bleeding has stopped. The Condition and First aid panels show active sources and effects, and travel previews warn of ongoing pressure. Existing wounds are not retroactively changed and successors do not inherit personal wounds or strain. Original Story and Survival mechanics remain unchanged.


## 0.99 · Roadworthy

The existing stranded red sedan can be restored in the county sandbox. Inspect it, service the tire with the actual pump, then use two scrap, one fuse and 35 minutes to restore the engine. A sealed fuel can adds three simulated road kilometres, up to six kilometres. From the physical parked sedan, choose a county destination and review elapsed time, fuel, condition, hunger, fatigue and wound pressure. Road travel follows the county grid in an abstract trip, not a directly steerable car. The only sedan actually moves between the nine district parking points and blocks movement at its real new position; walking or normal travel never moves the vehicle. Engine wear costs actual scrap and workshop time to restore. Arrival engine noise can attract nearby infected. Fuel, wear and parking survive restart; legacy games retain inspection-only behavior.


## 1.00 · Cargo Run

The restored county sedan now carries its own 24-load-unit trunk. Open it at the actual parked vehicle when the area is quiet. Take and Store tabs allow quantity transfers of ordinary food, water, dressings, fuses and scrap or single transfers of real individually tracked equipment. Scrap occupies two units; equipment has its original weight. Equipped items must be removed before storing, and food remains subject to its saved spoilage clock. Every item and quantity leaves its previous owner; the trunk persists when the vehicle is left behind, and arrives with the car after a road trip. Greater cargo load consumes additional fuel and engine condition, with both exact costs shown before committing; a changed cargo invalidates an old quote. This is still abstract road travel, not steering.


## 1.01 · Forest Verge

The county sandbox no longer alternates its conifer cutouts with large plain angular cones and low-detail pine meshes in streamed forests. All those existing forest and district groves now use the previously credited, two-variant alpha-cutout foliage and grounded trunks. Tree placement, seeded generation, collision and legacy modes are unchanged. Existing roads receive narrow textured gravel and leaf/grass verges with open crossings, reducing abrupt rectangular terrain edges without introducing collision. The shared resource-count display keeps load totals on one line on narrow phone screens. The seven sampled comparable cells use 112,599 → 100,215 mesh vertices, around 11% fewer, with identical obstacle lists. This measures geometry rather than claiming a specific FPS improvement.


## 1.02 · Town Canopy

The town's 241 existing trees now have textured pine and broadleaf foliage rather than the previous angular clusters. Two original procedural broadleaf silhouettes have distinct muted green and autumn foliage with small leaf shapes, layered branch shadows and transparent gaps. They occupy unused atlas pixels; all earlier material and pine pixels outside those cells are unchanged, and no extra sampler or network request is added. Their placement and the downstream random seed are unchanged. Town trees now have a separate static mesh rendered with the existing foreground terrain cutaway, making the survivor more visible near foliage. In the central town scene, combined land/tree vertices fall from 226,605 to 147,300 (35% fewer), without claiming a specific frame rate. Sandbox orchard rows also use the deciduous sprites at their original positions and collision footprints. The original gameplay, saves and authored story remain available.


## 1.03 · Red Pine Door

The county sandbox can now fit a real diner entrance door after establishing a perimeter watch post. Building it consumes two scrap, a fuse and 35 game minutes; it begins open, preserving every existing checkpoint and route. Approach the actual front threshold from either side to open or close it. The shut door blocks both movement and line of sight, and refuses to move when its threshold or opening path is occupied. Infected that observed or heard a target on the other side can damage it in real time, but unalerted infected cannot magically know someone is inside. After four impacts the frame breaks open and becomes passable. From inside a quiet work area, repair for one scrap and 15 minutes, or rebuild a broken door for two scrap and 30 minutes. The weathered door has separate open, closed and splintered geometry, and retains its condition through save/reload. The existing watch post, fence, other doors, legacy Survival and Story keep their original mechanics.


## 1.04 · Home Watch

The new diner entrance participates in the existing county sandbox's scheduled 22:00 check when the survivor is away. Only an actually closed door can be affected, and only after the existing projected outer-perimeter condition reaches zero with unabsorbed pressure. It loses one impact of condition, exactly once per night, and opens if its remaining condition is exhausted. At the active base this abstract extra impact does not apply; actual observed infected attacks still control the door. The read-only forecast clearly shows the conditional away-door result alongside the existing fence and watch calculation. Len or Dee can repair a door with at least two impacts of wear as one assigned maintenance job after a complete breakfast, after urgent filter cleaning and before fence/refuse work. Repair costs one shared scrap or two to restore a destroyed door, respecting the existing protected reserve; unsafe active thresholds are rejected. The same real shift record logs the job and actual stock spent. Restoration leaves the gate open. At the active base a closed entrance keeps the resident's decorative route inside; door maintenance occurs at the interior side rather than visually teleporting through a barrier. Original survival and story rules remain unchanged.


## 1.05 · What Remains

A genuinely defeated infected in the county sandbox can now leave finite personal effects. A new kill creates a single saved body record, with a deterministic chance of no salvage or one ordinary supply. Occasionally a small original personal trace is recorded in the journal. Approach the actual fallen body after it settles and use the contextual search; it uses the existing timed, audible, movement/combat-cancelled rummaging pipeline and requires a quiet enough area. The search earns scavenging practice only once for that individual. Empty bodies never regenerate supplies, and the actual contents survive travel and save/reload with the original patrol ledger until the established patrol refill retires that body. A freshly spawned patrol member can have its own distinct record when defeated. Previously dead infected and legacy modes do not receive retroactive loot. The game remains non-graphic.


## 1.06 · The Burden

A recorded fallen infected remains physically movable after its personal effects are exhausted. Approach it, open its contextual Body action and choose Drag body. The actual body follows the survivor's joystick displacement at a slow pace, drains stamina while moving, increases simulated travel exertion and makes movement easier to hear. It cannot be dragged through walls, parked cars, other solid obstacles or a sector boundary. Combat, a dangerous approach, exhaustion, menus and the Release body action stop the drag. The body remains where it was released and retains its own finite personal effects; save/reload preserves the position but never resumes a transient dragging action. No automatic disposal, loot generation, gore or real-world procedures are added.


## 1.07 · Clear Grounds

Red Pine now has a functional grounds-cleanup loop. The county sandbox measures only recorded fallen infected within 12 metres of the diner, using the active patrol or its saved physical positions while away. One or more add a single capped point of fictional night pressure; old dead records without personal effects, live infected and distant bodies are not counted. Drag a recorded body beyond that radius and the forecast immediately changes, with no invented resources or automatic deletion. The Grounds view lists known body distances and directions without showing hidden live enemy positions or floating markers. The diner perimeter is also a compact three-tab dashboard for Watch, Projects and Grounds with actual watch, fence, door and body counts, a fixed Back action and optional explanatory details. Legacy modes retain their original watch rules and menus.


## 1.08 · Field Readout

The county sandbox now defaults to the compact field HUD when no explicit HUD setting exists. An existing Standard or Compact preference is honored and can still be changed in Controls & settings; legacy Survival and Story keep their original default. In the compact county readout, actual hunger and thirst deprivation percentages and their severity bars are visible during play without opening the pack. The numeric values match the existing survival counters and remain accessible as labeled meters, with no extra combat markers. The game keeps all touch actions, the stamina meter, warnings and orientation support. The older legacy compact layout is unchanged.


## 1.09 · Grounds Duty

At the county sandbox's morning maintenance check, a fed Len or Dee assigned to maintenance may take one actual recorded fallen infected beyond the Red Pine grounds. The existing urgent filter and diner-door repair priorities remain first. The worker must have a clear approach and a safe haul route; a closed entrance, obstructed path, nearby living patrol, unavailable worker or body moved by the player can prevent or interrupt the task. Only one worker can claim a body at once. The approach consumes real game time before the body moves; the haul follows a checked route in short intervals through both active play and long time skips. Body location and task progress are persisted, correspond to the same active or saved patrol body, and resume after reload. No body or loot is created or destroyed, no extra breakfast or materials are consumed. The Grounds record shows the active worker and remaining time, then the actual result. When nearby, the resident's displayed position follows the task rather than walking through the walls. Existing shift notes record the real assignment at breakfast and the completed/aborted job enters the field journal.


## 1.10 · Street Detail

The existing credited Quaternius sedan mesh now uses face-direction shading, weathered automotive paint, separate muted glass and tire treatments, subtle handles, panel seams and unmarked plate inserts. Its visual dimensions remain inside the original collision footprint. The actual roadworthy sedan uses its saved condition to vary the paint tint and is rendered at its real parking point, including Four Corners. Named county stops replace their distant rectangular car placeholders with the same credited shaped sedan while retaining the lighter incidental-road geometry and every original obstacle location. The town's decorative green boxes become original tapered, lidded wheeled street bins at their previous coordinates. No new external model, sampler, collision or gameplay supply is added. Existing travel and save rules remain unchanged.


## 1.11 · Rain Reserve

The existing Red Pine filter can now feed an optional covered reserve in the county sandbox. Fit it using three scrap and 30 game minutes. Every existing 18:00 catchment event still produces at most its original two or expanded three portions. Clean water is delivered using the exact remaining filter capacity; only overflow that could not pass the filter is retained as untreated water, up to six portions, and any further overflow is lost. No new water source or duplication is added. From the Filter, Reserve and Upgrades tabs, process one, two or three stored portions using one actual filter use and 15 game minutes each, placing the resulting clean water directly in the shared locker. A fed maintenance resident can prepare one stored portion when shared water is scarce, after existing urgent filter and door priorities. The covered reservoir's visible gauge reflects its actual contents. The old filter, legacy saves and original resource rates remain unchanged unless the optional project is built. This is a fictional resource system, not a real-world water treatment method.


## 1.12 · Cold Shelf

With the existing finite generator installed, the county sandbox can fit a real cold cabinet using three scrap, a fuse and 35 game minutes. It holds eight load units of actual perishable food, transferring individual existing items rather than creating portions. While the generator has power those stored items lose fictional freshness at one-quarter speed; without power expiration advances normally. Existing elapsed game time, generator expiry, travel, sleep and offline save all use the same piecewise calculation. Already spoiled food never becomes fresh again. The cabinet defaults to private food; explicitly enabling breakfast sharing feeds only edible items into the existing meal count and read-only forecast, while raw fish remains excluded. The oldest available meal rules, actual ownership, protected private pack and one/two-portion breakfast rules remain unchanged. Take, Store and Settings tabs show real capacity, generator status and sharing choice. The installed cabinet uses an already credited fridge model in Red Pine's blocked corner. Original legacy modes retain their existing expiry and meal rules. This is a fictional game model, not a food safety guideline.


## 1.13 · Independent Shelter

A claimed Fir Street house can now fit its own covered rain collector using two scrap, one cloth and 25 game minutes. It collects one separate untreated portion at the existing daily rain, capped at four portions. The collector belongs to that exact house and continues gathering even if you move your sleeping spot to the other one. From inside the safe house, draw one existing untreated portion into an individually tracked pack bottle, or fit a local fictional filter using one scrap, cloth and 25 minutes. It treats one stored portion into actual clean pack water using one of four filter uses and 15 game minutes. Servicing a worn filter consumes one cloth and 20 minutes. Installation requires the actual claimed, secure, quiet house; existing equipment remains usable when you return to a former claim. Collect and Projects tabs expose the real stock, filter uses and pack water. The small collector's visible level reflects actual stored water, with unchanged collision. Red Pine and the original legacy game modes retain their existing rules. These are fictional game resource abstractions, not actual water treatment instructions.


## 1.14 · Shelter Worktable

A claimed, secure Fir Street shelter in the county sandbox can prepare its actual existing movable table as a handwork station using two scrap, one cloth and 25 game minutes. Once fitted, approach that table to access the original finite field dressing, canvas pack and patch recipes, including their actual carried materials, elapsed time, gear wear and handwork experience. The same recipe function is used, not a separate cheap source of outputs. Moving the table moves its usable position and fitted work material with it. Its saved state remains at that address after choosing another shelter; it can be used on return, but remote or unsafe work is rejected. The original base, county workstations and legacy modes retain their existing crafting and save behavior.


## 1.15 · Home Dashboard

The independent county shelter now uses a compact three-section dashboard rather than an expanding wall of actions. Shelter shows the actual current claim or safety state, door and window condition, local rain stock and fitted worktable. Projects isolates the existing collector and worktable actions. Plan retains the exact physical floor plan and player dot, with the existing cellar inspection where applicable. Resume, Pack and Journal remain in a fixed action area. The existing claim, alarm, water, crafting, moved furniture and cellar mechanics are unchanged. A different address starts on its Shelter tab; the old legacy house menu remains unchanged.

## 1.16 · Home Cookery

A claimed, secure Fir Street shelter can fit a local cooking station using two scrap, one fuse and 25 game minutes. From the actual kitchen cupboard, one carried sealed fuel can provides 90 game minutes of heat, with no remote power or free supplies. The original finite fish and hot-pot recipes use the same carried ingredients, freshness rules, cooking times and skill experience; the stove must have enough heat remaining for the whole recipe. Stopping the stove discards its remaining heat. Each installed stove stays at its actual address even after a change of shelter. The Shelter Projects and cupboard menus provide access to its compact controls. The shared Red Pine kitchen and legacy modes retain their original rules. These are fictional game recipes.

## 1.17 · Garage Crew

Noel, the existing temporary survivor at Coldwater, can now join Red Pine after two real acts of trust. Agree to meet again, fit the physical garage berth for two scrap, one cloth and 25 minutes, and confirm the invitation within three days. Noel travels for 120 game minutes and becomes a fifth resident only on arrival. His breakfast follows June, Len, Dee and Rhea in the actual selected order, using one existing meal and bottle every morning; four consecutive incomplete breakfasts cause him to leave. When fully fed and assigned, Noel can restore 25 points of condition to the roadworthy sedan parked at Four Corners using one spare shared scrap, if the sedan has at most 75% condition and no nearby infected threaten it. He never repairs a car while it is being driven or parked remotely, does not create fuel, and respects reserve floors. Garage Crew records actual daily outcomes, supports rest and departure, and renders the fitted berth and resident in the garage. Existing legacy survival is unchanged. All repair rules are fictional game abstractions.

## 1.18 · County Signal

The actual abandoned Four Corners relay can be fitted with a contact interface using two scrap, one fuse and 30 game minutes. The Red Pine radio then uses ten actual minutes of an existing generator run per call to a survivor you have physically met and earned trust with. A contact only answers within their actual visit or agreed rendezvous window if they have not departed, joined, or gone into hiding. Silence is deliberately ambiguous. Each contact can be called once per day; after a successful answer, an existing recruitment appointment can be extended once by one day. Noel and Rhea still require physical invitations and fitted berths; nothing is traded, created or recruited remotely. The latest timestamped call is shown on the district building record, with up to sixteen real calls retained in the compact Call Records menu. A visible fitted interface sits at the relay breaker box. The original workshop recording and legacy survival remain unchanged. This is a fictional game communication system.

## 1.19 · Rooflines

Four Corners' original four buildings now have different architectural roof profiles instead of a repeated flat lid: Red Pine's stepped diner bonnet and capped kitchen flue, the clinic's shallow hipped roof with textured fascia, the garage's two corrugated sawtooth bays and clerestory divisions, and the relay's raised service platform, rounded exhaust housings and rails. These are native textured meshes integrated into the existing static roof cutaway and reflection render, with independent material shading. They add no new collision, path blocker, random world generation, external assets or draw calls. The physical interior floor plans and both camera views remain unchanged.

## 1.20 · Restful Home

Fit dry bedding at a claimed, secure Fir Street bed or sleeper sofa with two carried cloth and one scrap, taking twenty game minutes. Near the prepared bed, a real nap restores fictional fatigue 30% faster per game minute while hunger, thirst, weather and community time advance as before. A thirty-minute power nap is available in addition to the existing alarm durations. The confirmation shows the actual projected fatigue reduction, and the bed stays at that physical address after you change shelters; it cannot provide the advantage from the other room or an unclaimed house. The actual alarm now offers Rhea and Noel arrival times and their daily morning check even if no earlier resident has joined. The original sleep safety and provisions requirements and legacy survival rules remain unchanged.

## 1.21 · Clear Controls

The county sandbox on touch devices now opens with a lower-profile three-column action cluster by default. The original actions remain: sneak/stand, sprint/walk, throw stone while sneaking, dodge, strike, shove and context interaction. The contextual action occupies the full bottom row, with stable combat positions whether the throw action is visible or not. All controls retain at least 44-pixel touch targets, including narrow portrait and landscape layouts, and the movement stick, Pack, Map and View remain separate. More transparent action surfaces and visible active stance/pace styling reduce visual clutter. **Pack → Controls & settings → Touch controls** restores the original Standard layout at any time; the choice stays local across updates and offline reloads. Legacy modes keep Standard by default, and keyboard shortcuts and gameplay handlers are unchanged.

## 1.22 · Field Settings

Preferences now have four short directly accessible groups: survival controls, camera/graphics, sound/accessibility and device checks. All existing controls still execute the original actions, and the Back button is immediately available at the top. The former lengthy instructions are a separate Quick field guide with expandable movement, survival, defensive controls and keyboard sections. A compact responsive grid provides at least 44-pixel controls in portrait and landscape. The same layout works from the title or paused game, returns to the correct screen, and does not alter saved settings or game mechanics.

## 1.23 · Community Board

The county community menu now opens with four real overview values: residents at home, residents on the road, expected next breakfasts, and projected missing meals/water at current stock. All original named resident status and arrival information stays in the Roster tab. Duties shows the actual current assignments and conditional work checks before the existing actions, and Records shows the real locker snapshot with a link to the detailed breakfast forecast and historical records. The fixed Back action and existing invitations, maintenance, ration rules and legacy community menu remain unchanged. Forecasts are conditional, not guarantees of future rain or supply returns.

## 1.24 · Dry Shelter

Wet clothing can be dried using the actual existing heat at an independent Fir Street cooking station or fitted Red Pine powered kitchen. One twenty-minute drying session requires enough remaining heat for the whole action and a quiet sheltered physical location. It advances the same normal game time, hunger, thirst and resident event scheduler, but the fictional clothing wetness falls at 1.2 percentage points per minute instead of ordinary indoor drying's 0.45. Confirm the actual projected wetness and needs before spending the heat. The local stove's dedicated Warmth tab and Red Pine kitchen use the same shared action, with no free fuel or duplicated resources. Normal passive drying, original recipes, and legacy survival remain unchanged. This is a fictional game abstraction, not real heating or drying advice.

## 1.25 · Wild Harvest

Red Hollow has a physical patch of three low fictional berry shrubs near its original crate. Approach the actual patch or use the short checked local walking route; picking is disabled remotely or under pressure. The patch's real seasonal daily yield is zero in winter, one in spring, three in summer and two in autumn, based on the game's existing calendar. Each gathered portion requires twelve game minutes, is individually owned in the pack, and spoils after four game hours. Eating it removes that portion and provides fictional hunger/thirst relief. Two fresh small portions can feed a resident using the existing shared food rules, and the existing optional cold cabinet can store them. Ripe visible fruit follows the actual remaining patch stock. The original orchard, fishing, crate supplies and legacy modes remain unchanged. This is fictional foraging, not real plant identification or food safety guidance.

## 1.26 · Pantry Stores

At either an actual powered shelter stove or the fitted Red Pine kitchen, seal one ordinary game ration from the two oldest eligible fresh carried fruit portions (pear, apple, banana or fictional berry), one actual scrap and one clean water. The recipe requires twenty minutes of heat for its full duration; fruit that will expire before the end is excluded. The confirmation names the exact selected items and time remaining, and the ingredients are checked again before being consumed. One sealed meal enters the player's pack and cooking experience advances; no food, water or fuel is created beyond that explicitly converted output. The original garden preservation and recipes are unchanged. This is a fictional game conversion, not a real-world preservation or food safety procedure.

## 1.27 · Late Care

If a resident actually missed part of today's morning breakfast but is still living with the community, you can bring the missing meal or bottle from your carried supplies. Len and Dee are managed from the community roster; Rhea and Noel from their clinic and garage support menus. You must be physically within reach of the actual local resident and safe from nearby infected. Each handover consumes one real carried ration and five game minutes. Partial help does not erase the shortage streak; completing both daily needs resets that resident's consecutive shortage count without repeating their morning work, changing the original breakfast record or generating any resource. A bounded record of actual late-care receipts is stored separately. The existing departure after four incomplete breakfasts and legacy survival remain unchanged.

## 1.28 · Pantry Keeper

Inez, the existing rare Mercy Field contact, can now join the community after two real acts of trust, a finite spare pantry berth at the diner (two scrap, two cloth and thirty game minutes), and a second in-person invitation within the agreed three-day window. She travels for 120 game minutes and becomes a sixth resident only when she arrives. Inez eats after the existing residents, using one actual shared meal and water; four incomplete breakfasts cause departure unless the player completes the day's care in time. When fed and assigned, she transfers one real oldest eligible item from the shared fresh shelf to the shared cold cabinet if space and at least fifteen minutes of current generator power remain. Private chilled food is never touched. She creates no food or fuel, and the actual item's identity and expiry are preserved. The diner contains her visible berth and resident, with rest/leave/care controls, actual pantry shift records, breakfast and arrival forecasts. Legacy survival remains unchanged.

## 1.29 · Fair Table

The shared table can optionally rotate all actual eligible residents, rather than permanently putting later arrivals last. In Community → Records → Breakfast forecast, choose Rotate all residents. The actual eligible roster shifts by one position each game day; arrival or departure changes the roster, and the forecast uses the same order as the real morning allocation. June's previously enabled breakfast remains first. The existing fixed Len/Dee priority and alternate option remain, and the fixed default is unchanged. Every resident's breakfast consumes the same real food and water before any optional job, with Len's shift record continuing to exclude other residents' meal water. The rotation is saved locally and can be disabled; no legacy modes or supplies change.

## 1.30 · Worn Identities

The four existing infected variants now read as distinct former inhabitants: a weathered work jacket with real layered seams and pockets, a faded maintenance vest using the existing credited CC0 workwear mesh in its near-distance version, a muted scrub blouse with short sleeves and pocket, and a rain coat with high collar and dropped hood. Both near and reduced far meshes retain distinct palettes and silhouettes while keeping the original skeleton, head asset, patrol behavior, combat ranges, collision, physics and save data. The original hero and friendly resident mesh fixtures are byte-for-byte unchanged. These details reuse existing credited assets and original geometry; no new external asset or runtime dependency is added.

## 1.31 · Field Wear

The county player's clothing now visibly darkens in three actual saved wetness bands (dry, damp, soaked), and worn backpacks and footwear show muted colors and small worn-details based on their real durability. Drying at the existing powered shelter or kitchen changes the apparel appearance as the actual wetness falls. These are discrete state-derived visual details, not additional health penalties or artificial equipment changes. The original skeleton and dry silhouette stay intact. The hero mesh cache retains at most 36 appearance variants, avoiding per-frame regeneration or unbounded growth. Legacy survival retains its original visual rules.

## 1.32 · Supply Ledger

Map and Pack now offer a read-only Supply ledger for actual saved supplies: the shared locker, fresh/cold shelves, searched town cupboards, searched county building fixtures, searched Fir Street furniture, real hidden compartments and opened red bags, the actual sedan trunk and placed bundles/containers. Filter by meals, clean water, dressings, scrap, fuses or individually stored items. Each location lists only its recorded current contents, distance and total matching quantities, excluding your carried pack, unsearched stock and gifts not owned by you. Choose a location to inspect actual stock and mark its storage or building entrance on the compass and local walking route. The marked sedan follows its saved parking location, and an underground bundle has no surface waypoint. The waypoint survives travel and offline saves and can be cleared from Map or Journal. Nothing can be collected remotely; a recorded location is not proof of safety. Legacy survival remains unchanged.

## 1.33 · Pack Goals

Set optional minimum carried amounts for the five original resources (tinned meals, clean water, dressings, scrap and fuses) through Pack → More → Pack goals or the Supply ledger. The targets compare against the actual carried counters, not shared locker contents or fresh individual food. A shortfall shows the exact remaining amount and a link to known actual sources filtered by that resource; the target updates as the player takes, eats, drinks or stores supplies. Targets can be turned off individually and are saved locally. Nothing is reserved, collected, discarded or generated automatically, and the existing weight and survival rules remain unchanged.

## 1.34 · Marked Storage

Placed crates and cardboard boxes can be given short personal names and optional muted category labels (food, water, medical, tools or mixed) when you are physically within safe reach. The colored plate is rendered on the actual container; the name also appears in the ground menu, journal and supply ledger. Labels belong to the container's actual identity, so an empty box keeps its name and color when packed up and placed elsewhere. Changing a label does not move or create any supplies, alter capacity, or allow remote storage access. The label can be removed at the actual container and remains saved locally. Legacy survival retains its original storage interface.

## 1.35 · Abandoned Trunks

The existing abandoned sedans at all eight named county districts now have individual searchable trunks tied to their actual parking coordinates and original collision. A safe first inspection takes twelve game minutes and reveals a small finite saved supply. Two particular trunks contain a single sealed game fuel can; each has a unique carried identity and never refills. Ordinary resources can also be stored and retrieved from each trunk, using the actual eight-load capacity (scrap weighs two). The supply ledger only includes a trunk after inspection, with real remaining contents, and can mark its physical location. An inspected trunk's remaining sealed can is visible on the car. These vehicles remain abandoned props, not additional drivable cars; resource extraction is a fictional search, not real-world fuel handling. Earlier crates, sedan and legacy modes retain their existing rules.

## 1.36 · Road Notebook

Before driving, the actual existing route quote now includes a conditional same-route return estimate for the current unchanged cargo: total fuel range and engine condition required for both directions, with a clear warning when additional fuel or service would be needed. A one-way trip remains available when the existing safety, fuel and condition rules permit it. Each completed real drive records its actual origin, destination, time, distance, fuel-range use, condition wear and cargo. The sedan's cumulative recorded distance persists, with the last sixteen completed trips available under Road notebook. Earlier saves start recording at their next actual drive; no past mileage is guessed. Walking, repair, refuelling, original vehicle geometry and legacy survival remain unchanged.

## 1.37 · Field Lamp

The actual old relay has one finite portable flashlight, and the clinic and garage each have one finite spare lamp battery. The light is a real carried item with 120 game minutes of charge; switching it on uses charge during the same exact elapsed world time, including travel and sleep if left on. It stops automatically at depletion or when dropped. Replace a discharged battery from one actual carried spare, taking five game minutes. The directional WebGL light follows actual facing, clips its bounded reach to three local obstacle samples, and visibly illuminates nearby night or cellar scenery. A lit survivor is more visible to infected in darkness, including when sneaking; switch it off if stealth matters. The pack and item controls show actual remaining charge. Original daylight, existing porch lighting, legacy survival and unlit perception remain unchanged.

## 1.38 · Quick Light

When an actual flashlight is carried, a small direct Lamp switch appears beside the existing View/Map controls. Tap it or press L on a keyboard without opening the pack. The on-state shows actual remaining charge and a subtle selected surface; the empty state is disabled rather than pretending to work. The control disappears when the flashlight is no longer carried, uses the existing finite on/off switch, and does not spend extra game minutes or charge by itself. It preserves original combat and movement button positions, has at least a 44-pixel touch target in portrait and landscape, and respects saved battery state. Legacy modes and survivors without a lamp retain their original interface.

## 1.39 · Charge Bench

The existing powered Red Pine workshop can fit a fictional lamp charging bench with two actual scrap, one fuse and twenty-five game minutes. A fully discharged carried flashlight can then be recharged for forty-five actual minutes of remaining generator power, restoring its 120-minute game charge while keeping the lamp switched off. The quote shows actual power and charge before committing. No fuel or spare batteries are created; the existing cold cabinet, powered kitchen and other workshop activities progress on the same clock. Spare batteries remain useful in the field. The visible bench interface and saved fitting stay at the actual Red Pine workshop, not remotely accessible. This is a fictional resource abstraction, not real electrical or battery safety guidance.

## 1.40 · Home Glow

The actual fitted and powered Fir Street stoves now cast a restrained local warm glow in their own house and show a small lit burner detail while their finite game heat remains. The light is bounded by the actual house footprint and fades as the last ten minutes of heat run down. Each address uses its own actual saved power interval; it does not illuminate the other house or stay lit after stopping or expiry. The lighting shares the existing WebGL render pass and does not add heat, fuel, recipes, protection, or a new gameplay rule. The original legacy shelter visuals remain unchanged.

## 1.41 · Cellar Shelf

At claimed 17 Fir Street, fit a private shelf along the actual cellar's west wall for two scrap and twenty game minutes. It holds six individual apples or pears from the actual pack, and its fictional passive cool storage slows their freshness loss to 75% of normal while stored, including while the player is away. It is not refrigeration for meat or prepared meals, never revives spoiled food, and uses no generator or shared breakfast resources. The fitted geometry, finite capacity, exact ownership, and spoiled status remain saved at that address, even if you change safehouse. The known supply ledger records only real stored fruit.

## 1.42 · Field Care

When a specific existing wound is actively bleeding, a quiet player can spend one actual carried clean cloth and five game minutes on a temporary wrap. For ninety game minutes it controls that wound's fictional bleeding without recovering health, removing injury penalties or clearing infection risk. Independent wraps have independent expiry times; blood-loss predictions and actual elapsed time now handle the moment each expires, even while travelling or resting. A real dressing remains necessary to recover the original health point. The condition screen distinguishes actively bleeding wounds from temporary control and displays the actual remaining duration. Old saves don't gain fictional injuries and succession clears the previous character's wraps. These are game abstractions, not real first aid guidance.

## 1.43 · Close Quarters

County sandbox isometric views gently move closer when entering actual roofed rooms and the existing underground areas, with a stronger effect on narrow phone screens. Returning outdoors eases back to the original zoom; the player's saved pinch/keyboard zoom is not changed, and the effective zoom is bounded by the existing maximum. The Camera indoor focus option in settings can turn the effect off, including offline. The original third-person camera and legacy modes stay unchanged. Underground cutaways use a deep, muted backdrop instead of the outdoor sky, while keeping the same actual walls, light, collisions and pathways.

## 1.44 · Food Clock

The pack's Food clock groups actual carried perishable portions into ready-to-eat, needs-cooking and spoiled tabs, ordered by the real remaining freshness deadline rather than pack order. Eat next uses only the earliest eligible ready-to-eat portion, leaving a clipped emergency belt item, fresh raw fish, stored food and sealed meals alone. Individual items remain selectable. Raw fish shows its actual time and local cooking availability, using the existing cooking recipe if a station is in reach. Discard all explicitly confirms only the exact spoiled carried items; a moved or changed item invalidates the quote, removing nothing. The tool changes no food values or expiry clocks.

## 1.45 · Resupply

At the real Red Pine shared locker, the Resupply pack shortcut can fill the player's existing carried-resource goals in one explicit confirmed batch. It uses only actual surplus locker counters, fills water, meals, dressings, fuses and scrap in that order, and stops at normal pack capacity, accounting for each scrap's double load. It leaves the tins and bottles predicted for the next scheduled breakfast plus optional water and scrap work reserves. The quote shows the exact pack and locker amounts before and after for each configured target. Changing a goal, resource, reserve or weight invalidates the quote, and remote use is unavailable. No automatic collection, generation or discard takes place; original separate stack actions remain.

## 1.46 · Visible State

The survivor's actual temporary wraps now have small cloth details attached to the matching original forearm, lower-leg or torso rig. The game does not simulate left/right injury sides, so the appearance represents a body region rather than additional gameplay data. Active and expired wraps have distinct colours and ordinary dressing removal clears the affected visual state; the character's existing bounded mesh cache includes the actual state. The private cellar shelf also shows individual rounded apples and pears, in actual occupied slots, with spoiled portions visibly duller. Taking or discarding a portion removes its scene prop immediately. These derive solely from real saved items and wound state; no food, materials, injury, new collision or extra render pass is created.

## 1.47 · Shelter Register

The local map, county map and field notes now offer one read-only register of actual known Fir Street shelter addresses, with the current claimed home first. It shows recorded door/window condition, previously searched furniture's known actual stored load, prepared bed, work table, collected untreated rain, actual stove heat and the private fruit shelf. Unsearched furniture and unknown addresses are never revealed. A shelter stays recorded when changing claims; all actual fitting, rest and transfers still require the existing local conditions. The dedicated shelter compass can mark the known entrance approach without claiming or remotely operating it. It replaces the current waypoint, persists in the local save, and clears at arrival.

## 1.48 · Outpost Pack

Any already-searched Fir Street furniture can optionally store only carried ordinary supplies above enabled Pack goals, or refill the same goals from that furniture. Storage starts with heavy scrap and stops at the real furniture limit, accounting for individual stored gear; refill starts with water and stops at actual pack capacity. Unconfigured goals are left alone. The two-direction screen quotes exact pack and furniture loads and each resource before and after. A move requires the original furniture to be physically within reach in a quiet area, and any stock, load or goal change invalidates the quoted batch. The original individual storage actions remain available; movable furniture's actual surface contents update when moved supplies change.

## 1.49 · Trunk Collection

June's existing daily cache collection can now visit an actual previously inspected abandoned trunk with ordinary supplies. It lists those known trunks separately, uses the actual trunk point for travel and local encounter, costs one genuine spare meal or bottle, and obeys the same one-run-per-day limit. She collects up to five load units of one resource at the real midpoint, two scrap maximum, only if the actual stock remains. Player collection beforehand reduces the amount and a nearby observed unsafe approach can make her return empty. Delivery to Red Pine occurs only on return, including after offline reload. Sealed fuel and individual equipment remain where they are; the existing county fixture collection and original ordinary supply runs stay intact.

## 1.50 · Field Handoff

After a real county fixture or abandoned trunk collection, a player who reaches June's actual safe local encounter may ask her for one of the already collected ordinary supplies, only once, only if she has more than one. The last unit remains for Red Pine. The action checks actual collection state and local proximity again, subtracts that exact unit from her cargo and adds it to the player's pack. Her later delivery is reduced by exactly one. The collection notebook lists current requested, collected, carried and handed quantities, and up to twelve actual completed collection receipts with source, actual cost where recorded, player handoff and delivered stock. It does not fabricate old receipts or add supplies.

## 1.51 · After the Rain

County roads now retain a bounded fictional surface moisture value derived from the last three hours of existing game weather, then dry gradually. The same clock reconstructs the surface after travel or offline reload; rain data, clothing wetting, harvesting and existing movement rules remain unchanged. Existing road-space asphalt darkening, wheel ruts, local puddles and lamp reflections vary with retained moisture rather than instant precipitation alone, while visible splashes still require actual current rain. Outdoor infected tread sound uses the same dampness and remains dry in actual roofed rooms and cellars. The existing weather report describes the actual visual road condition; legacy weather appearance and simulation are not changed.

## 1.52 · Rain Cover

Actual heavy ongoing game rain now masks some outdoor movement sound for infected when both the survivor and the listener are outside. The bounded effect increases with the real current rain, never removes immediate close detection, and does not change direct vision, discrete calls, combat impacts, thrown-stone sounds, generators, searching or existing patrol behavior. Dry conditions and actual roofed rooms/cellars retain the original movement-hearing range. The weather report explains when heavy rain provides partial acoustic cover. This is an optional consequence of the existing county weather simulation, not a guarantee of safety or a new movement rule. Legacy modes retain their original perception.

## 1.53 · Cold Strain

The county sandbox now tracks bounded fictional cold exposure strain from actual ambient game temperature, clothing wetness, wool cap and oilskin condition. Existing quarter-hour weather boundaries and the actual clothing comfort threshold govern the elapsed exposure, including exact partial slots. Cold strain builds slowly outdoors, recovers gradually in warmer conditions or shelter, and recovers faster when resting or using an existing warm drying station; it does not instantly disappear when clothing dries. Severe accumulated exposure can temporarily reduce stamina and movement, combining with existing hunger, thirst and injury limits without changing the other systems. The existing condition/weather readout and time quotes show actual predicted cold strain and stamina cap. The state saves, clears on character succession, and never applies to legacy modes. This is fictional survival-game balancing rather than medical guidance.

## 1.54 · Warm Meal

Actual freshly cooked fish and hot-pot portions in the county sandbox keep their own finite forty-five-minute warmth interval distinct from their existing food freshness. Eating a genuinely warm portion through the existing actual consumption action eases fictional accumulated cold strain by at most eight points. It does not heal injuries or dry clothing, and an ordinary cooled leftover has no extra effect. The warmth clock expires during all game time or can end sooner by storing a portion in the cold cabinet. The pack's actual item and food clock display the remaining warmth separately, with the original recipe costs, portions, expiry and ownership preserved. Legacy meals remain unchanged. This is a fictional game mechanic, not real medical or food-handling advice.

## 1.55 · Weather Window

The field weather panel now offers a read-only three-hour Weather window at thirty, sixty, 120 and 180 minutes. It compares actual simulated clothing wetness and cold-strain projections for continuous outdoor exposure and ordinary shelter, using the player's currently worn protective layers and the same existing weather slots as elapsed time. Actual exposed route quotes of at least fifteen minutes also show how many minutes of wetting rain and heavier rain occur along the proposed journey. A sheltered sedan route does not claim outdoor exposure. Reading a forecast spends no supplies or time; climate changes only through the original game clock. These are fictional deterministic game forecasts, not real weather.

## 1.56 · Warm Shelter

The existing actual local Fir Street stove can now speed cold-strain recovery while the player is physically inside its own sealed house with both openings shut. Recovery uses only the real remaining heat interval, automatically returning to normal shelter recovery at the exact expiry during longer rests or actions. The two addresses remain independent, and opening either entrance removes the added benefit without inventing heat or fuel. Explicit drying still uses its original separate action and time; ordinary shelter warmth does not dry clothing faster. The weather report and time quote show actual local heat duration and cold-strain recovery, with exact saved state and no legacy change.

## 1.57 · Wall Lockers

Three actual existing county interiors have additional distinct shallow wall-mounted supply fixtures: Signal Hill's relay wall locker, Mercy Field's emergency cabinet and Coldwater's boathouse wall locker. Each occupies the existing wall's blocked strip rather than introducing a new obstacle or moving old saved positions. Each holds only one actual initial ordinary supply relevant to its site, respectively a fuse, dressing and clean water. The new fixtures have their own stable search IDs, finite four-load ordinary capacity, actual visible contents and exact saved stock; original two fixtures keep their identities and resources. Known room records and the supply ledger only include newly searched lockers, and existing local storage and June collection can use these real recorded supplies. No legacy rooms change.

## 1.58 · Road Cots

Existing roofed county interiors can gain a simple actual roadside cot fitted near the left wall for two carried cloth, one scrap and twenty-five game minutes. The quiet room must have its actual door closed, enough food/water needs for the time, and the player must leave the physical cot footprint free. Once fitted the actual cot has local collision and independent saved ownership at that address. Resting within reach recovers fatigue 25% faster than ordinary regional rest, while consuming the same game time and needs; resting elsewhere, a ruined roof or unsafe room has no such benefit. This is a temporary refuge, not a permanent safehouse or a claim. The known building record shows the fitted cot.

## 1.59 · Road Water

A quiet secured roofed regional room can now gain its own small right-wall rain collector for two actual scrap, one cloth and twenty-five game minutes. The fitting occupies the existing blocked wall strip and has actual visible fill. Each independently fitted collector receives one untreated portion at the existing scheduled game rain event, up to three, whether the survivor is there or away. Draw one real untreated portion in five minutes by approaching the actual collector; the clean-water counter does not increase. Bring the untreated item to an existing game water-treatment station. Existing Red Pine and Fir Street water sources remain separate, and known county records show only fitted collectors.

## 1.60 · Road Filter

A fitted actual regional rain collector may gain an optional fictional local filter for one carried scrap, one cloth and twenty-five game minutes. It has three finite treatment charges. A fifteen-minute treatment action consumes one actual untreated stored portion or one actual carried untreated bottle and one filter charge, yielding exactly one normal clean-water resource. The exhausted filter cannot produce anything; servicing costs one real cloth and twenty minutes and restores only filter capacity, not water. The actual right-wall filter prop reflects ready or exhausted state, and the Collect/Treat/Projects tabs keep each local action distinct. Every regional filter retains its independent saved state. These are fictional game rules, not water-treatment or health guidance.

## 1.61 · Refuge Register

The same shelter register opened from the actual map or field notes now separates private Fir Street houses and explored regional roofed refuges into two short touch tabs. Regional records appear only after actual discovery or searched stock, developed refuges first and otherwise by distance. Each detail shows recorded door condition, actually searched fixture load, fitted cot, independent three-portion rain reserve and actual filter charges, without exposing unsearched stock or assuming safety. The real building entrance compass can be marked and saved from the record, without remotely claiming, resting or transferring supplies.

## 1.62 · Clear Interiors

Nearby county room interiors now lower only their foreground east and south-facing walls in isometric view, exposing actual fitted furniture, wall lockers, cots and collectors without making their physical barriers passable. The visible low cutaway trim stays at the matching height; the distant walls and original roof behavior remain. Switching to the original third-person view restores the normal geometry. This applies to nearby intact and ruined county rooms, uses the existing streamed-cell mesh rebuild only when the selected view or room changes, and leaves the actual collision blocks, pathing and legacy scenes unchanged.

## 1.63 · County Rooflines

The five intact regional interiors now have distinct original roof forms instead of identical flat slabs: Orchard's low packing-shed gable, Signal Hill's sloped corrugated utility roof, Mercy Field's shallow hipped clinic roof, Nine Pines' steeper forester gable with chimney, and Coldwater's tall boathouse gable. Actual pitched surfaces, matching fascia, ridge caps, metal seams and locally specific details share the existing static cell geometry. The original footprint, solid walls and pathing remain unchanged. Nearby interior cutaway and ruined roofs retain their original behavior; the new roof geometry is only visible from outside when intact.

## 1.64 · Side Hatch

Orchard packing shed, Ash Freight dispatch office and Coldwater boathouse now have one genuine physical side service hatch. It defaults shut in new and existing saves, preserving the original solid building footprint. A player inside can slide the hatch open, walk through the actual gap, leave it open for return or shut it after clearing the opening. Infected with an actual observed target can batter the closed hatch using the original local awareness model; three hits break the frame and the existing quiet inside repair action costs two real scrap and thirty minutes to restore it. An open or broken hatch prevents secure regional rest or fitting projects. These are fictional building and gameplay rules; the original front door and other sites remain unchanged.

## 1.65 · Field Notices

Five roofed county sites have original physical noticeboards with separate fragments of the county's missing people, improvised fallback routes and lingering mysteries. Reading one requires the survivor to approach the actual board while the room is quiet, spends five actual game minutes only on the first read, and records a reported nearby shelter without generating or revealing unsearched loot. Previously recovered original text stays in field notes and the searchable personal notebook; the player may optionally mark the reported entrance. Notices never guarantee safety or stock and do not force a quest. Unread notes are not revealed by the county map.

## 1.66 · Safe Passage

A rare county contact who genuinely observed nearby infected can now remember that the danger passed. Once calm, within the original actual encounter window and in a quiet area, the player may spend five game minutes waiting with them and earn one finite trust point, once per named survivor. Each has a short original contextual response. The action cannot be used on unobserved danger, during danger, after the survivor has departed, remotely, or repeatedly. It provides no new supplies and leaves the existing rare contact schedule, physical locations, trade, gifts and recruitment options intact. This offers a small non-transactional way to build a relationship through actual survival events.

## 1.67 · Regional Identity

The eight county interiors gain different original stationary role details rather than repeated blank rooms: packing trays, relay panel, timber rack, folded medical screen, dispatch pigeonholes, forester's cape, caretaker frames and a boathouse life-ring/paddle rack. Intact exterior views also show site-colored framed windows and fixed shutters. The details sit in the existing wall strips, remain visually visible in the improved cutaway, and do not become fake usable loot or introduce extra obstacles. The county collision, actual supplies, projects and camera transitions remain intact, with no extra render pass or external dependencies.

## 1.68 · County Pack

Already searched regional building fixtures now offer the same proven two-direction pack-goal transfer planner as the private Fir Street furniture. Store only carried ordinary supplies above enabled goals or refill only missing goals from that exact regional cache, accounting for its existing ordinary capacity and actual double scrap load. Unconfigured categories, individual equipment and other fixtures stay untouched. The actual local quiet search location is required, exact before/after loads are shown, and stock/goal/load changes invalidate the quote. Each actual batch refreshes visible local surface stock and preserves the original individual stack actions and optional June collection.

## 1.69 · Specialist Orders

The existing three specialist residents now have independent selectable work priorities from their local support panels. Rhea may aim for one, three, five or eight shared dressings, still spending the actual donated cloth and spare water for each successful shift. Noel may defer the original repair until the real parked sedan reaches 25%, 50% or 75% condition; the actual spare scrap and local safety rules remain unchanged. Inez may chill earliest-expiring food, complete meals first, or fruit and greens first, falling back to actual eligible food if no preferred category exists. Each default is exactly the original behavior. Changing a policy requires the real resident and accessible quiet support location, never grants a second shift or creates materials, and stays with that resident's saved record.

## 1.70 · Personal Effects
- Four original muted field jacket colours join the three existing options.
- Five complexion choices use the actual near and distant character mesh, with old saves retaining their original appearance.
- Choose a charcoal cap, olive cap or no casual cap; actual equipped headwear overrides the cosmetic selection. No survival advantage or inventory change.

## 1.71 · Weathered County
- Natural irregular gravel and leaf patches soften the straight county road verges.
- Seeded clusters of grasses and individual seed heads reclaim roadside margins, while junctions and roads stay clear.
- Weathered asphalt repairs and low foundation growth identify abandoned roads and buildings without changing movement collision or supplies.

## 1.72 · Pack Flow
- Tap an item or equipment slot in the Pack and return directly to the same section, instead of being redirected into the detailed inventory. Detailed inventory keeps its own category after equipping or using an item.
- During a pack visit, each tab remembers its own scroll position and filtering remains intact when returning from an item. A fresh HUD pack visit starts clean.
- Clear both search and category in a single tap, with actual unfiltered result counts restored immediately.

## 1.73 · Mend the Roof
- Repair damaged South Mill, Ash Freight or Red Hollow roofs, one room at a time, from inside a secured quiet room with 3 scrap, 1 fuse and 2 cloth. Work spends 60 in-game minutes while exposed.
- Actual visible patchwork roof geometry persists, changes weather cover and enables the existing local rest, cot and rain collector projects when otherwise safe.
- Repaired roofs become recorded regional refuges without providing any free supplies or a private claim.

## 1.74 · Lived-in Rooms
- Original floor runners, washable clinic flooring and boathouse treads make sleeping and work rooms visually distinct.
- Industrial stations have weathered service-lane marks, not decorative pickups.
- Local entrance mats, wall floor-trim and isolated scuffs ground each room while leaving actual doors, paths, collision and supplies unchanged.

## 1.75 · New Beginning
- Phone-first new-run form separates essential choices from optional appearance and survival guide, with both actions always visible even on smaller displays.
- Saved mode replacement requires an explicit second confirmation, without affecting other modes; changing the existing save during confirmation forces a fresh check.
- Returning to the setup screen retains all selected character and start options.

## 1.76 · County Crossings
- Real county main-road center and edge marks now leave the crossing itself clear instead of drawing over intersecting lanes.
- Weathered approach-only stopping marks reflect actual road junction types.
- Original three-dimensional roadside signs identify crossings, without adding collision, changing patrols or real traffic rules. Existing legacy streets remain unchanged.

## 1.77 · Road Kitchen
- Build a small finite fictional cooking station at a secured roofed regional refuge with actual local materials and time.
- Use a real sealed game fuel can per 90-minute run; actual plot heat runs down while away, only secured rooms receive the warmth effect, and the burner visibly cools.
- Reuse proven local fish, hot-pot, fruit-preserving and clothing-drying recipes with actual carried ingredients and finite heat, without giving free food or fuel.

## 1.78 · Long Road Rest
- A fitted cot at a secured regional refuge supports two, four or six hours of actual sleep, using real time and simulated needs.
- Dawn/dusk wake-up choices appear only if they fall within the next six hours and beyond the short-rest period; confirmation checks the actual clock and location.
- The saved local sleep summary compares actual fatigue, cold strain, clothing wetness, hunger and thirst before and after the rest.

## 1.79 · Refuge Light
- Fit an original wall lamp at a secured roofed regional refuge, with finite real game materials and elapsed fitting time.
- Use an actual spare lamp battery for a 120-minute charge; switch off to save the remaining charge, and a running lamp drains while away.
- True shader-level local lighting from working wall lamps and existing road stoves illuminates the actual interior, clipped to the room so it does not light neighbouring structures.

## 1.80 · Refuge Directory
- Known regional refuges now report actual repaired roof, stove heat, lamp charge and last road sleep alongside door, stored supplies, cot, collector and filter.
- Filter the regional register by actual installed or currently available facility, without revealing unexplored locations.
- Mark the nearest matching known refuge with one action; selection is rechecked against actual records before setting the existing optional entrance waypoint. No automatic travel or remote operations.

## 1.81 · Field Gear Stash
- Actual searched regional fixtures have an accessible independent gear compartment, with finite separate equipment load determined by fixture size. Existing ordinary stacks and equipment finds remain untouched.
- Store and retrieve exact carried items; equipped items must be unequipped first, active lamps switched off, and fresh food still expires. Local safe physical access and live capacity are rechecked.
- Original visible lower-compartment bundles reflect actual saved equipment presence, and disappear as the gear is removed.

## 1.82 · Hold the Door
- From inside a quiet regional room with a clear, shut, intact door, spend one scrap and fuse and 20 game minutes fitting fictional reinforcement plates.
- Only an existing observed infected attack consumes one of two extra impact layers before original door wear; blind enemies cannot break it and conversion never changes the original walkable gap.
- Visible reinforcement plates correspond to actual remaining health on both closed and opened door geometry, persisted separately and shown in known refuge records; ordinary doors and prior saves are unchanged.

## 1.83 · Word Given
- Rare contacts can receive a voluntary promise of one needed supply if you do not carry it, with an actual deadline within their existing visit. Fulfillment requires physical return and real transfer, earns trust, and replaces the ordinary gift.
- A missed actual deadline diminishes trust once; an honest in-person release does not. Contacts who leave close the promise without unfair punishment.
- Field notes track only actual recorded promises and allow a pending meeting location to be marked on the existing compass without tracking unknown survivors or moving automatically.

## 1.84 · Abandoned Motors
- Existing county wrecks gain actual original, site-dependent dents on the credited CC0 sedan mesh, staying within their original collision footprints.
- Actual vehicle condition governs visible paint wear, rust patches and crack details, including the existing drivable sedan. The title and legacy model remain unchanged.
- Inspected wreck trunks visibly lift the original lid and display actual remaining ordinary supplies and sealed fuel at the rear. Contents disappear when taken, persist when stored, and no new loot is generated.

## 1.85 · Walk the County
- Actual county foot travel offers careful, normal and hurried paces, with different real elapsed time and exertion; normal retains the previous route behavior.
- Live arrival forecasts show actual needs/weather and hurried stamina cost; exhausted players cannot hurry, and changed location/time/pursuit rechecks the route before movement.
- Prepare carried meals and clean water directly from the route without moving, then return to the recalculated forecast. Existing vehicles and supply ownership remain unchanged.

## 1.86 · Field Triage
- Renew an actual temporary wound wrap within its last 25 game minutes using one real cloth and five minutes; if the old wrap expires during work, the existing blood-loss simulation still applies.
- Read actual 15/30/60-minute game-clock projections for ordinary activity or rest, including next wrap expiry and predicted blood-loss strain, without advancing time.
- Explicit priority dressing selects the actual open wound (untreated first, then earliest expiring wrap) and rechecks it before spending a real dressing. Manual wound selection remains available. All are fictional game mechanics, not medical instructions.

## 1.87 · Broken Ground
- Original visible broken-glass patches sit near three abandoned county vehicles, with deterministic actual shard mesh and no collision or hidden injury.
- Walking over the real patch changes existing enemy hearing range by stance and adds contextual crunch sound; rain still applies the original outdoor sound mask.
- Clear a patch locally using one actual work-glove use and ten game minutes. No salvage is generated, and the cleared ground remains cleared across travel and reload.

## 1.88 · Know Your Limits
- The survival HUD reveals one concise urgent condition only when actual bleeding, wrap expiry, fever, severe needs, cold or fatigue warrants attention; healthy survivors have no extra clutter.
- Tap that actual warning to open the relevant first-aid screen or Condition pack tab and retain a useful return location.
- The stamina bar displays a small actual maximum-cap marker when current fictional needs or conditions prevent full recovery, with an accessible meter label.

## 1.89 · Smooth Field
- Manual full/reduced graphics choice is saved locally across reloads and game modes.
- Device checks now show an actual local recent gameplay sample with average FPS, median frame time and sample count, distinct from estimated GPU capabilities. No telemetry.
- Optional adaptive graphics changes only existing full/reduced rendering resolution after sustained slow or stable fast frames, with cooldown and no automatic change unless explicitly enabled. A manual selection disables adaptation and restores user control.

## 1.90 · Roof and Rain
- Actual closed roofed refuges and houses sound more protected from rain and wind than open or damaged structures, based on their genuine current roof/opening state. Original legacy ambience remains.
- Existing active finite regional cooking stations emit a quiet original procedural localized stove sound while nearby, naturally ending when the fuel runs out. No music or third-party recording is added.
- Rain and wind levels transition gradually with physical room state; pause and sound-off continue to stop the actual nearby effect. Enemy movement hearing rules are unchanged.

## 1.91 · No One Unhurt
- Rare passing survivors can be injured by sustained, immediate visible infected danger at their actual position, not by distant fear. Injured contacts retreat slower and show a subtle original injured pose.
- Once the actual situation is calm, use a real dressing and five game minutes to help the specific contact. Trust increases only for the first successful aid; no free treatment or supplies.
- Field notes retain genuine witnessed injury and assistance records, without remote tracking or live hidden survivor status.

## 1.92 · Care Roster
- Diner residents can receive an actual missing meal or bottle directly from the shared locker when you meet them there and stock exceeds its protected reserve. Clinic and garage care remains carried-only.
- The actual resident care board lists recorded daily needs, shortage streak, resident location and real local accessibility. It only shows the existing roster.
- Open the highest-priority reachable missing-care resident with one tap and return directly to the board; actual source-aware receipts preserve pack/shared ownership and no remote gift or second work shift occurs.

## 1.93 · Light Through
- Roofed regional interiors now receive genuine restrained interior daylight shade, based on the actual roof, dusk and weather rather than the same outdoor lighting everywhere.
- The actual open or broken front door and actual side hatch independently cast directional soft daylight into the room; closing the opening removes its light.
- Existing regional window panels provide localized diffuse light, with reduced transmission at their shuttered utility/freight facades. Actual rain and night reduce the effect; lamps/stoves still work independently.

## 1.94 · Low Visibility
- Actual infected outdoor visual detection fades gradually with the existing dusk/light cycle; a lit field flashlight still exposes the carrier. Interior and legacy ranges stay unchanged.
- Heavy outdoor rain independently reduces distant visual detection while existing near contact, hearing and obstruction rules remain.
- Weather window and exposed route previews report actual lower-visibility minutes derived from the same sky and rain clock. These estimates do not move time or reveal enemies.

## 1.95 · Cook Before Dark
- County fish preparation now lists actual remaining freshness and presents the earliest expiry first. Expiring batches that cannot finish safely are excluded.
- A real batch quote plans up to three fish from existing clean water, remaining stove heat, needs and sequential cooking experience. It previews each fish’s actual finish time.
- Confirm the batch to cook in order: each real fish consumes one water and actual game time, earns actual cooking practice and receives independent freshness and warmth. Stale or interrupted plans cannot spend resources remotely or cook spoiled ingredients.

## 1.96 · Weathered Walls
- Original regional walls have shallow base foundation relief, actual material-dependent cladding and threshold details rather than flat blocks. Existing doors and hatches remain traversable and cutaway reveals remain unobstructed.
- Actual wall materials have restrained, deterministic low-profile oxidation, paint chips or weathering at their bases; no invisible injuries, extra loot or false windows.
- Actual intact or patched roofs show shallow rain gutters and fixed downpipes only on the visible exterior; damaged roofs retain broken brackets. These are visual world details and do not create free water.

## 1.97 · From Pack to Pan
- Raw food details and the Food Clock now recognize the actual nearby regional road stove, private-house counter, or Red Pine kitchen, with clear local readiness reasons. No remote food transfers.
- Cook the specific carried fish directly from its pack detail or Food Clock, with real freshwater, heat, needs, freshness and time checks before the actual existing cooking transaction.
- Open the local batch cooking menu straight from the pack and return directly to the originating detail or Food Clock after cooking. Older survival and story behavior remains unchanged.

## 1.98 · Watch Your Step
- Road glass is now recorded only when you genuinely approach within sight or interact with the patch. Actual clearing remains the existing physical glove-and-time action.
- The county map, recorded building and travel preview show known glass or personal clearing, and the field journal keeps a local observed hazard list. Unknown districts remain unmarked; no remote tracking.
- Actual local dotted walking guidance avoids recorded uncleared glass with additional clearance, while allowing you to step out of a patch, walk manually or revisit it after cleaning. No new collision, automatic travel penalty or injury.

## 1.99 · Breakfast Basket
- Plan a real donation for the next recorded shared breakfast, using only actual packed food still edible at 08:00, including enough fresh fruit to complete an existing half meal. Equipped belt food is protected.
- The plan adds only missing sealed meals and water above existing carried minimum goals, with exact before/after shortages and pack quantities. No automatic spending or simulated future rain.
- Confirm at the actual diner to move only the quoted fresh items and stacked supplies into their real owners. A stale quote or remote location cannot transfer anything. The actual breakfast remains the original simulation.

## 2.00 · County Silhouettes
- Original district outbuildings that were plain dark blocks now have site-dependent timber, plaster or metal materials and pitched, mono-slope or hipped roofs. Actual enterable rooms and legacy geometry remain intact.
- Formerly featureless solid frontage has shallow closed shutters, boarded openings, foundation relief and corner trim. This does not introduce false enterable buildings or change the actual collision footprint.
- Industrial and residential-looking sites receive restrained original roof vents, chimney detail, fascia and weathered side seams, creating recognizable silhouettes without extra loot or new colliders.

## 2.01 · Your Hands
- Choose action buttons for the left or right thumb. The actual movement stick and gameplay controls swap sides without changing camera directions, keyboard behavior or input actions. The default remains unchanged.
- Choose small, standard or large actual movement stick size; the live input uses the displayed size and safe-area layout in portrait and landscape.
- Choose fine, standard or steady joystick deadzone response. Full-deflection speed stays unchanged, accidental drift is controlled by the selected response, and all options persist locally across reloads and save modes.

## 2.02 · Clearer View
- Optional bounded scene midtone lift improves readability on a phone while retaining the original black floor, highlights and real night/dusk differences. Both renderer quality modes retain default grading.
- Optional gentler moving film grain reduces visual noise without changing the actual material palette.
- Optional gentler foreground rain keeps the same simulated weather, audio, wetness and infected perception, but reduces the visual streak density. All three preserve original defaults and persist independently on the device.

## 2.03 · Clearing the Roofs
- Fixed procedural trees protruding through real county roofs. Existing structure footprints protect the full visual foliage crown; nearby viable trees narrow naturally rather than add new obstacles, and intersecting trunks are removed.
- Existing ground plants, rock details and bushes stay outside actual building shells and real door/hatch approaches; intentional planted roof-edge greenery is unchanged.
- The actual nearby orchard and pine grove fit the same clearances without new tree placements or world random draws. Legacy world geometry is unchanged.

## 2.04 · Morning Work
- Medical work now uses a shared exact eligibility check instead of a generic no-work note: actual dressing target, donated cloth and protected locker water. The same reason appears in the real clinic and actual shift receipt.
- An optional specialist work readiness board collects only actual recruited residents, their existing assignment, recorded work today and current resource checks, with direct access to their existing support menus.
- The board displays next-breakfast coverage and a conditional post-breakfast medical water check; pantry and garage checks remain explicitly current, not promises of future safety or stock. It never consumes time, resources or grants a second work shift.

## 2.05 · Lighter Load
- Further reduce the actual shipped mobile core by removing redundant horizontal whitespace outside tokens and retained comments. Canonical code, line breaks, exact raw tokens, parse tree and verified source map remain intact; the original release size budget is unchanged.
- Device checks now show genuine local core startup, decoded resource size, recorded network transfer and resource loading duration when the browser supplies them. Zero transfer is reported honestly as no network bytes recorded, not a guaranteed offline/cache claim. No telemetry or external testing.

## 2.06 · Pack Check
- A compact pack review lists exact existing weight contributions, heaviest first, with equipped items and resource goals labelled. It opens the original individual item/stack actions; no automatic discard.
- The condition view lists real worn or damaged equipment, prioritising critical equipped pieces, and opens original repair actions.
- Compare actual carried backpacks against the current total load, including broken fallback capacity, and confirm an existing equipment change without silently discarding the old bag.

## 2.07 · Behind the Wall
- County isometric view uses a tighter local silhouette cutaway for ordinary solid facades, avoiding oversized holes in neighboring solid buildings while still revealing the survivor. The existing wide tree reveal, third-person and legacy rendering remain intact.
- Players can restore the original wide county wall cutaway under Camera settings. The choice is device-local and does not change collision, AI perception, actual roof state or any survival inputs.

## 2.08 · Stamina Budget
- Actual action availability now has accessible stamina cost/shortfall labels. Failed stamina actions provide concise exact shortfall feedback without spending resources or changing the original action engine.
- Optional action cost text on the existing touch buttons shows the real current stamina costs, including the carried load/actual equipped item, while retaining the original minimal default HUD.
- A pack Condition recovery note uses the same recovery rate as the actual simulation and the real maximum cap, with conditional time-to-refill at rest. No recovery or time passes while reading the note.

## 2.09 · Sound Balance
- Independent local ambience level controls actual wind, rain, annex draft and finite local stove sounds, retaining the existing shelter acoustic attenuation and simulated weather.
- Independent effects level controls the actual procedural footstep/impact/noise audio and existing interface clips, separate from game AI hearing and the master mute.
- Independent dialogue level controls existing native or Howler audio and device speech fallback, preserving separate dialogue/master mute, subtitles and no external audio fetch. Original 100% levels and device-local saved preferences are retained.

## 2.10 · Separate Skies
- Move the original WebGL shader templates into their own locally authored, separately emitted module, preserving exact original source tokens and template structure. The main gameplay core shrinks and both remain offline-ready and under the release byte cap.
- The service worker and startup now verify the shader build alongside HTML and gameplay core. A mismatched shader release fails closed before saved progress changes. Actual shader module hash, VM harness and offline cache proof cover the new split.

## 2.11 · Wind in the Pines

- Tagged pine and oak sprites bend gently with actual scene rain in full graphics; roots, tree collision, scenery and the existing clearance remain unchanged.
- Still foliage under Visual comfort follows the device reduced-motion preference by default; an explicit choice is stored on that device. Reduced graphics and underground scenes remain still.

## 2.12 · Work in Batches

- At existing workbenches and aid stations, explicitly choose two to five field dressings with exact carried materials and skill-adjusted time. Each unit follows the original recipe and practice rules; unsafe or stale access stops work.
- Severely worn packs and coats can now be fully patched in one action, consuming two cloth and the time and practice of two individual repairs. Existing individual and tool-assisted repairs remain.

## 2.13 · Field Preferences

- Controls & settings now uses five compact tabs: Controls, Camera, Graphics, Audio and Help. Back stays fixed and the selected category stays open while adjusting settings or returning from a subpanel. All previous options retain their original behaviour.

## 2.14 · Last Seen

- Field notes now keeps real local survivor conversations: last spoken time, stated stay, observed condition and trust, with an optional last-known meeting entrance compass. Previously confirmed legacy interactions remain readable without invented dates. This is not live tracking, and unseen survivors are never revealed.

## 2.15 · Woodland Edge

- The actual square town terrain boundary now blends gently into streamed woodland using the same low ground materials on either side. Roads, props, collision, original story terrain and underground scenes remain unchanged.

## 2.16 · Actor Workshop

- Original actor mesh and pose declarations are now separately maintained from the survival simulation, with exact declaration and source-map verification. The mobile core is smaller again, and existing animations, collision and gameplay remain unchanged.
- The actor chunk participates in atomic offline installation and the startup release guard. An interrupted or mismatched download cannot start the game or touch saved progress.

## 2.17 · Quiet Morning

- June now pauses, turns smoothly, walks a short clear strip beside the diner counter and occasionally reaches toward it instead of pacing through furniture. Her off-site trips, survival decisions, trade and existing story mode remain unchanged.

## 2.18 · Through the Trees

- Foreground pine and oak trunks now fade as rooted silhouettes in the county isometric camera instead of being sliced into isolated stumps. The balanced and wide camera settings remain separate, original story/third-person views and the actual trees’ geometry and collision are unchanged.

## 2.19 · Water for the Walk

- A fitted home game filter now treats carried untreated portions as well as its own stored portions, consuming the same finite charge and 15 minutes without changing the collector stock.
- Red Pine can treat two to five carried game portions in a selected batch, with exact per-portion time and charge usage. Rain can use the remaining capacity and interrupt a batch; treatment does not create water or take supplies from the shared locker.

## 2.20 · Grey Daylight

- County outdoor terrain and actors receive a restrained daytime exposure lift driven by the real day/night and rain values. Original roofed interiors retain their shadow, heavy weather reduces the lift, and night, underground and story modes are unchanged. Existing visual comfort preferences remain separate.

## 2.21 · Canopy Veil

- In the county isometric reveal, foreground leaves retain a faint, stable alpha-cutout veil rather than disappearing entirely. The survivor remains visible through the canopy; normal walls, chase camera, reflections, original story and tree collision are unchanged.

## 2.22 · Soft Ground

- Exposed wet natural ground now modestly slows walking and sprinting and adds sprint stamina cost based on retained actual game moisture. Roads, packed paths, sheltered floors, dry ground, dodge/combat and the older game modes keep their prior rules. The effect blends smoothly at verges.
- Intact rubber work boots reduce this footing penalty; broken boots do not. The Condition view reports the current actual slowdown and sprint surcharge without adding a HUD marker.

## 2.23 · Bedtime

- County alarm choices show actual duration and the current reason an option is unsafe or unaffordable. Sleep confirmation rechecks shelter, clock, and bed rate instead of using a stale quote.
- Red Pine and each claimed house retain their own last sleep summary, showing the actual fatigue, stamina, wetness, cold, hunger and thirst at waking. Older saves have no invented sleep history.

## 2.24 · Rain-soaked

- Actual natural terrain darkens in irregular moisture-retaining patches after rain, matching the retained wet-ground movement state. Roads, pavement, floors, plants, geometry and older modes keep their previous rendering. No new textures or draw calls.

## 2.25 · Stay Packed

- Eating or drinking a carried basic provision from the county pack now keeps the Items screen open, saves the updated inventory and needs immediately, and shows the actual amount remaining. You can eat and drink without reopening the inventory or unexpectedly resuming the world. Legacy modes retain their existing behavior.

## 2.26 · Rest Prep

- Red Pine and claimed-home alarm menus offer actual carried meals and clean bottles directly before sleep. The alarm choices recalculate from updated needs without resuming the world or giving free stock.
- A fitted roadside cot has the same local, safe provision preparation. Disabled sleep choices become available when needs allow; dangerous or remote preparation remains blocked.
- Both actual home and road-cot wake summaries now use two spacious columns on phones and three on wider screens, keeping before/after numbers on one line.

## 2.27 · Earthworks

- Natural county ground now has a more organic world-anchored color variation from [FastNoiseLite 1.1.1](https://github.com/Auburn/FastNoiseLite) (MIT, development-only). Two independent noise fields warp the original material pattern, generated offline in the unused fourth channel of the existing atmosphere texture. It also varies retained-rain patches; no new draw call, texture, road, floor or collision change. Reduced graphics and older modes keep their earlier render. Reproducible source and license: tools/earthworks.

## 2.28 · Fluid Motion

- Automatic indoor isometric focus now uses the real [Sprung](https://github.com/heyadam/sprung) 0.1.2 analytical critically damped spring (MIT) with continuous velocity at doorway reversals. Existing zoom bounds, manual touch zoom, third-person collision, saved camera settings, and older modes are unchanged.
- Search reach and withdrawal now use distinct real [BezierEasing](https://github.com/gre/bezier-easing) 3.2.0 curves (MIT) on the original IK rig. Search duration, inventory ownership, movement and danger remain unchanged. Both modules are bundled locally with offline integrity checks.

## 2.29 · Within Reach

- Dense county ground inventory (64+ recorded piles) uses actual [RBush-KNN](https://github.com/mourner/rbush-knn) 4.0.0 (ISC), backed by the existing RBush, to find the nearest visible reachable pile. Original strict reach, sight, surface/cellar layer and exact tie order are preserved. The transient index resets when the real ledger changes. Small saves and world rendering keep the original KDBush path. No saved data or game rates change.

## 2.30 · Rain Ripples

- Existing actual wet-road splash crests use [glsl-aastep](https://github.com/glslify/glsl-aastep) 1.0.1 (MIT) to adjust edge coverage to the projected fragment size, keeping ripple edges readable at different zoom levels. It blends with the previous art-direction width and only activates in full-quality county mode on WebGL drivers supporting standard derivatives; original fallback and dry geometry remain unchanged.

## 2.31 · Groundwork

- The county ground/portable storage panel now separates Pick up, Drop and Storage actions into accessible mobile tabs, with actual nearby stock and persistent Back/Resume controls. Individual actions remain available.
- When several ordinary supplies are available, a local pickup quote can move a selected quantity with exact projected pack weight and stale/remote/danger checks.
- A local drop/storage quote can place several owned ordinary supplies at once, respecting exact remaining container capacity, weighted scrap, and current position. No free stock, unintended time advance or legacy changes.

## 2.32 · Fieldwear

- The near county survivor uses more rounded anatomical clothing sections, including finer elbow and forearm profiles on the unchanged original skeleton. Distant, legacy and NPC rigs retain the previous geometry and workload.
- The visible pack now has a rounded fabric roll and narrow curved straps instead of a rectangular top block. Existing pack ownership, wet/worn appearance and collision are unchanged.

## 2.33 · Survival Clock

- The original survival clock, fatigue, hunger/thirst strain, bleeding, stamina limits and weather/time forecasts now live in a separate maintainable source module. All 22 original declarations have exact source and AST extraction proof; no game rates, saves or world behavior change.
- The new module is locally bundled, mapped to original source and version-checked atomically by the game and offline cache, refusing a mixed release before touching saves.

## 2.34 · Beyond the Wall

- Actual county infected hearing of movement through solid obstructions is attenuated, while direct sight, immediate close detection and existing discrete sound events retain their rules.
- A muffled audible footstep now triggers a coarse, reachable investigation position rather than exact tracking of the hidden survivor. Continuous sound updates only when its coarse position changes; direct sight supersedes it.
- An infected that reaches its last observation can check a second distinct, physically clear nearby probe if search time remains. Both probes derive only from the original observation, not the player's hidden position.

## 2.35 · Rest Planning

- Red Pine Community → Duties → Rest planning now offers an individual optional work/rest rota for every actual resident at home. The real assignments and existing breakfast order remain unchanged.
- Dee, Rhea, Noel and Inez now independently rest after two actually completed morning jobs when their rota is enabled. They still consume their usual breakfast; a shortage, idle or rest day resets their individual streak. Existing Len scheduling remains available.
- Dee’s delayed grounds duty counts as a completed shift only after a real recorded body is successfully moved beyond the grounds, not when the duty begins. Interrupted duty resets the pending streak.

## 2.36 · Field Light

- The full-quality nearby county survivor now receives a restrained outdoor directional light from area-weighted normals on the actual posed mesh. Rounded limbs and the pack are shaded coherently as the character turns; the original jacket color, geometry, pose, collision and saved appearance remain unchanged. Reduced graphics, far/NPC/legacy and roofed interiors retain earlier rendering. No extra draw calls or GPU vertex attributes.

## 2.37 · Field Grime

- Actual county survivor grime accumulates gradually from wet natural-ground walking and successful physical body search/drag, never from dry pavement or reading a menu. It is saved per survivor and resets on succession. No illness or medical claim.
- Pack → Condition → Personal care offers an explicit local wash using one carried clean bottle and ten real game minutes; it removes up to 40 grime with exact needs preview and stale/danger/remote checks.
- Actual visible clothing and boots gain bounded dirt tint tiers from the saved grime state, preserving the selected palette and original pose geometry.

## 2.38 · Downwind

- County outdoor wind is reconstructed from the real world clock and weather, with a directional readout and matching foliage and rain direction. It persists naturally through reload and travel; reduced/legacy and underground coverage retain their previous behavior.
- Nearby infected can investigate a weak fictional active-bleeding scent only within an open outdoor downwind cone. They receive a coarse location, never exact concealed position, and direct sight, hearing and explicit sounds retain priority. Covered or wrapped wounds, walls, upwind and older modes do not trigger this fictional sense.

## 2.39 · Infected Workshop

- Actual infected observation, persistent patrol, route and behavior functions now live in an independent maintainable AI source module. All 20 original declarations match the previous source and retained core AST exactly, preserving existing behavior and saves.
- The AI chunk is locally bundled with source mappings and an atomic startup/cache version guard, so mixed releases fail before saved state changes.

## 2.40 · Open Hands

- Modal background paints now leave a real idle interval after the draw completes rather than budgeting from its start. Slow devices get time for taps and scrolling; resizing, panel changes, and resume still redraw immediately.
- Optional adaptive graphics and measured diagnostics now count sustained slow foreground frames up to one second instead of silently excluding them; saved manual preference and opt-in remain unchanged.

## 2.41 · Field Brief

- Field condition and food/weather report now groups actual exposure, current provisions and outdoor surface/wind risk into concise cards, with context on demand and fixed actions in portrait or landscape.
- Three-hour weather window now compares real outdoors and sheltered outcomes side by side at each existing interval, preserving the same forecasts and time/stock.

## 2.42 · Echoes

- The actual initial infected group call now respects solid barriers: nearby unobstructed infected investigate the real caller, muffled calls reach less far and only give a coarse caller location. Existing alerts are not reset, direct vision and local observations still supersede the cue, and no one receives the concealed survivor’s coordinates. Legacy game behavior remains unchanged.

## 2.43 · Worn Soles

- The near county survivor’s actual equipped work boots and rubber boots now have distinct curved shafts, cuff, leather lace details and consistent rounded sole geometry on the original animated bones. Real wear and grime tint the worn footwear; unequipped, far, resident and legacy geometry remain unchanged. No gear ownership, hitbox or movement effects change.

## 2.44 · Wind Exposure

- Wind now contributes a small bounded fictional cooling modifier to actual outdoor comfort and cold-strain accounting at the existing weather slots. Intact oilskin reduces the extra modifier, sheltered and legacy exposure are unchanged, and the field report and time preview reflect the real game calculation. Actual movement, sleep and forecasts share the same piecewise accounting.

## 2.45 · Exposure Workshop

- The actual weather exposure, wetness and footing declarations are consolidated into the existing independently maintained survival source module, with 21 exact original declarations and retained core and survival AST proof. Existing shader inputs, weather schedules, movement, saves and offline cache contract are unchanged.

## 2.46 · Underfoot

- Real county natural-ground movement now carries slightly quieter footfalls when dry and slightly louder footfalls on saturated terrain, using the same original gradual verge profile as actual footing. Visible glass still uses its own cue, road/covered/legacy hearing and the existing close-detection floor remain unchanged, and heavy rain can still mask outdoor noise. The field report explains the actual local surface cue.

## 2.47 · Field Plan

- Optional first-day guidance in the early pack and ongoing journal reads the actual local position, threat state, carried provisions, known pantry and needs to suggest one practical next action. No forced tutorial, time cost, invented stock or remote interaction. Local diner/house actions are rechecked and route into their existing menus.

## 2.48 · Path Queue

- The actual bounded infected detour search now uses an original stable binary heap instead of repeatedly scanning its full priority frontier. Existing costs, insertion-order ties, obstacle checks, expansion cap and fallback are unchanged. Deterministic route parity and actual frontier comparisons measure the improvement, not a claimed phone FPS increase.

## 2.49 · Duty Follow-through

- Len’s optional rota now counts a grounds assignment only after the actual checked route finishes, matching Dee’s behavior; interrupted duty resets the streak and a pending assignment is clearly marked. Earlier saved completed shifts and immutable morning notes are retained.
- Actual work-readiness projections now show scheduled rest for the three specialists before optional jobs, and the community duties and latest grounds outcome reflect real state rather than a stale assignment.

## 2.50 · Rain Shell

- Actual near-survivor oilskin clothing now uses a distinct rounded protective shell with flared hem, raised collar and low-profile seams on the original animated rig. Real coat durability, dirt and wetness tint the material and invalidate only the correct cached look. Removing the coat restores the selected underneath garment; far and legacy appearance and all protection rules stay unchanged.

## 2.51 · Field Footfalls

- The actual player step sound now uses the existing procedural audio engine to distinguish covered floor, road, dry natural ground, mud and physical glass debris. The same gradual verge and moisture factors govern the sound envelope, with real quiet/sprint gain. Existing effect buses, mute preferences, AI cues and legacy footsteps remain unchanged.

## 2.52 · Audio Workshop

- Twenty existing original local audio, mixing, procedural effects and acoustic declarations now live in their own maintainable local runtime module, with exact original source/AST and source map proof. The new module shares the atomic service-worker and startup build check; all previous audio, mix and game behavior is preserved.

## 2.53 · Keep the Route

- Explicit town-map walking guides in the county sandbox now retain the actual selected destination across pack menus and save/reload. The existing route is reconstructed on resume, still requires the player to walk, and clears on arrival, explicit clearing, competing compass marks or travel. Legacy paths and older saves remain unchanged.

## 2.54 · Find Your Way

- A walking guide now catches missed waypoints, refreshes from your actual position after a meaningful deviation, and shows the straight-line distance and possible blocked access in the town map. Replanning is time- and displacement-bounded; it never moves a survivor or creates a route through a solid wall.
- Ordinary open ground no longer displays a second orange Pack interaction alongside the permanent Pack button. Contextual interaction returns immediately when there is something to use or search; the keyboard fallback still opens the pack.

## 2.55 · Map the Walk

- The town map plots the actual collision-aware walking guide from the current location and shows its approximate walking length separately from direct distance. A partial route stops at the nearest reachable point and is explicitly labelled; the selected building is highlighted. The preview never moves the survivor, alters the clock or locks in a route.

## 2.56 · Workshop Stories

- Red Pine's actual garage replaces toy-like furniture blocks with an original weathered industrial bench, framed shelves, metal drawer faces, pegboard and fixed vise within the existing physical strips. Existing finite tool models and search ownership stay independent. The new furniture uses the existing local materials and no new downloads.

## 2.57 · Map in Hand

- The actual county town map now keeps the entire route chart and Return control on screen, while only the destinations scroll. Landscape uses a side-by-side chart and destination list. Portrait retains a compact vertical layout. Legacy maps and selection rules stay unchanged.

## 2.58 · Right Door

- The garage's fitted roller shutter now closes the actual west-side garage doorway, not the unrelated relay. Collision, sight, interaction, visuals and the walking guide use the same real location. Existing paid-for shutters keep their ownership and state, opening safely only if the corrected threshold is occupied.

- Playtest note: unmodified first-day walks reached the garage, but a roaming infected followed and interrupted two searches. The shutter regression isolates the garage without changing inventory or clock; the earlier actual first-day outing remains a separate passing journey.

## 2.59 · Search Under Pressure

- The county HUD shows actual search progress only while a search is active. Movement, a stance or action change, a lost target or taking a hit gives the player a concrete interruption message; cancellation never grants supplies. An actual hit distinguishes a protected gear hit from an injury. The map is explicitly a walking guide, not a guarantee of safety.

## 2.60 · First Hand

- Fresh county survivors can optionally recover one worn chair leg from the actual Red Pine pantry. It remains physically visible on the worktop only while there, uses the existing finite inventory/durability rules, and is never automatically picked up or equipped. The optional first-day plan now shows the actually held tool and whether the discovered find is carried but unequipped. Existing saves and legacy modes do not gain a refill. Avoiding infected remains the safer default.

## 2.61 · Ready in Hand

- The optional first-day plan offers a direct, explicit ready action for a single usable carried tool, or an actual equipment choice when several exist and the main hand is empty. The action rechecks ownership and local safety, returns to the plan, and consumes no time or stock. It never replaces a usable held tool. Ordinary inventory and equipment selection are unchanged.

## 2.62 · Weathered Threads

- Near county survivors' original casual jacket colors keep their hues but use a subdued weathered fabric palette, fine stitched fronts, pockets, shoulder panels and rounded cuffs on the same credited imported torso and existing rig. Actual wetness and grime still tint the garment; worn oilskin, other characters, legacy modes and combat protection remain independent.

## 2.63 · Metal in the Quiet

- Operating the actual garage roller shutter produces an original local metallic rasp and a bounded sound event at the garage threshold. Nearby infected can investigate that heard location, with existing physical walls muffling the event. It is not a player-position reveal, and muted audio never weakens the simulated hearing. Refused or unsafe operation and legacy modes remain unchanged.

## 2.64 · Close Behind

- A fitted garage shutter can be operated from its real reachable latch while nearby infected threaten the area, rather than trapping a player behind a disabled menu. It still refuses an occupied closing threshold, interrupted combat action or distant operation. Installation requires a quiet site and all original costs; operation keeps its time, noise and physical consequences. Legacy behavior is unchanged.

## 2.65 · A Way Back

- The optional field plan now names the known local return destination, direct distance and whether a return walking guide is already marked. A deliberate Mark return walk action chooses the actually claimed town home or the Diner, resumes without movement and uses the existing obstacle-aware route. The destination is never represented as a safe guarantee, and nothing is changed merely by viewing the plan. Remote locations still use the ordinary county map.

## 2.66 · At the Threshold

- Reaching the end of an actual partially blocked town route is now explicitly distinguished from reaching its destination. A single local notice explains that access may be blocked, keeps the chosen guide, and lets opening the physical entrance or walking around recalculate it. Successful arrival still clears the route. No time, resources, safety or movement are manufactured.

## 2.67 · Keep Composure

- The county survivor now tracks fictional acute field tension from actual visible engaged infected and contact hits, including protected gear hits. Tension gradually eases away from danger, faster in quiet shelter or rest. High tension mildly slows stamina recovery without changing movement or stamina cap. Condition shows the actual value and recovery guidance; time forecasts assume uninterrupted conditions, and recorded sleep shows tension before/after when relevant. Personal tension survives save/reload but resets for a successor. Older saves start calm, legacy modes stay unchanged. This is a game mechanic, not a clinical model.

## 2.68 · A Quiet Table

- A survivor with actual field tension can choose a brief quiet moment with June when she is physically nearby at Red Pine and not away on a supply run. It spends fifteen game minutes with ordinary needs and clock advancement, modestly eases fictional tension, and records the moment plus her next availability. Nearby danger, interrupted time, scheduled work and repeat attempts are guarded; there are no free supplies, healing or forced relationships.

## 2.69 · Blue Collar

- The previously decorative bus-stop dog Penny is now an optional physical county encounter. A survivor can offer actual carried food and water, then invite her to follow. The companion walks with existing collision and bounded detour navigation rather than teleporting across local walls; the player can ask her to wait and return later. Only a nearby following dog joins abstract county travel. Food and water offers are finite with a real time interval; her position, bond and follow/wait state persist. She does not yet fight, suffer injury, or automatically use supplies. The original story dog remains unchanged.

## 2.70 · Water for Two

- Penny now has separate fictional hunger and thirst tracked on the actual world clock, even while waiting away from the player. Care uses one explicitly offered carried portion and existing five-minute interaction. High needs mildly slow her physical following pace; no automatic resource consumption, injury, death, or player penalty is introduced. The companion menu and uninterrupted time preview show actual needs. Older bonded saves begin at zero needs, with no retrospective penalty.

## 2.71 · The Way Back

- Explicitly mark Penny’s remembered waiting place from the companion menu. The existing compass and physical local walking geometry guide the return; no automatic travel or tracking a moving animal. A fixed mark survives offline saves, yields to other waypoints and clears upon actual visible proximity or an invalidated waiting place.

## 2.72 · Four Paws

- Penny’s county-only character model now has articulated front and rear legs, a softer tapered tail, more distinct head and collar, and a gradual seated waiting pose. Her foot cycle follows actual travelled distance, turning blends gradually, and idle stance settles without moving her actual position. Original story art and physical simulation remain unchanged.

## 2.73 · Clear the Shelter

- The bus-stop canopy and upper rear cladding now use the existing close-range solid camera aperture only at the accessible county approach. The post, bench and lower rear slats remain visible. The original collision, physical sight, route geometry, weather and story visual behavior remain unchanged.

## 2.74 · At Your Side

- The existing contextual interaction now opens Penny’s actual care and wait/follow menu when a bonded dog is physically beside you. Other higher priority physical interactions still take precedence. The existing third-person low-target silhouette fade includes a physically visible companion, with attacker priority, no outline and no camera shift.

## 2.75 · A Moment of Calm

- Sit quietly for ten actual game minutes beside an adequately fed and watered bonded Penny. The existing field-tension simulation eases slightly; the real time forecast includes weather, needs and the dog’s needs. Physical presence, nearby danger, needs and a saved cooldown guard the interaction. No automatic ration, wound treatment or health buff.

## 2.76 · The Road Together

- Abstract county travel now requires a physically nearby following dog with a clear line of sight before she joins on foot or in the sedan. Both real route confirmations explicitly tell you whether Penny joins or stays behind; leaving requires its own labelled departure, and a changed companion state invalidates stale quotes. Existing movement, fuel, wear, resource and waiting-position rules stay intact.

## 2.77 · A Place Remembered

- An explicitly marked waiting-place snapshot now appears on the existing local map, with its actual bounded walking path and distance when accessible. If a path is blocked or outside the chart, the map says compass only. The marker can be cleared directly, never reveals an unmarked/moving companion, and is restored from the saved fixed location.

## 2.78 · Field Kit

- The county pack adds a dedicated Field tab for the journal, first-day plan, supply ledger, pack goals and bonded companion. Items, Equipment, Condition and More retain their original authoritative actions, keeping system and shelter controls separate from route planning. No inventory or simulation changes.

## 2.79 · Steady Scenery

- The original fitted third/fourth expansion scene props reuse their exact packed triangles with bounded existing transform-cache lifetime instead of recalculating face colours and pushing one triangle at a time each frame. Same assets, positions, colours and game geometry; native benchmark is a CPU submission measurement, not physical iPhone FPS.

Two alternating-order local CPU replay measurements on four actual props (9,360 vertices per replay, 180 repetitions) gave median 123.96 → 106.84 ms and 126.96 → 104.18 ms. Exact emitted geometry matched. See `tools/perf/fitted-emission-report.json`. No physical iPhone FPS claim.

## 2.80 · Steady Pack

- Switching county pack tabs keeps the header, tab bar and Resume button at a predictable position across long and short lists. The tab body alone scrolls, the full pack stays bounded in portrait/landscape, and legacy layouts and all inventory actions are unchanged.

## 2.81 · Homeward

- The Field pack tab now shows the actual remembered local home approach and direct distance when away, with a one-tap optional Mark home route / Clear home route using the existing physical walking guide. This works beyond the first-day plan, never walks automatically, never claims a shelter and does not disclose new locations.

## 2.82 · Red Pine at a Glance

- The county diner keeps a stable tab bar and action dock across Supplies, People, Upgrades and Rest. An actual active June supply run exposes the expected world-clock arrival in the collapsed status row; actual returned supplies are recorded at the delivery event and shown when relevant on the same day. Older saves do not receive fabricated receipts. The original resource ledger is unchanged.

## 2.83 · A Supply Decision

- Ordinary player-directed June supply runs in county mode first show the actual carried cost, projected destination, normal incoming amount and arrival clock. The quote uses the same authoritative route planner as departure, permits cancellation without spending, and checks current physical diner access, safety, availability and resources before committing. Morning routines and legacy mode retain their existing behavior.

## 2.84 · A Restful Shelter

- Red Pine’s Rest tab now shows actual current fatigue, hunger, thirst and fictional field tension without opening the pack, and the date/duration of a real stored sleep when available. The direct Last sleep summary button opens the existing recorded wake outcomes and returns to the Rest tab. No new rest effects, time advancement or invented old-save record.

Ordinary supply-run confirmation cards also use all three columns on phone and put the explicit Send June action first, following the fresh mobile preview screenshot review.

## 2.85 · County Homeward

- Away from Four Corners, the Field pack now shows the actual remembered home district and straight-line distance, with a direct Plan county return action opening the existing real walking quote. Check pace, time, weather, food/water and whether a companion joins before making an explicit departure. It never moves you, creates a shelter or spends provisions by itself.

## 2.86 · Ready to Leave

- With actual unmet carried goals and physical safe access to the Red Pine locker, the Field pack offers a direct Resupply from locker shortcut. It uses the authoritative capacity, next breakfast and work-reserve quote and explicit finite transfer; users can return straight to the Field tab without another menu. No remote collection or automatic stock changes.

For important progress, Title → Save backups → Portable recovery file → Export the relevant mode checkpoint. Continue your existing mode after a game update. A portable file is separate from the automatic local mirror; it does not prove a physical iPhone download without testing on that device.

The unmodified fresh County sandbox prepared-scavenging regression (actual mobile joystick, no fixture writes) completed a real pantry/ready-chair-leg, garage tool-drawer and home return loop, with no health loss, conserved carried provisions, finite tools and offline checkpoint. The exact 2.84 playtest ran for about 50.6 in-game minutes; it is a specific observed scenario, not a difficulty guarantee. Run the reusable regression with `test-prepared-scavenge-return-browser.cjs`.

For cross-release regression, supply an authorized exact 2.19 checkout (commit `6f128bb9bee0ef0f01cbdf0ed9977461d2c07f36`) via `ABSENT_BASELINE_DIR` or argument 1 to `test-cross-release-upgrade-browser.cjs`. Argument 2 is the tested candidate checkout. The test creates separate County and Survival checkpoints through ordinary mobile UI and stages the exact newer tree on the same origin before explicit save/update and offline continuation.

The real same-origin historical upgrade regression passed on 2.86 (2.19 build 2190-1 → 2860-1). It used actual, distinct County sandbox and legacy Survival saves created through normal mobile actions, with the real service worker update and explicit Save & update game. The County checkpoint retained 2 carried meals, 2 locker meals and June trust; Survival retained 3 carried meals and 1 bottle. Both resumed offline independently. This verifies the observed browser migration path, not physical iPhone downloads or every possible older checkpoint.

## 2.87 · The Rare Scent

- A rare deterministic rural infected subtype uses the existing bounded blood-scent behavior with a somewhat longer outdoor downwind reach and a more cautious investigation pace. It depends on the infected’s actual persisted home sector, excludes the starting town, retains closed-wall, rain-cover, wrapped-wound, wind and coarse-observation guards, and uses a subtle muted ochre coat rather than a combat marker. Ordinary attacks, existing starting patrols and legacy modes are unchanged.

## 2.88 · Quiet Country

- First discovery of an unnamed rural sector now creates a deterministic two-, three- or four-infected roster rather than four everywhere. Named districts, the starting town and all older saved patrol ledgers preserve their original four slots. Each new roster is saved alongside the original corpse/patrol/refill ledger, so routes do not reroll on reload and dead infected are not silently removed.

## 2.89 · A Chosen Objective

- An ordinary player-directed county June supply run may use the original suggested objective or explicitly seek meals, clean water, or dressings. The same actual carried ration cost and authoritative ordinary-run amount/time rules apply; switching or cancelling the objective does not spend anything. Actual departure is still confirmed and physical/danger/availability guards remain. Legacy and automatic community routines keep their prior behavior.

## 2.90 · Scarce Medicine

- New ordinary county medical supply runs now draw from a separate finite twelve-dressing route reserve. The existing explicit objective quote shows the remaining reserve and caps expected delivery; the real return deducts only the delivered amount, including any porch bonus within that cap. Exhausted ordinary medical routes cannot waste a player or morning ration; physical searched caches and their existing logistics retain independent stock. Old saves do not retroactively lose supplies or invent past usage, and any pre-update in-flight route completes under its old rules. Legacy, ordinary food/water and actual cache collection are unchanged.

## 2.91 · Medical Route Ledger

- After June has been helped, the county diner’s People tab directly opens the existing Supply board. It reports the current finite ordinary medical route reserve and explicit exhaustion status, and can open the existing ledger filtered to actually known dressings in searched stock. No new stock is invented or remotely collected, and selecting a filter does not advance time or change the existing routine priority.

## 2.92 · A Finite Pantry

- New ordinary county meal-scavenging runs draw from a separate finite 36-meal route reserve, with actual capped delivery and no wasted ration if exhausted. The renewable spring route, actual crops and searched caches retain their independent rules. The existing Supply board displays real food and medical route reserves, exhaustion and known-meal/dressing ledger links. Older saves and pre-update in-flight trips keep their already promised resources, and legacy mode remains unchanged.

## 2.93 · Another Way Home

- When a county morning supply objective is exhausted, June now checks another genuinely unmet locker priority or a basic food/water shortage before spending a spare ration. The same ordinary route capacity and existing time/cost rules apply, including the renewable spring. She keeps the ration if no viable shortage remains, never spends it on the exhausted route, and does not override an ongoing trip. Manual objectives, normal morning decisions and legacy mode are unchanged.

## 2.94 · Roots of Tomorrow

- The county Field tab now offers Garden outlook when the Red Pine tray exists; the Supply board also links it. It reads the actual saved crop, next stage, remaining stages, original ripe expiry and possible earliest (immediate stage watering) or rain-only harvest time. It uses existing intervals and the daily rain event, never adds stock or advances the clock. Remote checks are read-only; actual kitchen work still requires a quiet Red Pine diner.

## 2.95 · Worn in Place

- The four original town interiors receive distinct worn floor materials, matte wall-cutaway caps, flush skirting and low entrance mats using existing licensed textures and original static geometry. The diner tile and relay concrete replace their flat floors; the clinic and garage materials remain distinct. The small fixed additions use the existing mesh and make no changes to collision, pathfinding, stock or procedural randomness.

## 2.96 · Choose Your World

- The title screen explains the differences between the main full County sandbox, classic town Survival, practice drills and the original voiced Story without renaming their established actions. Each available County/Survival Continue shows its own saved day and time, and Story is explicitly a separate checkpoint. Visual and accessible descriptions preserve the existing mode selection and separate saves.

## 2.97 · A First Water Project

- The county Field plan now shows actual carried metal/fuse progress toward the Red Pine rain filter, with a direct marked garage walk when safe and provisioned, or direct access to the existing filter upgrade when the necessary materials are carried at the diner. It does not reveal unsearched stock, move the survivor automatically or spend anything before the existing upgrade is accepted. Once fitted, it reports the real collection schedule.

- Verified on the real headless mobile WebGL client: an unmodified new County save took actual pantry supplies, armed the chair leg, sent June on an ordinary food route, physically walked to the garage and back with scrap/fuse and three finite drawer tools, fitted the filter, planted cress, collected four bottles across two rain events, reached Day 3 at 02:00 with full health, two locker meals, two locker bottles and two ripe portions, then resumed offline with the same supplies and crop deadline. Reproduce with `test-a-first-water-project-browser.cjs`; this is a browser playtest, not a physical iPhone performance measurement.

## 2.98 · Rest with Reserves

- When the player is physically safe at Red Pine, has an actual hunger or thirst need and no corresponding carried food/water, the alarm can explicitly consume one spare shared locker meal or bottle before sleep. It applies the same breakfast and work reserves as planned restocking, explains when stock is protected, and deducts only the real consumed provision. Other shelters, normal pack consumption and explicit locker transfers remain unchanged.

- The Field plan also prioritizes the rain filter when the actual materials are carried at a safe diner, rather than suggesting another outing.

## 2.99 · The Next Rain

- After fitting the Red Pine filter, the county Field tab and Supply board offer a read-only Water outlook. It shows the actual next scheduled rain, current filter capacity, shared clean water and expected clean/raw/runoff amounts from the same existing collector quote. It never creates or transfers supplies; changing the filter or storage changes the actual outcome. A direct water station action is available only at a quiet Red Pine diner. The first Field plan also summarizes the current filter yield once fitted.

- Consolidated the garden and water outlook declarations in the existing survival-clock module so the main runtime stays within its established 800 KB script budget. No budget increase or new runtime dependency.

## 3.00 · Community Foundations

- Consolidated 24 original timed community resource functions (June trips, breakfast/stock forecasts, rain/filter treatment, crop stages and resource history) into the existing survival-clock module. The retained and moved declaration ASTs and original source bytes are verified by `tools/toolchain/verify-community-resource-extraction.mjs`; source maps also verify these gameplay anchors. This reduces the emitted main script from 796,136 to 788,482 bytes, without raising the 800 KB budget, adding a runtime dependency or changing behavior, saves, resources or time. The existing survival module grows correspondingly; this is a modularity change, not a device-speed claim.

## 3.01 · The Supply Desk

- The county Supply board separates actual Stock & outlook from Morning priority in the existing mobile tab shell, with a stable Back dock. Shared meals, water and dressings stay visible; known meals, water and dressings have direct ledger filters, while current finite route reserves and a conditional next rain/garden snapshot stay in the stock view. The existing morning assignment rules and legacy board remain unchanged.

## 3.02 · A Shared Decision

- Explicit county locker withdrawals stay immediate unless taking the actual items would worsen an upcoming community breakfast shortage or a specifically selected optional work reserve. In that case, the single or batch action presents a current-stock quote showing the amount left and actual projected shortfall before any transfer. The survivor may cancel or take the provision anyway; no hidden trust penalty, invented stock or automatic withholding. Default optional stock without a chosen reserve, ordinary spare withdrawals, stores and legacy behavior remain unchanged.

## 3.03 · Muddy Footfalls

- Real player footstep contacts on wet natural county ground now leave subtle alternating boot sole impressions. They are transient visual-only marks, capped at 18, limited to eight on reduced graphics, and clear after twelve game minutes/seconds, after a long time jump or a different survivor. Roads, dry ground and roofed interiors do not create them. No saved footprint tracking, new sound, AI cue, random draws or movement changes.

## 3.04 · Steady County Camera

- The County isometric camera follows actual player movement with a small frame-time-based easing, strictly bounded to 0.28 m of render-only lag. It settles on stop and snaps for new survivors, menus, view changes and large position changes, keeping the survivor close to the existing screen position. The third-person and legacy cameras, joystick/world movement, collision, save state and targeting remain unchanged. This is a local rendering refinement, not a physical-device performance claim.

## 3.05 · The Road After Dawn

- County players retain direct access to Field plan after Day 2. It now prioritizes real missing carried provisions in a known shared locker, imminent crop spoilage, a filter unable to handle the next rain, other ripe produce and currently projected breakfast shortages after immediate safety and personal needs. Guarded shortcuts open the existing local menus; they do not harvest, clean, transfer or assign anything automatically, and the player can ignore the suggestions.

## 3.06 · Field Foundations

- Moved 27 exact original declaration functions for the Field plan, marked local walks, pack goals, known supply ledger, shared locker and supply board into a dedicated field-planning source bundle. It is versioned and validated with the existing atomic offline update and startup guards; exact retained and extracted declaration ASTs, source hashes and mapping anchors are recorded. Existing actions, resource ownership and saves are unchanged, with no new third-party dependency. The main emitted runtime falls from 796,099 to 760,682 bytes; the new 36,162-byte field bundle is included in the same atomic offline install. This is modularity and established-budget headroom, not a device-speed claim.

## 3.07 · Room at the Table

- The County invitations for Len, Dee, Rhea, Noel and Inez now show actual existing berth, travel ETA and a conditional comparison of shared breakfast needs and shortages at the first scheduled breakfast at or after arrival. The current stock/arrival forecast is read-only; no resident or food is created or reserved until the player explicitly confirms. Len and Dee retain their existing one-step invitation dialog, and the three rare specialists use a dedicated confirmation preview; legacy behavior is unchanged. A current shortage does not prevent recruitment; the existing actual morning routine and consequences remain unchanged.


## 3.08 · Underbrush

- County field scrub now has original folded broad-leaf silhouettes in muted olive tones, replacing bright solid low-poly bush shapes in the same deterministic decorative slots. The round and thicket meshes retain the previous 44/132 triangle allowance, with no new draw call, random draw, collision, loot, gathering or legacy-world change.


## 3.09 · The Essentials

- The County Field plan offers guarded direct condition, carried meal/water, edible fresh-food, known supply and existing sleep/alarm actions when those actual immediate needs take priority, including inside Red Pine. Eat and drink use the same actual one-unit pack consumption and return to the updated plan; nothing happens automatically. Red Pine’s arrived-resident count now includes Noel and Inez consistently with the Community action.


## 3.10 · Seasonal Earth

- The existing fictional County calendar gradually changes outdoor natural-ground and tagged broad-leaf colours across the year, including the original scrub, using bounded interpolated monthly palettes. The same actual ground geometry, texture, weather, clock, roads, actors, interiors, evergreen pines, collision and saves remain unchanged. This is a visual seasonal tone, not a new snowfall or plant-growth simulation.


## 3.11 · Water for the Table

- County manual garden operations now recheck the actual quiet Red Pine location and the original tray/crop record. The hose uses the real shared breakfast and explicit work reserve snapshot. A protected withdrawal requires an explicit decision after showing the current and resulting shortages, but the final clean bottle is never available to the hose. Direct spare irrigation, one-unit water accounting, original crop stages and legacy behavior are unchanged.


## 3.12 · Three Mornings

- County water and supply boards offer a conditional three-breakfast clean-water outlook using actual current shared bottles, remaining filter capacity, existing scheduled rain and the current/arriving resident roster. Compare the unchanged filter with cleaning once now (real 30-minute duration; any rain during cleaning uses old capacity). The view deliberately excludes future returns, work, personal withdrawals, raw treatment and departures. It does not move supplies, spend time or assign work; safe local access opens the existing water station.


## 3.13 · Feed the Community

- County players can opt into the Next breakfast morning priority instead of the existing fixed stock targets. After the actual morning care and work, June recalculates the next scheduled roster and real still-edible shared food; she takes one genuinely surplus locker ration above the actual table, explicit water work reserve and original last-ration floor. Urgent available medical supplies remain first, then the largest viable genuine breakfast shortage. If no route or spare ration exists she keeps the stock. The existing finite ordinary routes, 90-minute journey, once-daily permission, legacy and other priorities are unchanged. The supply board previews current conditional choices without dispatching.


## 3.14 · Meals Ahead

- County breakfast and Supply boards offer a three-breakfast conditional food outlook. The projection consumes a virtual copy of each real shared shelf/chilled portion once in the actual expiry order, includes only already-ripe garden portions enabled for breakfast, and uses the existing finite scheduled refrigeration duration and sealed stocks. It excludes private food, future harvests, deliveries, new power and withdrawals. No actual food or time is spent.


## 3.15 · Find Cover

- County Field plan now prioritizes actual outdoor cold strain as well as darkness/fatigue and opens a short list of the nearest known roofed shelters. Red Pine and genuinely recorded private/regional refuges only, with direct distances and recorded opening condition. Local options mark existing physical approach guides; remote options open the original county route quote, never move the survivor automatically. Recorded shelter state is not a safety or warmth guarantee.


## 3.16 · At the Locker

- When urgently hungry or thirsty at a physically safe Red Pine and without the corresponding ready carried provision, the County Field plan offers one explicit shared meal or bottle directly, without a separate inventory transfer. The real locker stock, current need and existing protected breakfast/work reserve quote are rechecked; worsening a shortage requires explicit confirmation. One provision is consumed with the established 65-point need relief and actual intake accounting. No time, personal inventory or stock changes until the player chooses.

For an extended genuine mobile regression, run `test-first-week-browser.cjs`. It uses ordinary UI and joystick actions from a fresh County save through the real first three-day resource setup, then repeated crops, finite meal and renewable water routes, actual alarms and filter service through Day 7. It verifies the serialized crop, locker, equipment and route records on offline resume; no fixture writes or auto-granted supplies.


## 3.17 · Worn Threads

- Nearby County infected clothing uses restrained irregular weathered surface marks instead of the original protruding rectangular patches. Four original occupation tones remain distinct; marks conform to the existing animated bones with fewer vertices and triangles. Explicit mesh-cache separation preserves legacy and distant actors. No changed collision, attack, movement, pose, loot or save state.


## 3.18 · What to Plant

- County empty garden trays offer a conditional crop comparison for cress, pea shoots and lettuce: actual stage intervals, ripe portions, full shared meals, earliest watering and existing scheduled rain-only harvest dates. The same garden outlook is available remotely without planting; local explicit choices use the original plant action, no automatic water, seeds or food.


## 3.19 · Roadside Memories

- The existing County Survivor meetings journal now also records actual local roadside conversations with ordinary rotating visitors, including Len and Dee. The last spoken game-clock and completed-deal snapshot are saved only after physical contact; earlier confirmed deals without dates remain historical records without invented timing. Existing rare contact records remain in the same list. Review the recorded district route without exposing any current whereabouts, visitor schedules or unknown people.


## 3.20 · Leave a Way Back

- County walking quotes offer an optional read-only out-and-back budget for a selected outbound pace, a chosen 0–120 minute ordinary-effort stop, and a normal return to the Four Corners road arrival. Actual existing travel rates drive the arrival/return hunger, thirst and fatigue estimates, time and current carried provisions; severe thresholds are highlighted. No assumed loot, automatic consumption, return guarantee or gameplay changes.


## 3.21 · Weathered Roofs

- Intact County packing shed, forester cabin and boathouse roofs gain original subtle tapered oxidation/moss surface streaks on their existing pitched roof planes. The fixed material palette and weather-scuffed shapes use 42 flat triangles per roof, no new textures or collision and no changes to cutaway, damaged or restored roofs.


## 3.22 · Before Nightfall

- County Field plan reviews the established Red Pine watch, reinforced fence and actual diner entrance ahead of the existing 22:00 pressure check. Recorded grounds, completed duties and conditional wear use the real night projection. An exhausted watch or broken entrance becomes a local priority after immediate personal needs; remote review cannot repair or assign anything. Existing local watch actions require a quiet diner, and the return options only open or mark the real route.


## 3.23 · Give Space

- A physically nearby, visible, alarmed County roadside visitor offers a restrained contextual Give space interaction rather than an unexplained unavailable conversation. Five actual game minutes of patient waiting are possible only when nearby and the observed local threat has eased; danger and stale actions are rejected. Needs, visiting routines and the existing conversation rules remain authoritative. Nothing creates trust, resources or a meeting record until the player actually speaks or trades.


## 3.24 · Critical Needs

- The County critical hunger/thirst HUD shortcut goes directly to the actionable Field plan instead of the generic condition tab. Active bleeding, imminent wrap expiry and fever keep priority. Critical needs precede stable nonbleeding wounds; immediate danger still blocks quiet actions. The original explicit provision actions and stock/reserve guards do all actual consumption. When injured without dressings, the condition plan can open the real known-dressings ledger without revealing unexplored supplies.


## 3.25 · Out of View

- County rendering retains conservative exact Float32 bounds for the four original Four Corners business meshes and reuses the proven shader clip-plane check independently in direct and reflection passes. Offscreen static roofs and facades are not submitted to WebGL; all existing cutaways, geometry, collision, saves and legacy/story rendering remain unchanged. This reduces actual submitted vertices at outlying districts without making a physical-phone FPS claim.


## 3.26 · Ready to Play

- The initial ABSENT screen displays real deferred game-file progress while startup runs. If the full core cannot open its menu, the still-present startup panel offers an explicit refresh and identifies failed game files when available. Existing build-mismatch, WebGL and actual game screens retain precedence; no save is read, replaced or cleared by the startup progress or retry panel.


## 3.27 · Inventory Foundations

- The original item ownership, finite storage, gear/pack actions and food-clock declarations now live in their own local versioned inventory runtime. Existing gameplay, saved ownership, defaults and core declaration order are unchanged. Exact AST/declaration/source-map and atomic service-worker guards verify the extraction; missing or mixed inventory files fail closed before save access. The extraction moves 46,658 bytes of original declarations; the emitted core shrinks from 779,074 to 733,585 bytes, with the moved code in its own local bundle, not deleted. This gives the maintainable mobile core additional headroom without adding a dependency.


## 3.28 · County Frustum

- The streamed County renderer retains actual Float32 bounds for loaded surface cells, including the original bounded foliage movement margin. Existing cell eligibility is unchanged; a further conservative shader-exact clip test skips only cell submissions entirely outside the direct or reflected view. This changes no world layout, collision, generation, save, indoor or legacy rendering. Any vertex savings are measured by actual render submission, not represented as a physical iPhone FPS claim.


## 3.29 · Shared Experience

- County survivors can now learn existing gardening, handwork or cookery practice from arrived Len, Noel or Inez at their actual local workspaces. A resident must be physically nearby, fed, hydrated and finished with the day’s duties in a quiet location. A voluntary thirty-minute lesson adds one existing practice point at most once per subject per day, with current familiarity preview and saved last lesson. Needs and world time remain real; an interruption yields no expertise, stock, free work or extra supplies.


## 3.30 · Pack Light

- County Field plan now displays actual overloaded carrying capacity and an existing larger carried backpack when one can reduce it. Before a routine outing, heavy load becomes a clear priority, with guarded direct Pack review, actual backpack comparison and safe local locker storage. Essential personal and urgent base needs remain higher priority. Nothing is automatically moved, discarded or equipped.


## 3.31 · Check Your Kit

- Field plan shows the actual equipped tool’s remaining condition. Review every carried tool together by wear, load and slot, including broken tools. Explicitly choose a different usable item without losing the old one or changing time, weight, stock or wear. The comparison never automatically replaces equipment and is unavailable under immediate danger.


## 3.32 · Grounded Lives

- County outdoor and town rendering now assigns the four existing ground-contact shadow slots to the nearest actually rendered living actors, including residents, roadside survivors and Penny. Distant or culled actors and defeated infected no longer take priority over visible companions. The player’s original separate shadow, terrain geometry, gameplay, saves and legacy/underground rendering stay unchanged, with no additional draw calls or shader work.


## 3.33 · A Safe Invitation

- After a completed roadside deal with Len or Dee, the County conversation now explains when inviting them is unavailable rather than silently hiding the option. Nearby danger, a moved or alarmed contact, the unfitted spare cot and the existing return cooldown remain distinct. No invitation, arrival, extra resources or trust is granted until the original safe local invitation is explicitly confirmed.


## 3.34 · Someone on the Way

- The County Field plan now lists actual accepted residents still travelling, their expected arrival time and first scheduled breakfast, even while away from Red Pine. At the quiet diner, review the original arrival alarm directly. Immediate personal needs, unsafe surroundings, and critical base conditions remain higher priority. No unknown visitor, position, food, time or arrival is created by this preview.


## 3.35 · A Roof Is Not a Lock

- At the actual Red Pine diner, the County Field plan now distinguishes an unfitted entrance from an established watch. It shows the exact remaining carried-material and game-time requirements of the existing watch and door projects, and the fact that a fitted door starts open. An explicit protected local shortcut reviews the original perimeter menu without building or spending anything automatically. Immediate safety and survival needs retain priority.


## 3.36 · Count Every Breakfast

- The local County Field plan now shows the next scheduled shared breakfast and exactly how many expected meals and clean bottles are currently covered, including actual fresh food still edible at the scheduled time. Existing shortage priorities directly open the established breakfast forecast. Personal pack resources, future returns, crops and rain are not counted as current shared stock; no food is transferred, eaten or reserved by opening the report.
- A real fed idle morning recorded as “Rested” now makes Len eligible to teach when he is physically nearby, safe and not on duty, even if the garden tray is not built. Other lesson conditions, the exact 30-minute cost and daily practice cap remain unchanged. Old or absent shift records do not invent a completed duty.


## 3.37 · Field Tailoring

- The nearby County survivor’s trouser pockets, flap and knee wear now follow the original curved thigh surface with tapered low-profile cloth geometry rather than chunky protruding boxes. The saved clothing grime, original body rig, equipment, movement, collision, distant and other actor models remain unchanged. No additional texture, asset request or draw pass is required.


## 3.38 · Nearby Choices

- When physically overlapping interactions are present in a quiet County location, Pack → Field offers a short list of the current default and actual reachable alternatives, such as the diner entrance versus the diner, a shelter versus its local fixture, or a nearby resident and ground bundle. The field HUD and combat controls keep their original defaults. Each explicit choice rechecks its current proximity, availability and existing interaction guard. Reviewing the list never moves the survivor or collects anything.


## 3.39 · Before You Loot

- Searched County town cupboards, house furniture, county fixtures and bodies now show actual pack capacity and the projected ordinary-supply load before you take anything. Heavy scrap counts twice; equipment remains separate. The original Take all preview also rechecks actual current pack load and capacity before committing to prevent stale weight decisions. No automatic transfer, discard, ownership or save change.


## 3.40 · Search What Is Here

- The optional quiet County nearby-interaction menu also exposes the actual reachable local supply point, county fixture, house furniture or crate when another eligible overlapping action is the field default. Every search starts through the original physical search system with its actual costs, proximity, interruption and inventory rules. No search marker, remote loot or automatic collection is added.


## 3.41 · Shelter Foundations

- Isolate the existing rest, grounds duties, watch and entrance security into a version-checked shelter runtime. Exact original declaration and retained-core AST proof, no changes to quantities, time, collision, survival rules or existing saves. The offline installer and startup reject mismatched shelter versions rather than risk loading an inconsistent save.


## 3.42 · Materials for Home

- Optional quiet Red Pine Field plan budget combines the exact unfinished rain filter, watch and entrance projects without spending their shared ingredients twice. Separately shows actual carried, shared locker and other recorded materials, plus the load of carrying all missing material. Review the existing locker or filtered supply ledger without collecting, reserving or building anything automatically.


## 3.43 · Red Pine Counter

- Replace the starting diner’s generic block counter and register with a worn laminate bevelled worktop, recessed cupboards, handles, brushed rim and angled register. Actual supplies remain on the original worktop elevation and ownership; no collision, extra draw pass, asset download, or new interactable furniture. The static visual also applies to the shared original town presentation.


## 3.44 · Salvage With Purpose

- The combined Red Pine materials budget can now be reviewed away from an actually recorded or established starting base, to decide how much salvage to carry before returning. Remote review uses saved known stock and the exact current pack, with no remote transfer, construction, hidden supply revelation or safety guarantee. Local shared locker action remains strictly local.


## 3.45 · Worn Webbing

- Replace the near County survivor’s thick rectangular hoodie shoulder straps with tapered woven strips following the actual torso and pack. Same existing triangle budget, rig, gear ownership and wear, distant and other actor geometry. The oilskin and unladen survivor retain their original mesh.


## 3.46 · Field Headwear

- Nearby County cosmetic baseball caps have a curved, tapered brim, and the actual worn wool cap has a rolled knitted edge instead of a baseball visor. The original selected colours, clothing effects, head rig, distant rendering and no-cap option remain unchanged. Both use the original triangle budget.


## 3.47 · Route Foundations

- Isolate the exact existing local walk, county approach, supply bearing and outing declarations into an independently versioned route runtime. Original route costs, markers, actual movement and save behavior remain unchanged. Startup and offline cache reject a mixed route bundle before loading a checkpoint.


## 3.48 · Mend What Holds

- The existing Red Pine safety forecast now includes a read-only material and time budget for current wear of installed watch, fence and entrance. The original finite work hammer alternative counts only actual remaining condition. No unbuilt project, future pressure or resident work is assumed. Local original repair actions remain guarded; the optional known scrap ledger is a review, not an automatic collection.


## 3.49 · The Diner Door

- The existing fitted Red Pine entrance now has individual weathered boards, inset iron rails, rivets, hinge hardware and a shaped handle; a broken leaf has irregular remnant boards. Original closed/open interaction, actual collision and sight, installed costs and wear are unchanged. Existing textures are reused with bounded geometry and no extra asset requests.


## 3.50 · Before the Road

- Local Field plan and County outing review now surface actual health, carried dressings, held tool wear and pack load alongside existing provisions and time. The optional filtered known dressing ledger helps an unprepared survivor choose supplies before departure. The review neither predicts combat nor changes equipment, movement, supplies or the actual travel rules.


## 3.51 · Shut Behind You

- Local County Field plan retains the actual status of the fitted Red Pine entrance after construction: open, shut or broken, remaining impacts and occupied threshold. When physically in reach and quiet, one optional shortcut reviews the existing actual door menu. Nothing opens, closes or repairs the entrance without the original explicit action.


## 3.52 · Bring Enough Home

- The actual next Red Pine breakfast coverage remains visible in the County Field plan when away collecting, from recorded resident schedule and existing shared food/water. Shortage shortcuts open the existing filtered known supply ledger, not the remote locker. Carried food, undiscovered stock, future rain and expected trips are not counted as present shared resources.


## 3.53 · Focused Field Plan

- The phone Field plan separates current priority actions and optional choices into Next actions and More actions, with Back and Resume fixed. All existing actions and guards remain available, while the actual report can use more of the screen. No survival rules, ownership or save behavior change.


## 3.54 · Home Approach

- A local marked return that actually ends at the known shut diner entrance now describes that specific physical obstruction instead of a generic blocked-access hint. The route remains partial until the existing door is opened explicitly; other blocked paths retain their original generic warning. No remote door operation, hidden enemy information or movement change.


## 3.55 · Share the Surplus

- When an actual local breakfast shortage has eligible carried supplies, the Field plan now offers a guarded direct review of the existing breakfast basket. It retains current pack minimums and actual fresh-food rules. The original explicit sharing action commits the exact quoted resources; a shared basket is not automatically consumed or transferred by opening the plan.


## 3.56 · Wake Before Thirst

- The actual home alarm can offer an optional whole-minute wake before the existing urgent personal hunger or thirst threshold, using the original per-minute rest costs and existing shelter/time guards. The original fixed alarms remain available. Nothing is automatically eaten, drunk or changed by this review.


## 3.57 · Growing at Home

- Known Red Pine gardens now appear in the Field plan with actual tray state, carried material when unbuilt, stored crop stage, original expiry and existing earliest versus scheduled-rain-only outlook. Quiet local players can use the original kitchen garden; remote players can review the current recorded outlook without transferring or changing anything. Future harvest is never counted toward present stock.


## 3.58 · Garden Shoots

- The existing Red Pine tray now renders cress and pea shoots as small curved stems with two-tone ridged leaves rather than cuboid foliage. A wet first stage has small sprouts, mature cress stays low versus taller pea shoots, and partial actual harvest leaves fewer visible clusters. The county-only authored geometry stays inside the tray and below the previous mature cube triangle budget; crop timing, supply counts, collision and legacy rendering are unchanged.


## 3.59 · Garden to Table

- The Field plan compares actual stored garden growth with the next scheduled resident breakfast. It distinguishes already ripe portions from conditional scheduled-rain or earlier watering estimates and warns when the crop would not be ready or would expire. The actual current table shortage and existing sharing policy remain authoritative; local players can directly review the original explicit garden breakfast option.


## 3.60 · Find the Crate

- At a non-town county district, the existing amber crate has a default compass bearing when no higher-priority waypoint is active. The county map can mark a reachable local approach using the original collision-aware route grid, preferring the free side when a nearby contact could mask the crate interaction (or falling back to the compass). It never exposes supplies before a search or promises safety. The actual crate must still be reached and searched, and old waypoints, district changes and offline saves retain their original guards.


## 3.61 · Finite Fittings

- Each already searched, empty Fir Street kitchen cupboard has one optional fictional loose-fittings salvage opportunity, using a real carried usable crowbar or hammer, one tool condition and twenty game minutes for one scrap. Actual safe physical reach and an explicit quote are required; an installed cooking station is protected and the existing storage and collision remain intact. The opportunity persists as used and never refreshes.


## 3.62 · Salvage Leads

- The existing home materials budget can show optional fitting salvage at previously searched, recorded empty cupboards, with actual carried tool condition and work time. These potential materials are explicitly separate from currently owned or loose recorded scrap. Local players may mark the original house approach; remote players can review records but cannot collect at a distance.


## 3.63 · Clear the Doorway

- Red Pine’s fitted door now distinguishes the player standing in the original threshold or swing arc from another actual obstruction. The original open/close collision guard remains identical; the other obstruction is described generically, without a position or identity. The local Field plan uses the real intended opening or closing sweep.


## 3.64 · Short Rest Preparation

- Ordinary secure county shelter short-rest previews now include the existing explicit carried meal/water preparation options, including when a real current need blocks the selected rest. The same 15, 30 or 60-minute interval is reviewed again after preparation. A remote, damaged, open or threatened room cannot consume supplies through a stale preview; no shared or automatic provisions are used.


## 3.65 · Irrigation Kit

- The Field plan garden card reports actual irrigation-only bucket catch, carried watering-can contents and glove condition, and the existing hose/filter status. Local players may review original guarded garden-water actions directly; remote players only see records. Irrigation water is never counted as clean drinking water or resident breakfast stock.


## 3.66 · Behind Closed Walls

- Ordinary county refuge rest and fitted road-cot sleep respect the already secured walls: a nearby unaware infected fully outside and occluded by the building is not, by itself, a rest interruption. Active pursuit, visible danger, an interior infected, investigating patrols, bodies at openings, damaged roofs, open doors/hatches and insufficient needs still block rest. The actual time, costs, patrol refresh and risk are unchanged.


## 3.67 · Road Alarms

- A secure county refuge now offers optional precise short-rest or fitted-cot alarms for already recorded community/weather events (breakfast, night check, rain, garden timer, June return and accepted arrivals) within the original 60-minute short-rest or six-hour cot limits. Existing fixed rest choices stay available; the original needs, shelter, clock and patrol rules remain unchanged.


## 3.68 · District Landmarks

- In a current county district, the mobile Field plan now lists the already mapped local amber crate and mapped building entrance with actual distance, recorded status and existing waypoint state. Quiet players can use the original contact-clear crate guide or building review directly; an unknown building is still unknown until physically entered. No unsearched supplies or hostile locations are disclosed.


## 3.69 · Clear the County

- County door and side hatch menus now distinguish your own position from another physical obstruction. Both still use the original exact threshold/swing checks, including stale action revalidation, and reveal no identity or hidden position.


## 3.70 · Refuge Readout

- The phone Field plan reads the actual local county refuge roof, door, hatch, and 30-minute rest gate. A secured room can allow short rest even when general work remains blocked; the plan no longer instructs a player to leave purely for that distinction. The original local shelter menu remains the only route to committing rest.


## 3.71 · One Minute More

- A known community or weather event less than one game minute away now offers the original minimum one-minute short rest instead of disappearing from the alarm list. Other recorded events retain their exact interval and existing limits. The confirmation identifies included recorded events and rounds only the displayed duration. It advances the actual world clock; needs and all shelter checks still apply.


## 3.72 · Break Contact

- When actual pursuit blocks county travel, the road dialog now offers an optional compass bearing to the current mapped district road arrival point, explains current action versus pursuit, and provides a way back to the map. It does not move the survivor, pass time, change any enemy or reveal a safe route. The original live travel guard still applies.


## 3.73 · Weathered Thresholds

- County shelter door leaves and closed side hatches show low-poly latch plates, fasteners and actual saved wear marks on both visible faces. Open doors retain the same wear on their real swung leaf; hardware follows the existing door geometry. No new collision, supplies, state or repair behavior is introduced.


## 3.74 · Quiet Bearings

- The unrequested amber-crate discovery bearing remains visible on district roads, but steps out of the way beside the actual door or hatch, inside a county building, and during active pursuit. Explicit waypoints remain available. The compass badge now fits long names and actual distance within the phone viewport, rather than drawing text over the arrow or extending outside its background.


## 3.75 · Pressure at a Glance

- The existing compact phone HUD now briefly distinguishes actual pursuit from finishing a current action, using the exact existing road/action guard. Status disappears when clear. The route denial mirrors the same conditions; no enemy markers, locations, counts or additional threat knowledge are revealed, and no combat or pursuit rules change.


## 3.76 · Refuge in Pack

- Inside an actual county building, the mobile Pack → Field tab now includes the current refuge and an explicit shortcut to its existing shelter menu, even when the world interaction button is occupied by nearby storage. No remote shelter action or danger exception is introduced. The existing local rest, repair and provision guards still decide what is possible.


## 3.77 · After the Rest

- Every actual county short rest records one bounded local summary of real body needs and stamina before/after, recorded event times that were crossed, and genuine new resident breakfast results when applicable. It is separate from fitted-cot sleep history and never assumes a scheduled event succeeded. The original rest timing, costs, patrols, and explicit confirmation remain unchanged.


## 3.78 · Compact Field

- The phone Pack Field tab now combines the actual local refuge status and remembered return distance into a compact, mixed-case readout rather than two tall explanatory cards. Existing refuge and route actions, exact distances, warning conditions, stable tabs and Resume remain unchanged.


## 3.79 · Home Alarm Minute

- The county home alarm now keeps known community, crop or rain events visible when less than one game minute away, using the original explicit minimum one-minute rest. Other intervals, the eight-hour cap, actual shelter/needs checks and clock integration remain unchanged. Classic survival and story retain their previous alarm behavior.


## 3.80 · When the Ledger Is Empty

- The urgent Field plan now opens the relevant clean-water or meal ledger rather than an unrelated total. If that ledger has no recorded units, the local Four Corners map offers nearby unsearched public landmarks and unvisited street approaches as possible inspections. This does not expose any unseen item, promise supplies or guarantee safety; the original physical movement and search are still required.


## 3.81 · Nearby in Reach

- When two or more actual quiet nearby interactions overlap, the phone HUD shows a compact optional count button beside the unchanged primary action. It opens the existing guarded Nearby choices menu directly and disappears when there is only one action or nearby danger. No actor markers or remote actions are added; the original Pack Field route remains available.


## 3.82 · Roadside Finds

- The bus-stop lunch bag and driver’s bag have small original soft-sided environment props. Before the actual search, the bags are closed and no unseen supplies are shown; after the original search, only the actual recorded tins, clean bottles or dressing remaining are rendered beside the open bag. Removing an item removes its visual representation. No new collision, stock, or search mechanics.


## 3.83 · Maintenance Landmark

- The real surface maintenance cover is now marked as a neutral local map landmark in Four Corners and can be chosen as an original physical walking guide. It is listed among unknown inspections until actually checked; no unseen supplies or safe access are claimed. Existing finite cover search and local danger checks are unchanged. The README title is version-neutral so the complete release history can stay current.


## 3.84 · Leave the Spare

- At the actual maintenance recess, choose the original direct search or **Inspect and sort** for the same 15-minute search. The latter leaves the discovered finite salvage at the cover so you can take the scrap or fuse separately, see the actual load first, and return for the remainder. The recorded supply ledger and checked map landmark track only what's really left. Older checked covers remain empty; no duplicate material, remote collection or safety bypass.


## 3.85 · Pack a Choice

- In searched town containers, county fixtures and Fir Street supplies with **Take all supplies**, open **Choose amounts instead** to sort a custom ordinary-supply basket. Choose exact quantities across food, water, materials and dressings, review projected pack load and confirm once. Remaining supplies stay at their actual source; cancelling spends nothing. The original one-at-a-time and all-supplies actions still work, and changing stock, pack load, position or safety invalidates an old choice.


## 3.86 · Field Sorting

- The same exact finite basket now opens directly from **Sort supplies** at mixed or multiple ordinary finds in the existing town, Fir Street and county fixture menus. Add and remove controls keep the same position as quantities change, and the explicit final confirmation spans the action area. The service recess also renders the actual recorded leftover scrap and fuse on a small cloth beside the original cover; empty and unsearched covers display no supplies.


## 3.87 · Clear Feet

- In isometric county view, the existing town building cutaway also checks whether the actual survivor's lower silhouette is projected behind a physical roof edge. This fixes a narrow blind strip at the maintenance cover and comparable building corners, while keeping distant or opposite-facing roofs intact. Third-person and legacy view logic, world geometry, collision, line-of-sight and stock are unchanged.


## 3.88 · Before the Rain

- The mobile Field plan now distinguishes **current clean stock** from conditional upcoming rain. When a genuinely secured, quiet Red Pine survivor has a fitted filter, no personal or shared clean water, food carried, low projected needs and a rain that could leave a bottle above the existing breakfast and work reserves, it offers the original rain/shorter home alarm and water outlook instead of reflexively suggesting another supply trip. It neither advances time nor grants, reserves or assumes future water; urgent needs, unsafe shelter, exhausted capacity and competing reserves retain their original priorities.


## 3.89 · A Working Collector

- A fitted Red Pine filter has original rounded salvaged-drum art, rolled rims, bands, scuffed paint, bent copper feed and an outlet instead of a rectangular block. The actual remaining filter capacity changes the visible cartridge's grime, with a clogged housing at zero. The original optional expanded catchment adds a matching second drum; the untreated reserve remains separate. No fake water level, hidden locker stock, collision, rain timing or filter rules have changed.


## 3.90 · Beyond the Town

- An empty filtered supply ledger now also offers **Unsearched mapped county buildings**. The actual known map names are sorted by direct distance and show only an unvisited or unfinished search record. Review the original building brief, local entrance or timed county route without assuming hidden loot or safety. Fully searched buildings are excluded from this inspection list; their actual remaining stock still belongs in the ordinary ledger. Reading or reviewing never moves the player, spends time or creates resources.


## 3.91 · Room for Rain

- An installed but unexpanded Red Pine collector has an optional **Review catchment upgrade** in the Field and water outlook menus. See the actual three-scrap/one-fuse budget, pack/locker/recorded sources, added load, remaining filter capacity and whether the original 45-minute job would finish before the scheduled rain. Rain during the job uses the old rate; a clogged filter does not become clean. The review opens the existing physical water station or known ledger and cannot remotely collect or build anything.


## 3.92 · Replant at Dawn

- Fixed a real resident-gardening bug revealed in the Day 7 survival playtest. When the last ripe garden portions were eaten at breakfast, the tray was replaced, but Len's gardening job still referenced the old, detached tray. A fully fed, assigned gardener now sees the actual post-breakfast tray and can plant dry cress as already intended. He uses only one original job that morning; no automatic watering, extra food, extra work, or retroactive breakfast occurs. Rest, maintenance, watch, reserve and missed-meal rules remain intact.


## 3.93 · Their Morning

- The mobile Field plan now distinguishes the next forecast table from the residents' **last actual recorded breakfast and duty**. See who was fed, hydrated, how many incomplete breakfasts are recorded, and the real completed job or absence of a completed job. A current-day departure appears only from its actual recorded outcome. This works while exploring, without implying a resident's current whereabouts, inventing new stock, or changing assignments. The original shift notes have a direct back-to-plan shortcut.


## 3.94 · In Your Hands

- Hardened physical ownership in the original one-item town loot, Fir Street furniture, shared locker and county crate actions. A stale button cannot move supplies from a different or replaced container, pick the same finite original find twice, store into a now-full fixture, or take items from a remote location. County single-item field access retains the original stealth search pressure check rather than inventing a wider danger exclusion; the shared locker retains its existing quiet local work guard. Actual furniture revisions update only after a successful move. Legacy workflows remain unchanged.


## 3.95 · Before the Watch Falls

- The Red Pine perimeter review distinguishes the minimum original watch repair needed to retain one condition level at tonight's currently projected check from the full installed-perimeter repair budget. If carried scrap is missing, it also shows already-recorded empty Fir Street cupboards eligible for one finite loose fitting, with the actual carried tool and wear. A quiet local survivor can mark an original house approach, never salvage remotely. Forecasted pressure, repairs, future duties and safety are not guaranteed.


## 3.96 · The Soil Clock

- Fixed an important planning ambiguity revealed by the genuine fourth-cress playtest: today's rain may arrive while the soil is still wet and therefore cannot start another stage. The Field and garden outlook now explain the actual order of the next rain and soil check, including the original same-minute stage-before-rain rule and the final wet stage. When local, quiet and affordable, review the original soil or rain alarm directly. No forecast harvest or irrigation is granted; the original timing and water rules remain unchanged.


## 3.97 · Keep the Alarm

- When explicitly eating or drinking before a fixed Red Pine or Fir Street alarm, retain the selected wake time and immediately recalculate the actual cost and available sleep action. Needs-based alarms instead return to the recalculated choices, since food or water changes their target. The shared locker still protects breakfast and work reserves. No provision is consumed automatically, no sleep occurs during preparation, and remote, changed-clock, or dangerous actions remain guarded.


## 3.98 · One Ripe Portion

- The local garden and Field plan quote exactly what one actual ripe portion would do to hunger, thirst, remaining crop and the current projected shared breakfast. If there are no carried or locker clean bottles, show the earliest recorded filtered-rain or water-delivery opportunity, or a conditional ordinary spring run paid with a real carried/shared meal. Compare actual needs limits before and after eating, without assuming safety, future stock or a completed trip. The existing local garden and ordinary supply actions remain independent and explicit.


## 3.99 · Break of Footfall

- Infected feet now make a short original spatial scuff when the existing wind-up actually commits into a lunge. Covered floors, paths, dry and wet natural ground and glass use distinct procedural envelopes through the same spatial attenuation, wall muffling and effects-level controls. This is an audio-only county cue: no new markers, enemy detections, changes to lunge timing or damage, calls to the gameplay random stream, or effects while muted. The legacy modes remain unchanged.


## 4.00 · Tracks in the Rain

- A nearby infected whose actual foot contact is visible on wet natural ground now leaves a short-lived irregular scuffed sole impression. It shares the existing transient mud-mesh limit and the exact same vertex budget as an ordinary boot print, fades and expires with the original trace clock, and is never saved. No hidden infected tracking, HUD markers, new AI observation, extra noise or random draw. Roads, dry ground, interiors and legacy modes retain their existing behavior.


## 4.01 · Water Beyond the Road

- Coldwater's original out-and-back budget now distinguishes its daily untreated spring stock from clean drinking water and the current Red Pine filter capacity. The existing road-return estimate is extended by the original fifteen-minute treatment and, if currently clogged, thirty-minute cleaning. It warns about potentially severe needs before drinking, scheduled rain using filter capacity, and additional real local walking and danger. No raw bottle, future collection, treatment or safety is granted by reviewing the plan.


## 4.02 · Water at the Stove

- A fitted, active Fir Street or secure road kitchen can now prepare one actual carried untreated portion using twenty game minutes of its existing finite stove heat. A local guarded confirmation shows the real raw and clean counts and elapsed time; it rejects a moved portion, changed clock, unsafe access or insufficient active heat. Existing filters and Red Pine electric kettle are unchanged. This is a fictional game recipe, not real-world water-treatment guidance.


## 4.03 · Another Way In

- The local amber-crate map and Field plan now offer an explicit choice of actual reachable approach sides, with distances from the original grid path and known glass avoidance. The original preferred approach remains the default; exact chosen side is recorded through the existing crate bearing and rechecked if conditions change. This is an optional route choice, not a hidden infected tracker or safety forecast. Physical movement, finite crate access and pursuit rules remain unchanged.


## 4.04 · Stay Awake

- Inside the quiet diner behind an actual shut, intact entrance, choose a bounded awake wait of up to one hour. The world and ordinary deprivation, persistent shortage strain and fatigue advance even when under-supplied needs block sleep. The confirmation previews actual needs and near scheduled rain, returns, garden or breakfast events; no stamina refill, sleep record, new protection, or automatic provision. Each wait rechecks local safety and refreshes the original patrol ledger. The player can choose to endure scarcity rather than be forced into a risky outing just to pass time.


## 4.05 · What Is Left

- Red Pine now displays small weathered tins and clean capped bottles on the existing booth table edges using only actual sealed meals and water in the shared locker. Empty stock leaves empty space; each transfer and breakfast changes the display. The native geometry is bounded to three samples per item in full graphics and two in reduced graphics, with separate fresh shelf, pantry and pack ownership. No new collisions, loot, saved art records, or hidden stock.


## 4.06 · Carrying the Weight

- Actual high fatigue, thirst and persistent food/water shortage strain now appear in the survivor's understated relaxed posture: slight stoop, lowered head and less energetic stepping when standing or walking. The same original rig and geometry are used, with the layer smoothly reduced by crouching, sprinting, reaching, guarding and active combat. No change to movement, collision, reach, stamina, needs or save data. Healthy and legacy poses retain their original appearance.


## 4.07 · Two Stops

- June's manual supply objective can now choose a slower balanced two-stop route: one actual carried ration pays for a 135-minute Orchard and Coldwater run returning one sealed meal and one clean bottle to the shared locker. It uses the same finite ordinary food-route reserve, renewable spring route and one-run-per-day limit. The smaller combined return has no porch bonus or roadside handoff; the original single-objective and automated morning routes are unchanged. The actual return and scheduled trip persist with the existing save.


## 4.08 · Recovery Outlook

- The Condition tab now explains persistent food/water shortage strain separately from the immediately changed hunger/thirst bars. Compare sixty, 120 or 240 game minutes of awake and rest recovery using the original strain integration, including a hypothetical use of an actual carried meal or bottle. The needs-only stamina cap is distinguished from the current actual multi-condition cap. A review neither consumes a provision nor starts a rest, and the original sleep limit remains authoritative.


## 4.09 · One Loose Fitting

- Once the actual Red Pine pantry has been inspected and emptied of its ordinary supplies and individual gear, a quiet survivor can recover one loose fitting for one scrap. The guarded review charges twenty game minutes and one actual condition from a carried hammer or crowbar, just like the existing Fir Street fitting. It is a new one-time material opportunity, not refreshed ordinary loot. The cabinet remains usable and the completed salvage flag persists. No remote collection or forced tool use.


## 4.10 · Tomorrow’s Watch

- Len's existing duty conversation now compares the next breakfast and duty-night watch loss with and without one conditional completed guard. It uses the current recorded fence, body pressure, weather projection and watch condition, and shows the minimum carried scrap needed to retain one level under either case. The next shared table and rest rota are visible; changing an assignment never grants breakfast, completes work, or assumes a future repair. Garden duty remains the explicit alternative.


## 4.11 · Last Light

- Len now visibly takes an evening lookout only after actually eating, drinking and completing the current day's perimeter duty. He follows the existing clear doorway route, holds inside a latched door, looks around at the post and returns to his usual spot. This is an original visual continuation of the recorded shift, not extra detection, guard pressure or a new simulation. Morning work, other residents and legacy stories are unchanged.


## 4.12 · Watch the Hours

- A quiet survivor inside the actual shut Red Pine diner can now explicitly choose two or four hours awake, or a recorded event up to four hours ahead, with the original need-cost and shortage preview. The longer action repeats the ordinary awake clock, grace reduction and patrol refresh in blocks no longer than an hour, checking the actual entrance and local danger after every block. An interrupted wait reports time elapsed and returns to the world. It never heals or restores stamina, pays rations or bypasses the original sleep requirements. The existing short choices remain.


## 4.13 · Known Fittings

- The already searched and fully emptied Blackwater garage parts bench now offers one finite loose fitting for one scrap, with the same actual twenty-minute and one carried tool-condition review as the pantry and Fir Street. The cabinet remains usable. All known unworked pantry/garage and Fir Street fittings appear in the existing base material and watch reviews, and in the rain catchment material review. A local mark uses the existing visible walking guide; the records never create ordinary stock or promise a safe trip.


## 4.14 · Kitchen Clock

- Red Pine has a small original bevelled mechanical wall clock with twelve marks and moving hands tied to the actual county minutes (including long waits, sleep and reload), plus a weathered notice board once June's shared base is established. Both sit against the existing interior wall and add no collision, supplies, power use or HUD marker. Reduced graphics retain the readable clock face with fewer rim segments and omit the optional paper detail.


## 4.15 · Garden or Guard

- The existing Len duty conversation now puts a conditional garden alternative beside the next watch comparison. The tray estimate advances only recorded stage cuts and scheduled rain, then deducts eligible shared garden portions using the actual current table. It identifies a possible planting, captured irrigation, spare shared water, crop preservation or waiting job and distinguishes current drinking stock from predicted irrigation catch. A full breakfast and any rest rota still govern whether Len can work; future clean rain, delivery, manual care or other duties are not assumed. No selection or material is spent by the review.


## 4.16 · Cautious Walk

- A marked Four Corners walk can now be set to an optional cautious guide from the town map. The same half-metre collision grid avoids a small planning buffer around only currently rendered, directly visible nearby infected. A player already inside a buffer can leave it; a blocked destination shows its real reachable approach. The guide can warn when visible danger has moved across its near path and ask for a map recheck. It never reveals hidden patrols, displays enemy markers, moves the survivor automatically or guarantees safety. Ordinary guides are unchanged, and only the chosen guide mode (not actor locations) is saved.


## 4.17 · Next at Home

- The diner Rest tab now shows the next actual recorded rain, garden, resident arrival/return, breakfast or perimeter event at a glance, including simultaneous events and the true remaining time. When within the existing four-hour awake limit and the entrance is actually shut and quiet, its single Review next event button opens the original guarded consequence confirmation directly. It never advances time on selection, bypasses sleep/needs, or skips hourly patrol checks. Later and blocked events stay informational, and all existing rest controls remain.


## 4.18 · Keep it Running

- The existing Len discussion now includes the original maintenance assignment alongside garden, guard and rest. Its read-only check shows the actual current upkeep priority, current filter capacity and the known scheduled rain before next breakfast. If that rain would make cleaning due, the conditional job reflects the original priority and explains that earlier rain still uses the old filter. Selection changes only the existing single assignment; a full breakfast, actual rest rota and real current safety/stock still determine the work. No supplies, clean water or guard completion are granted by the review.


## 4.19 · One Watering

- When the actual quiet diner tray is dry, the carried watering can is empty and the fitted bucket holds captured rain, one new explicit action fills one irrigation portion and immediately waters the tray after the original five-minute fill cost. It uses no clean drinking bottle. If scheduled rain or another original event waters or changes the tray during those five minutes, the transferred portion stays in the actual can. The original separate fill and watering options, ownership, time and safety checks remain.


## 4.20 · Shared Dispatch

- The original manual June supply and two-stop routes can now be deliberately paid directly from the actual shared locker without taking a ration into your personal pack first. Choose the real shared meal or bottle, select the original objective, then review the exact current breakfast/work reserve and projected shortage before confirming the one-ration payment. This is equivalent to the existing explicit take-and-give process, using the same finite route reserves, one daily trip, clock, relationship and return; automated morning runs still leave their original last-ration floor intact. No pack supplies or future returns are changed by previewing.


## 4.21 · Completed Shift

- A real completed same-day Len perimeter shift remains authoritative when you select his next breakfast assignment later that day. Its existing night-pressure credit and evening lookout do not vanish merely because tomorrow is garden, rest or maintenance. No uncompleted work is granted: a current matching recorded guard day, actual fed/hydrated completed work and resident presence are required for the reassigned case. Departure or reinvitation clears that old guard record; the next day still requires actual work. Older active-guard save behavior remains compatible. The duty conversation explains this distinction.


## 4.22 · Lighter Light

- The existing full-detail outdoor character vertex lighting now normalizes finite Float32 surface normals using direct square-and-root arithmetic in JavaScript double precision. This retains the same mesh positions, lighting direction, reduced/roofed gates and effectively identical Float32 colours. A local actual-browser CPU replay compares the original calculation with the new one; this is not a measured physical-phone FPS claim.


## 4.23 · Rest in Reach

- The county diner Rest tab now gives its existing next-event review a full-width first action, rather than letting the two-column buttons fall under the fixed footer on a phone. The next event, four personal condition cards and last sleep summary are compact, with other rest options below. This is a display-order and layout improvement only; the same guarded action, time preview, ordinary sleep limits, actual resources and original dock remain.


## 4.24 · Weathered Watch

- Red Pine's existing improvised watch now appears as reclaimed, clipped wood slats with worn metal supports, fasteners and shallow grain detail. Each actual remaining watch condition contributes precisely one intact slat; bare posts remain when the watch is exhausted. Reduced graphics keep the textured original silhouette without optional fine geometry. This does not change the collision, watch condition, protection, material cost or world random sequence.


## 4.25 · Red Pine Module

- Fifty existing diner, garden, resident community and morning-maintenance declarations moved byte-for-byte from the large native core into the already loaded shelter runtime. No gameplay, interaction, state, save format, asset or new runtime dependency changes. The build verifies exact declaration source, single ownership and source-map locations, with the extraction report and reproducible verifier in the existing toolchain. This gives the central core more headroom for future work.


## 4.26 · Before the Fitting

- The existing home material, perimeter and catchment reviews now distinguish already inspected occupied cupboards, individual gear still in an inspected pantry/garage bench, fittings already recovered, and fitted cooking stations that are not eligible. An occupied recorded cabinet can be marked via the original local guide, but it is not counted as available scrap and no new fitting is created. Unknown/unsearched places remain unknown. This explains why legitimate material leads can disappear after actual work.


## 4.27 · Irrigation Calendar

- The original crop comparison now offers a practical third timing estimate: recorded rain plus the actual carried watering can and fitted bucket's current and future captured irrigation. It models the original crop-stage-before-rain order and the five-minute fill, including keeping a portion in the can if rain waters the tray during a fill. No clean drinking bottles, shared reserves, resident work, new gear or future stock are assumed. The existing earliest and rain-only estimates remain. Nothing is planted or watered in the review.


## 4.28 · Pack for the Build

- Current home projects, installed repair needs and the optional rain catchment can now explicitly suggest their real carried scrap/fuse requirements to the existing editable pack goals. The confirmation shows each existing target and the proposed minimum, actual carried amount and weight estimate. Higher material goals and all food/water/medical goals stay unchanged. A stale project or target requires a fresh review. This is planning only: nothing is collected, reserved, discarded or built by setting a goal.


## 4.29 · Pocket Field Plan

- The Pack's Field tab now offers a compact view of the existing real field plan: the current priority, personal condition and carried provisions, local danger, and the recorded shared breakfast/watch/garden summary. Its original Next actions and More actions stay available with exactly the same guarded callbacks. Switch to the full plan for the detailed cards at any time; no advice is executed automatically, and nothing changes in the world when switching views.


## 4.30 · Listen at the Door

- Inside the fitted shut Red Pine entrance, the door review can report a recent actual audible exterior footstep or movement. It uses the original sound attenuation and short-lived local event rather than nearby hidden actors. It works with sound muted, expires, resets on door changes or reload, does not identify or count infected, and never guarantees safety. The existing open/close actions and sound/AI rules remain unchanged.


## 4.31 · Town Collection

- June's existing collection board can now request a finite ordinary item from an actually searched Four Corners cupboard, two scrap at most or five units of other supplies. One spare shared ration pays for the existing one-run-per-day system. A recorded pickup moves only remaining stock, a lowered fitted garage shutter blocks collection, and observed local danger can cancel the pickup. Only the existing exterior courier is visible near the stop; no unseen enemy or path tracking, no new fittings or equipment, and no extra generated resources. The collection notebook records the exact local source, amount and handoff/delivery.


## 4.32 · Salvaged Drums

- Near/full-quality fitted Red Pine rain collectors now use an original CC0 photo-scanned weathered plastic drum by Jorge Camacho from [Poly Haven](https://polyhaven.com/a/Barrel_02), simplified to 420 triangles from 2,688 and face-colored from the verified original diffuse image. The actual existing collector footprint, pipe, upgrade count, filter wear, resource rules and reduced/remote procedural fallback remain unchanged. The model is offline and its fitted static vertices are cached.


## 4.33 · Courier Rations

- The existing town cupboard, county fixture and inspected trunk collection quotes share one live ration review. It shows actual stock before and after paying, keeps the last ration protected, and labels an explicit reserved payment if it increases the current projected breakfast or work-reserve shortfall. If stock, the table or work reserve changes before departure, the quote refreshes. The actual notebook distinguishes reviewed reserved payment from a genuine spare ration; no source supply or original pickup timing is changed.


## 4.34 · Logistics Module

- Original finite county/town/trunk collections, explicit ordinary supply dispatch, visible courier actor and collection notebook declarations now live in the existing shelter runtime. Their complete declaration bytes, original trip timing, payment, ownership, AI and save behavior are preserved. This shrinks the monolithic core without adding a new runtime download or changing player choices. The extraction verifier records the exact original declaration hashes and source map locations.


## 4.35 · Pocket Provisions

- The existing critical-needs HUD shortcut opens the compact field brief by default, retaining its original guarded provision actions and the full field plan switch. At a quiet local Red Pine diner, if a relevant need has no carried provision, the brief now names only current known shared stock, inspected pantry stock or its unsearched status, actual fresh shared items and actual ripe garden portions. Remote/unsafe/unopened stock and future rain or crops are not treated as available. No supply or time changes while reviewing.


## 4.36 · Shortage Pressure

- County saves can explicitly choose Standard (the exact original default), Harsh (stronger stamina and movement consequences during actual depletion/shortage strain), or Accessible (less restrictive shortage effects). The menu compares the actual current stamina maximum and movement factor, including existing wounds/cold. Changes require a quiet covered place, persist per save, reduce stamina only if needed and never refill it. Original need rates, health, resource economy, injury/cold behavior, action costs and legacy saves remain unchanged.


## 4.37 · Town Shelter Audio

- The original roof footprint of the four Four Corners buildings now also changes the existing rain and wind ambience. Red Pine's actual fitted shut entrance and the garage's actual lowered shutter admit less sound than open entrances; outside or beyond the original roof bounds restores normal ambience. Existing county rooms, houses, spatial effects, sound mix and all weather, AI, resources and safety rules remain unchanged.


## 4.38 · Borrowed Tools

- A trusted June can explicitly collect the one actual known empty unworked garage fitting by borrowing a usable carried crowbar or hammer. The original twenty-minute work and one condition cost are applied only at successful pickup, with the same one-scrap fitting flag as personal salvage. One live reviewed spare shared ration pays, the actual tool leaves pack/equipment while away, and blocked shutter, actual danger or a changed fitting prevents salvage. The identical tool returns to the existing diner pantry, with its condition recorded in the collection notebook; no auto-equip or duplicate tool. An orphaned saved loan is returned as the actual existing tool, never reconstructed. No unsearched resources or new fittings are generated.


## 4.39 · Courier Tool Record

- The Pack's Field tab and supply ledger now show the actual currently loaned fitting tool, its known condition and recorded return, with no invented route or enemy tracking. Once the same tool is returned to the physical pantry, the review points to that existing location and offers the normal pantry interaction only if locally accessible and quiet. An unopened pantry's unrelated supplies remain unknown, and an existing inspected pantry never duplicates the returned tool in the ledger. No automatic collection or remote transfer.
