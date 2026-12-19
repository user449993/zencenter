# Zen Center design

Zen Center uses a full-bleed lake print with warm paper, pine green ink and a vermilion sun. Keep the sky clear for the headline and start control. Portrait layouts center the text above the lake. Newsreader sets the wordmark and headings, with italic emphasis on “minute.” Controls and instructions use the system sans serif. The generated landscape, custom SVG marks and licensed fonts are served locally from `assets/`.

Give Start breathing its own space beside the lake. Center the outlined Surprise me button below the activity links so it clearly applies to the whole collection. Keep the boat visible beneath the controls. Below the lake, set the mood question and group headings in Newsreader on warm paper. Circular crops of the local wind, lake, birds and ocean prints accompany the plain activity links. A vermilion arrow marks each destination. A mood with a single link has a tap target that includes its illustration and heading. Leave room for new activities here without extending the header.

Every activity header pairs the Zen Center wordmark with a visible ← Back home link on the right. Keep activity shortcuts on the homepage.

Activity pages use the full viewport with the landscape shaded pine green behind light controls. The introduction disappears during a breathing session to leave the center of the screen for the cue.

An apricot circle expands and contracts around the breathing cue and timer with each inhale and exhale, staying still during holds. The default is one minute with five seconds in and five seconds out. Every homepage link to Breathe opens the ready screen. The settings gear sits beside the start button before and after each session. It stays hidden while running or paused. Text names each phase and the timer shows the time remaining. Reduced-motion mode keeps the drawing stationary. The cue, end control, and way home stay easy to find, with focus visible against both the pine green surface and the page frame.

Listen pairs twelve illustrated sound layers with six presets. Each woodblock-style print is a toggle. A checkmark and apricot outline identify selected sounds. Volume sliders enable their layer when adjusted. On phones the playback controls stay above the two-column gallery.

Draw sizes the canvas to the initial screen, then keeps its proportions so resizing preserves existing strokes. Draw opens with a butterfly made using the brush. The first stroke replaces this preview. Spring-driven strands follow each gesture in one of six colors. Mirror reflects across the center line and rotation repeats each stroke around the canvas center. Undo retains up to five changes, including clears. PNG exports include the dark ground and omit guides. The keyboard cursor fills in when marking is enabled.

## Wander

The boat mark in `assets/wander.svg` leads to `wander/journeys/`. Pair each journey’s title and a vermilion arrow with a wide local print on warm paper. The WebP prints in that directory are crops of the original canvases. Use a single link for the image, title and short invitation. The grid wraps to accommodate more journeys. Keep a Wander journeys link above each scene title and Back home in the header.

Still Waters keeps its direct URL at `wander/`. Local canvas paths in `wander/lake.js` echo the rider, pine silhouettes and vermilion sun of `assets/lake.webp`. Hills move more slowly than the shore, with reflections below and reeds close to the viewer. The title sits in the open sky and the controls on dark water. At dusk, lanterns flank each landmark and cast broken reflections on the water. Casting lifts the rod and sends the float out in an arc. Retrieval reverses the movement. The scene rests between actions. A still view and caption at each landmark replace continuous movement for reduced motion.

The Last Lantern uses original canvas paths in `wander/the-last-lantern/village.js`. The moon, mountain ridges, distant windows, roadside buildings and foreground grasses move at different rates. A vermilion scarf and a warm hand lantern distinguish the walker. A pale ring and a directional button name identify one reachable lantern, with the right one preferred at equal distances. Windows brighten, cats lift their heads and chimes swing as the walker approaches. The scene rests when movement stops. Reduced motion steps between captioned views, including the overlook.

Above the Clouds uses original canvas artwork in `wander/above-the-clouds/sky.js`. A striped vermilion balloon and wicker basket stand out against pale jade sky, cream clouds and snow-covered peaks. Distant ridges move slowly behind the floating islands. Nearby clouds pass faster. Each layer and each small motion completes a whole number of cycles before the opening sky returns. The matching `wander/journeys/clouds.webp` is a crop of the first frame.

