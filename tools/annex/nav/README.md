# Maintenance Annex route hints — Recast Navigation
Actual offline WASM build of the Recast/Detour navmesh from the original
ABSENT annex layout, exact 2m cells and current authored wall bounds.
The existing collision is authoritative and unchanged. Blocked tiles are
omitted from the floor geometry entirely; no cross-wall off-mesh links.

## Reproduce
This isolated developer tool needs Node 24 and pinned npm packages only.
Copy package.json, package-lock.json, build-annex-nav.mjs,
verify-annex-nav.cjs, RECAST_ANNEX_NOTICES.txt; supply the existing
vendor/annex-layout-v1.js (unchanged SHA b1ae952bc13bdc63141f6ef932a6c360602c95ec64287c3cb3040a5022bc3f4b).
Then:
    npm ci --ignore-scripts --no-audit --no-fund
    node build-annex-nav.mjs annex-layout-v1.js annex-nav-v1.js RECAST_ANNEX_REPORT.json
    node verify-annex-nav.cjs annex-layout-v1.js annex-nav-v1.js
No network is required after npm installation. Output and report were
both byte-identical across two successful builds.
The native output is 17,898 bytes. The build constructs 150 correctly
upward-facing floor triangles at real world scale, actual Recast navmesh
with 162 detail triangles, then actual Detour queries for each passable
cell center to each of the four existing cache positions. Recast erodes
0.4m conservatively, versus current .18m square collision margin. After
quantization, all 1,625 segments avoid every .180001m-expanded blocked
cell rectangle analytically. Actual existing collision helper checked
166,903 sample points; independent native world-origin verification
checked 208,377 additional samples. No partial path or endpoint snapping
accepted. Entry routes 11.676m, 15.576m, 7.266m, 18.841m.

## Runtime
Copy only annex-nav-v1.js and RECAST_ANNEX_NOTICES.txt into vendor. Add
native JS to HTML before inline code and service worker precache (+2
entries, bump cache version). Keep WASM/npm source out of phone runtime.
The existing authored annex, all collisions and original cache IDs stay
unchanged; no NPC navigation or movement changes. Any future map edit
requires regenerating hints and validating against new source hash.

Native shape:
    ABSENTAnnexNav.routes[cellIndex][cacheIndex] // flat [x,y,x,y,...]
    ABSENTAnnexNav.cacheIds // order of actual ABSENTAnnex.scatter
Each route begins *implicitly* at its passable cell center. A path ends
exactly at the existing cache scatter point; coordinates are local grid
units. Omit route if current cell is not passable or target cache has
already been salvaged. Entry cell index is 66. To reconstruct:
    const i=ABSENTAnnexUtil.index(annexOrigin,...g.p)
    const t=ABSENTAnnexNav.cacheIds.indexOf(targetCacheId)
    const a=ABSENTAnnexNav.routes[i]?.[t]
    const pts=a?[[i%ABSENTAnnex.width+.5,Math.floor(i/ABSENTAnnex.width)+.5]]:[]
    if(a)for(let j=0;j<a.length;j+=2)pts.push([a[j],a[j+1]])
    const worldPts=pts.map(p=>ABSENTAnnexUtil.world(annexOrigin,...p))
This is optional route guidance, not autopilot. Display from the current
cell center only; never use the hint to move the player. Player actual
position may differ from center. Restrict UI to already revealed map
cells (clip segments at unexplored cell boundaries, not only endpoints)
or display only the next direction when the selected cache is known,
so hidden rooms/loot remain discovery rewards. Never reveal undiscovered
cache coordinates merely because a route exists. Route availability
should depend on actual player knowledge and persistent one-time cache
ledger. If all caches are looted, omit guidance entirely.

The build intentionally uses Recast's nonzero detailSampleDist=6;
setting zero caused an out-of-bounds WASM error in first local trial.
Final configuration successfully builds and queries deterministically.
