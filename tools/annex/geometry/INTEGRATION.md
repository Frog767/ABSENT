# Annex geometry, actual Bezier.js and Earcut

Copy runtime annex-geometry-v1.js + ANNEX_GEOMETRY_NOTICES.txt to vendor,
load after the existing annex-layout-v1.js and cache runtime JS/notices in
new SW revision. Source tools include generate-annex-geometry.mjs,
annex-geometry-package.json, annex-geometry-package-lock.json, and
verify-annex-geometry.cjs. No third-party dependencies at runtime.

Actual Bezier.js four authored cubic curves generate the continuous
weathered ochre floor guidance band from entry toward Pump Controls,
through the only northern passage into that room. Output contains 48
center points and 94 triangles, width 15cm. Painted flat line (not a
physical pipe), no collision change and no encounter/cache obstruction.
Actual Earcut triangulates a 10-point concave deck outline with original
four-point exposed-floor inspection opening. 14 triangles. The hole is
a decorative exposure of the existing flat floor below, not a physical
pit; collision remains entirely the authored base map. Style: old olive
utility coating. Both mesh groups are upward-facing, color baked;
vertices are local annex grid x,z plus height over floor in METRES.
Each grid unit is 2m. Geometry is intentionally NOT normalized.

In annex buildCell, convert every mesh triangle to existing engine world
primitive calls. Example:
    const mesh=ABSENTAnnexGeometry[kind]
    const verts=mesh.v.map(([gx,gz,h])=>{
      const [x,z]=ABSENTAnnexUtil.world(annexOrigin,gx,gz)
      return [x,floorTop+h,z]
    })
    // send triangle verts indexed by face[0..2] with RGB face[3]
    // to existing triangle/vertex builder; follow its coordinate ordering
    // and color packing convention. Height is 0.015 for deck and
    // 0.025m for paint; adjust actual floorTop to topmost rendered floor
    // if needed so both overlays don't z-fight.
Use only during new annex scene build, not original county or cellar.
Render deck under route; neither changes any collision/loot data.
Do not pass these unnormalized grid meshes through a generic normalized
prop helper without coordinate conversion. No extra dynamic draw calls
are required if batched into existing annex cell mesh.
Optionally draw centerline on explored minimap, clipping at unexplored cells,
but not required because actual render geometry incorporates Bezier data.

Validation:
    node verify-annex-geometry.cjs vendor/annex-layout-v1.js vendor/annex-geometry-v1.js
Checks all face indices/colors, upward normal, vertex/triangle clearance,
curve continuity, widths and cache separation, sample spacing, area,
exposed hole and concave outer boundary with 4,788 point samples.
Source generation run twice matched byte for byte. 5,731-byte native output,
SHA256 d08d0c65bd0bf3a4d0a5b00eeb0832beeae034a8fd9acdcf5cf275a91b0ca184.
Earcut relative deviation 1.8451438002744828e-16.
To regenerate copy annex-geometry-package.json/lock to package.json/lock,
npm ci --ignore-scripts --no-audit --no-fund; run:
    node generate-annex-geometry.mjs annex-layout-v1.js annex-geometry-v1.js
Then validate as above. No upstream code redistributed, no spend.