The balloon eases into its altitude limits. Kites, birds and other balloons appear higher up. Waterfalls and bridges emerge below. Keep the arrows on either side of Pause, with wind and Return to sunrise below. Reduced motion replaces Pause with Next view and keeps altitude controls available.

Autumn Ride uses original canvas paths in `wander/autumn-ride/ride.js`. Vermilion maples and a low sun frame the cyclist against hazy ridges, tiled farmhouses and golden paddies. The hills recede slowly while rice, scattered leaves and foreground grasses pass closer to the rider. The river interrupts the grasses at each wooden bridge. The chooser print in `wander/journeys/autumn.webp` is a crop of the opening canvas.

Signed road distance turns the wheels and drives the pedals at half the wheel rate. The rider’s feet follow the crank through reversals. Bell marks appear at the handlebar even with sound off. Reduced motion keeps the marks still and steps between captioned landmarks.

Night Crossing frames the moonlit bay with fixed pine-green curtains, brass ties, a cup and a book on the sleeper carriage sill. The original canvas in `wander/night-crossing/train.js` supplies the crop in `wander/journeys/train.webp`. Ridges, distant roofs, lanterns and trackside signals pass at different rates. Broken bands of reflected light follow the shore. Both tunnels fade gradually into lamplit brickwork.

The sash lifts the rain-speckled glass. Sliding drops meet smaller beads and continue down the pane together. Keep the window button between the speed arrows and give Pause its own place beside the speaker. Pause freezes the sash as well as the landscape. In reduced motion the arrows step between views, the sash changes instantly and Pause disappears. Keep the still controls available during a pause. On short screens, scale the carriage to leave room below the sill for two lines of caption.

A Little Paper Boat uses original canvas paths in `wander/a-little-paper-boat/stream.js`. An ivory folded hull with a vermilion seal stands out against jade water. Layer hazy ridges and sunlit trees behind the banks, submerged pebbles beneath the wake and flowering branches above the stream. The chooser print in `wander/journeys/paper-boat.webp` is a crop of the opening canvas.

Project the boat, stones, drops and banks along the same stream. Start the sideways drift around each rock before the bow reaches it. Keep the steering offset through the loop. Reduced motion replaces the current with twelve described bends and turns Pause into Next view.

Beneath uses original canvas paths in `wander/beneath/sea.js`. An apricot jellyfish pulses beneath shafts of light. Its fine trailing filaments bend with each stroke. Layer distant shoals behind the kelp, vermilion fans along the reef and pale hanging lights in the cave. The chooser print in `wander/journeys/beneath.webp` is a crop of the opening canvas.

Keep the jellyfish between the title and controls at every depth. Limit the combined speed of both axes. Ease into each boundary while allowing movement along it. Distance from the jellyfish controls the glow of fish, rays and turtles. Keep the four touch arrows together and leave room for captions between the controls on short landscape screens. Reduced motion steps between twelve views at three depths and replaces Pause with Next view.

## Sound control

