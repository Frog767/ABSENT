# Maintenance Annex offline map pipeline

Files to copy:
- runtime vendor/annex-layout-v1.js, vendor/ANNEX_GENERATION_NOTICES.txt
- source vendor/annex.tmx, vendor/annex-swatches.png, vendor/annex-tiled.json
- source tools vendor/make-annex-tmx.py, vendor/generate-annex.mjs,
  vendor/annex-package.json, vendor/annex-package-lock.json
- verify-annex.cjs (root or tests/). Run:
  node verify-annex.cjs vendor/annex-layout-v1.js vendor/annex-tiled.json

Only native runtime JS and notices belong in service worker cache
(+2 entries/new version); do not load third-party packages or raw map
source on phones. Load JS before inline script, evaluate in Node test VM
alongside current assets. Runtime exports ABSENTAnnex and ABSENTAnnexUtil.

## Separate, explicit access, no changes to existing county/original cellar

The existing Fir Street cellar is at origin [-2432,2432], cell (-38,38).
Use an additional local scene at origin [-2368,2432], cell (-37,38)
only while the player deliberately enters Maintenance Annex from a
new interaction in the original cellar. This recommended reserved origin
is not encoded in the data; confirm no other active scene uses it.
Keep original cellar geometry, ladder/return coordinate and loot as-is.
The existing cellarSession already saves surface return and foes:
add separate annex flag and exact cellar return point, move to new origin
only after explicit action, retain original session. Existing cellar
state/foes should not be replaced by new patrols. Exit at annex entry,
restore exact cellar point, switch stream to original cellar; existing
ladder still returns to surface. Allow save/reload in both scenes and
preserve distinct piles/cache IDs. Death/succession clears session as
usual. Do not remove the current cellar or change existing map travel.

Native coordinate and collision helpers:

    const annexOrigin=[-2368,2432],d=ABSENTAnnex,u=ABSENTAnnexUtil
    const start=u.world(annexOrigin,d.entry.x,d.entry.y)
    // clear special-case before old cellar bounds (annex only):
    if(g.free?.cellarSession?.annex)return u.clear(annexOrigin,x,z)
    // special buildCell/stream branch at (-37,38) within annex session only.
    const [x,z]=u.world(annexOrigin,ix+.5,iy+.5)

Each tile is 2m. For every passable tile (layout "." or "D"), use its
actual WFC floor state:
0 dry => existing basementFloor model
1 cracked => basementCrackedFloor
2 damp => basementFloor with dark/cool tint or a small flat wet patch on it
3 rubble => basementCrackedFloor with dusty grade and tiny visual debris
   at edge, never alter movement or resource interaction.
Use floor base y=-.15 if intended walkY=0.0 and size=2.0; existing basement
floor normalized height .075×size=.15. Distinct states must really affect
displayed floor material; never let WFC mutate collision.
For solid/passable boundaries, place existing basementWall mesh (size
2.4, physical width2/depth.4) centered on the shared edge, nudged .20 into
solid if desired, rotated according to edge orientation. Keep walls
within authored blocked tiles; no wall geometry at D open passages.
For tile.blocks, solid cells can be rectangle [centerX,centerZ,1,1],
but u.clear handles authoritative layout and body radius margin.
Existing cellar walls/loot remain isolated. If foreground walls occlude,
use existing cutaway logic rather than creating invisible wall gaps.

## Real usage for all five requested tools

- Tiled: layout, entry, serviceEnd are actual Tiled export values;
  all 75 passable cells and four passages interconnected. Use for actual
  scene structure, not merely a bundled source file.
- WFC: floors controls four material states of every passable floor.
  All four actual generated patterns; no runtime dependency.
- D3-Delaunay: districts holds each passable tile's nearest authored
  seed's Voronoi sector; zones, zoneNeighbors are actual Delaunay
  partition. Use u.district(u.index(annexOrigin,...g.p))?.name for
  current district location heading. Use sector kind for matching loot
  categories beneath. Zone polygons may be drawn on minimap overlay.
- Poisson Disk Sampling: four actual sampled scatter positions, one
  per non-transit room, stable IDs and kinds. Place crate visual at
  u.world(origin,x,y). Check u.nearbyCaches(annexOrigin,...g.p) and
  use the returned cache.id for persistent one-time found ledger. Choose
  original sensible rewards by cache.kind (salvage/utility/cloth/tools).
  Do not populate duplicate fixed handwritten caches. All four points
  spaced ≥4.6m and safe away from walls, passage, entry.
  This helper filters proximity and visibility, preventing prompts
  through walls. Use one-time transaction/save; revisiting cannot
  replicate resources. Keep items/piles in original inventory system.
- ROT.js: fov actual precise shadowcasting masks (radius4 cells=8m)
  decoded by u.visible() and u.visibleCells(). Use mask to reveal
  explored cells in minimap/annex menu. Save explored cell IDs and
  update by OR/add of current cell visibility at movement/menu:

    const at=u.index(annexOrigin,...g.p)
    const visited=new Set(g.free.annexSeen||[])
    for(const i of u.visibleCells(at))visited.add(i)
    g.free.annexSeen=[...visited].sort((a,b)=>a-b)

  Show only explored cells and current player. u.nearbyCaches already
  uses the actual ROT FOV mask to prevent through-wall prompts.
  All four passages explicitly open, so mask geometry agrees with
  collision. If later adding dynamic doors, update visibility too.

Preview: annex-layout-preview.png (original authored/generated map).
Files verified independent of gameplay integration. Run current game
browser/playtest after integrating, including both cellar scenes,
explicit transition, return, cache interactions, no through walls,
persistence, old save compatibility and performance. The five sources
should count complete only after actual live use described above.

## Reproduction

1. Copy authoring source. A real Tiled CLI is required for editing/export.
   Actual Debian Tiled 1.11.90-1 used here. Source links + exact hashes
   in notices, no system installs. Extract .deb packages with dpkg-deb -x,
   run local Tiled with system Qt5 platform:
      export LD_LIBRARY_PATH="$PWD/tiled-debian/usr/lib/x86_64-linux-gnu:$PWD/tiled-debian/usr/lib"
      export QT_QPA_PLATFORM=offscreen
      tiled-debian/usr/bin/tiled --export-map json annex.tmx annex-tiled.json
   make-annex-tmx.py re-creates original TMX/swatches with Pillow if
   desired. Existing TMX is editable in Tiled.
2. Copy annex-package.json -> package.json and annex-package-lock.json ->
   package-lock.json; npm ci --ignore-scripts --no-audit --no-fund
3. node generate-annex.mjs annex-tiled.json annex-layout-v1.js
4. node verify-annex.cjs annex-layout-v1.js annex-tiled.json

Tiled export byte-identical on repeat, WFC, D3-Delaunay, Poisson, ROT
and native helper validation passed, duplicate generation identical output.
No runtime packages; output 6,537 bytes.
