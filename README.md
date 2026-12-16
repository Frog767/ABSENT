# ABSENT 0.2 · The Second Shift

A short, standalone third-person survival mystery with optional isometric view. The rain has just started in Blackwater County. Your sister has seen a truck that disappeared after your father’s funeral.

## Play

Keep the voices folder beside index.html. Open index.html in a modern desktop browser with WebGL enabled. All assets are included. No build, installation or network connection is required. On phones, opening a hosted copy in the browser is preferable to a file preview.

Drag the lower-left joystick in the direction you want to travel. Push farther to speed up and let go to stop. Use the lower-right buttons to interact, sneak or call out. Guide or Map draws a dotted route for you to follow manually. Enter through the amber threshold and use the highlighted action. Drag on the scenery with a second finger or mouse to look around. Q and R rotate the camera. Press V or use Controls & settings to change view. Arrow keys or WASD move relative to the camera. E interacts, M opens the map, C changes pace, Space calls out and Escape opens the pack. Keep quiet to avoid drawing attention. The pack contains dressings, the choice review and settings.

A new story replaces one browser-local save. Changing browser, URL or device may separate progress. Storage for local files depends on browser settings. Story mode returns you to the diner after a loss. Survival passes the pack to one successor before a final loss. After the ending, return to the diner to choose a shelter role. Explore the clinic and powered relay for an optional clue.

## GitHub Pages

Upload the extracted files to the root of the chosen repository, keeping index.html at the top level. Select the branch and root folder as the Pages publishing source. The game uses no credentials, external services or paid assets.

## Development

The single HTML entry point contains styles, procedural geometry, GLSL shaders, narrative state, movement, sound and input. Run `node test.cjs` from this folder for eight story combinations, travel, reload, shelter and death tests. The test harness simulates pointer input and stubs browser, speech and rendering APIs. Test in real browsers before a public release, especially mobile Safari, small-screen controls, WebGL availability, storage, sound and performance.

ROADMAP.md tracks the full 73 selections. This prototype covers a single crossroads, a brief chapter and a small aftermath. The infected encounter uses evasion and a shove. The cast uses 13 bundled MP3s generated with Kokoro-82M v1.0 through kokoro-onnx. June uses af_heart, Ellis uses am_fenrir and Dad uses am_michael. Replay and mute are available in dialogue. Device speech is a fallback if a clip cannot play. Narration and player choices remain text. No account, cloud save, multiplayer or external reporting is active.