Use the speaker toggle in `wander/index.html` and `wander/lake.css` for optional sound. Place it beside the secondary controls. Show a speaker with a cross when off and sound waves when enabled. The icon reflects the visitor’s choice even while playback is paused. Use a native checkbox with an accessible name describing the sound, a tooltip, visible keyboard focus and a touch target of at least 44 × 44 CSS pixels. Follow [Sound preferences](PRODUCT.md#sound-preferences) for playback and storage.

## Audio provenance

Still Waters pairs Listen’s local River (`listen/audio/river.mp3`) and Soft wind (`listen/audio/wind.mp3`) loops for water and rustling reeds. Both loops are opt-in and use the CC0 sources below.

The Last Lantern uses Listen’s CC0 Crickets and Soft wind loops and an original eight-second chime loop in `wander/the-last-lantern/chimes.mp3`. The chimes are synthesized from decaying sine tones with detuned and inharmonic partials. They contain no external samples. Their volume rises near the eaves, bamboo and shrine.

Above the Clouds reuses Listen’s local Soft wind loop (`listen/audio/wind.mp3`, CC0, Nox_Sound). The flight starts silently even with a saved preference. Pause stops the wind without changing the preference.

Autumn Ride synthesizes its own audio locally in `wander/autumn-ride/ride.js` using Web Audio. Two low-pass filters soften the rolling sound of tyres on gravel. A short fade at each end keeps the loop quiet at the join. Short decaying pairs of low sine tones give the wooden boards a soft, hollow knock. Speed controls level and the rate of the knocks, with a crossfade at each bridge end. Both loops stop at rest. Two closely spaced tones and a higher partial form a single bell strike. These sounds use no recordings or external samples.

Night Crossing pairs Listen’s CC0 Light Rain (`listen/audio/rain-light.mp3`, soundrecorder7) and Soft wind (`listen/audio/wind.mp3`, Nox_Sound) with an original twelve-second loop in `wander/night-crossing/wheels.mp3`. The wheel track combines low-pass filtered noise with pairs of short, softened sine tones at about 71, 124 and 212 Hz. It contains no external samples. The sash blends all three levels. Tunnels soften the rain and wind, and the wheel level rises with speed.

A Little Paper Boat reuses Listen’s local River loop (`listen/audio/river.mp3`, bruno.auzet, [Freesound 730154](https://freesound.org/people/bruno.auzet/sounds/730154/), CC0). Its volume rises gently near the three drops. The boat has its own sound preference, independent of Still Waters.

Beneath uses an original 24-second loop in `wander/beneath/water.mp3`. Filtered noise swells beneath two slow tones centred on 80 and 120 Hz. Short rising sine tones make the bubbles. The loop contains no recordings or external samples.

Listen serves twelve local MP3 loops adapted from Freesound and OpenGameArt recordings released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

| Layer | Recording | Creator |
| --- | --- | --- |
| Rain | [Light Rain](https://freesound.org/people/soundrecorder7/sounds/167034/) | soundrecorder7 |
| Soft wind | [Ambiance_Wind_Forest_Trees_Loop_01.wav](https://freesound.org/people/Nox_Sound/sounds/530908/) | Nox_Sound |
| Distant thunder | [Distant Thunder Jesolo](https://freesound.org/people/myLoop/sounds/856815/) | myLoop |
| Ocean | [Freesound 578524](https://freesound.org/people/SamsterBirdies/sounds/578524/) | SamsterBirdies |
| Birdsong | [Freesound 350456](https://freesound.org/people/tenkism/sounds/350456/) | tenkism |
| Campfire | [Freesound 453784](https://freesound.org/people/kyles/sounds/453784/) | kyles |
| River | [Freesound 730154](https://freesound.org/people/bruno.auzet/sounds/730154/) | bruno.auzet |
| Crickets | [Freesound 522299](https://freesound.org/people/Defelozedd94/sounds/522299/) | Defelozedd94 |
| Temple gong | [Freesound 803159](https://freesound.org/people/kerozenne/sounds/803159/) | kerozenne |
| Library | [Quiet library ambience](https://freesound.org/people/xkeril/sounds/620683/) | xkeril |
| Page turns | [10 Book Page Flips](https://opengameart.org/content/10-book-page-flips) | [StarNinjas](https://opengameart.org/users/starninjas) |
| Pencil | [pencil.wav](https://freesound.org/people/zakkolar/sounds/431438/) | zakkolar |

Page turns uses ten Ogg samples at varied speeds and intervals over 97 seconds. Pencil spaces five passages across 61 seconds. The 60-second library loop crossfades the last three seconds into the beginning. All layers except Page turns use excerpts from Freesound’s published MP3 previews. Zen Center crossfades the loop seams, adjusts the levels, and softens the higher frequencies in the thunder layer.

The previous rain loop, [Rain in Munich Westpark](https://freesound.org/people/myLoop/sounds/849800/) by myLoop, is kept as `listen/audio/rain-westpark.mp3`. To restore it, set the Rain row’s `data-sound` to `rain-westpark` in `listen/index.html`.
