# ABSENT 0.3 · Last Stop

A short, standalone third-person survival mystery with optional isometric view. The rain has just started in Blackwater County. Your sister has seen a truck that disappeared after your father’s funeral.

[Play ABSENT](https://frog767.github.io/ABSENT/)

## Play

Keep the voices folder beside index.html. Open index.html in a modern desktop browser with WebGL enabled. All assets are included. No build, installation or network connection is required. On phones, opening a hosted copy in the browser is preferable to a file preview.

Drag the lower-left joystick in the direction you want to travel. Push farther to speed up and let go to stop. Use the lower-right buttons to interact, sneak or call out. Guide or Map draws a dotted route for you to follow manually. Enter through the amber threshold and use the highlighted action. Drag on the scenery with a second finger or mouse to look around. Q and R rotate the camera. Press V or use Controls & settings to change view. Arrow keys or WASD move relative to the camera. E interacts, M opens the map, C changes pace, Space calls out and Escape opens the pack. Keep quiet to avoid drawing attention. The pack contains dressings, the choice review and settings.

A new story replaces one browser-local save. Changing browser, URL or device may separate progress. Storage for local files depends on browser settings. Story mode returns you to the diner after a loss. Survival passes the pack to one successor before a final loss. After chapter one, return to the diner to choose a shelter role. Explore the clinic and powered relay for an optional clue.

## Last Stop

Continue an existing 0.2 save in the same browser or play through The Second Shift. Once the diner has a shelter role, talk to June there again. Choose **Stay until dusk** to move the clock forward. Follow the eastern road and listen carefully at the bus. Your earlier choices affect what you hear. There are three possible outcomes, and you can keep exploring afterwards.

The map shows your position in blue and the next destination in amber. If the rain slows down your device, lower the graphics setting in the pack to skip the reflection pass.

## GitHub Pages

Upload the extracted files to the root of the chosen repository, keeping index.html at the top level. Select the branch and root folder as the Pages publishing source. The game uses no credentials, external services or paid assets.

## Development

The single HTML entry point contains styles, procedural geometry, GLSL shaders, narrative state, movement, sound and input. Run `node test.cjs` from this folder for eight story combinations, travel, reload, shelter, death and all three Last Stop outcomes. The test harness simulates pointer input and stubs browser, speech and rendering APIs. Test in real browsers before a public release, especially mobile Safari, small-screen controls, WebGL availability, storage, sound and performance.

ROADMAP.md tracks the full 73 selections. This prototype covers two short chapters around a crossroads and a bus turnout. The infected encounter uses evasion and a shove. The cast uses 29 bundled MP3s generated with Kokoro-82M v1.0 through kokoro-onnx. June, Ellis, Dad and Nora have voiced lines. Replay and mute are available in dialogue. Device speech is a fallback if a clip cannot play. Narration and player choices remain text. No account, cloud save, multiplayer or external reporting is active.
