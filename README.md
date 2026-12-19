# Zen Center

A quiet place to take a short break. Breathe for a minute, blend twelve quiet sounds, draw flowing ribbons, row across a mountain lake, carry a lantern through a sleeping village, float above the clouds, cycle through autumn fields, watch the moon from a sleeper train, follow a folded boat downstream or swim through a kelp forest.

From the repo root, start a local static server.

```sh
python3 -m http.server 8000
```

Open [the home page](http://localhost:8000/), [Breathe](http://localhost:8000/breathe/), [Listen](http://localhost:8000/listen/), [Draw](http://localhost:8000/draw/), or [Wander](http://localhost:8000/wander/journeys/). The site uses static HTML, CSS, and JavaScript.

Run the regression tests with `node --test`.

## Choose a break

The homepage groups activities by mood. **Start breathing** opens the ready screen. **Surprise me** opens a random activity without starting a session or playing sound. With JavaScript off, the activity links remain available.

When adding a destination, put its relative directory link (for example, `./wander/`) in the appropriate mood section in `index.html`. Add a group when its first activity ships. The links supply the random pool in `home.js`. Update `tests/home.test.cjs` and run `node --test` to check the groups and verify each linked directory has an entry page.

## Wander

The [illustrated chooser](http://localhost:8000/wander/journeys/) opens from Wander in the homepage header and from each journey’s title. **Switch off** links directly to the journeys. Surprise me samples each journey once and skips the chooser. All links work without JavaScript. The journeys themselves require JavaScript.

For each new journey, add one illustrated link to `wander/journeys/index.html` and one destination under Switch off. The gallery wraps automatically. Keep existing directory URLs stable. Load `wander/canvas.js`, the scene script, then `wander/journey.js`. The scene supplies its own route, captions, actions and sound preference key. The controller handles movement, input, motion preferences, resize and audio lifecycle.

### [Still Waters](http://localhost:8000/wander/)

Hold either arrow key or press and hold an on-screen arrow to row. Release to drift to a stop. Space or **Cast a line** stops the boat to fish. Cast again or row to retrieve the line. The speaker toggles water and reed sounds. Sound starts off. This browser remembers your choice when local storage is available. Leaving the window pauses sound and stops rowing. If enabled, sound resumes when you row or cast again.

A circuit takes about three minutes and twenty seconds at full speed. Row either way, linger as long as you like, continue at dusk or choose **Return to dawn**. With reduced motion enabled on your device, each arrow press shows one still view and a short description.

For a browser check, open `/wander/` directly and from home. Reverse while fishing, switch tabs mid-stroke and check that sound and rowing stop. Try the touch controls in both orientations. With reduced motion enabled, step through eight views in each direction and check the loop, dusk and reset.

### [The Last Lantern](http://localhost:8000/wander/the-last-lantern/)

Hold ← or → on the keyboard or screen to walk. Release to slow down. A ring marks the nearest unlit lantern in reach. Press Space or choose **Light left** or **Light right** to light just that one. You can leave every lantern dark. A continuous walk takes about three minutes and twenty seconds. At the overlook, linger, walk back or choose **Start again**. Lights last for this walk, including the return trip. A restart or reload clears them.

The speaker controls wind, crickets and distant chimes independently of Still Waters. After a reload, a saved on choice waits for movement or a lighting action. Reduced motion gives 13 captioned views, one per arrow press.

For a browser check, open the direct link and try both directions from the chooser and homepage. Light one of the first two lanterns, walk away, then return to verify only that one glows. Start again and reach the overlook without lighting anything. Check the bridge, bamboo and shrine in both orientations. Try holding and cancelling a touch, switching tabs while walking, reloading with sound on and off, and stepping back from the overlook with reduced motion.

### [Above the Clouds](http://localhost:8000/wander/above-the-clouds/)

The balloon moves forward on its own and returns to the opening sky every three minutes and twenty seconds. Hold ↑ or ↓ on the keyboard or screen to rise or descend. Release to coast to a steady altitude. Look high for kites and other balloons, or low for bridges and waterfalls. The balloon passes safely through the scenery.

Space or **Pause** freezes the view and silences the wind. Choose **Resume** after a pause or a switch to another tab. **Return to sunrise** restores the starting view and altitude, keeping a paused flight paused. The speaker remembers a separate wind preference. Automatic travel stays silent until you interact.

With reduced motion, choose a low, middle or high view using ↓ or ↑. Space or **Next view** advances through eight islands at that altitude.

For a browser check, load the direct URL and leave the flight unattended for a loop. Hold each arrow at its limit, reverse and release. Pause mid-climb and switch tabs with sound enabled. Check that the balloon holds still and sound waits for Resume. Cancel a touch and rotate the phone. Check all three altitudes in reduced motion and return through the chooser.

### [Autumn Ride](http://localhost:8000/wander/autumn-ride/)

Hold ← or → on the keyboard or screen to pedal in either direction. Release to coast to a stop. A lap through the rice fields and over two wooden bridges takes about three minutes and twenty seconds at full speed. Choose **Start again** to return to the maples.

Space or **Bell** gives one visible ring, even when silent. Enable the speaker to hear the bell and the changing road surface. The ride remembers its own sound choice and stays quiet on reload until you pedal or ring. With reduced motion, each arrow press shows one of twelve captioned still views. The bell marks stay visible until you move or reset.

For a browser check, visit the direct URL, Wander chooser and Switch off link. Cross each bridge both ways, reverse mid-crossing and coast to a stop. Try holding Space with sound off and on. Cancel a touch, rotate the phone and leave the tab mid-ride. Check that the bike and sound stop on exit. Reload with each sound setting and step through a full lap in reduced motion.

### [Night Crossing](http://localhost:8000/wander/night-crossing/)

The sleeper train travels on its own. At the starting speed the lake, villages and two tunnels pass by in five minutes before the view repeats. Tap or hold ← to slow down or → to speed up. Release to keep the new setting. There are five speeds, from about eight minutes twenty seconds per lap to three minutes thirty-four seconds.

Space or **Open window** raises the sash. Press again to reverse it. The speaker enables rain, wheels and wind for this journey. Opening the window brings the sounds closer. The train starts silently even with sound saved on.

**Pause** holds the whole scene, including the rain and a moving window, and stops the sound. Choose **Resume** after pausing or leaving the tab. **Start again** restores the opening view, middle speed and closed window while preserving pause. Reduced motion replaces travel with twelve captioned still views. Use either arrow to step and Space to change the window instantly. You can explore still views while the train is paused. When you turn reduced motion off again, choose **Resume** to continue a paused ride.

For a browser check, visit the direct link and both choosers. Let the train complete a silent loop, hold each speed control to its limit and release. Open and close the window in each tunnel with sound enabled. Pause mid-lift, switch tabs and resume. Cancel a touch, rotate the phone and check both orientations. Try both saved sound settings after reload and step through the still views in both directions.

### [A Little Paper Boat](http://localhost:8765/wander/a-little-paper-boat/)

Leave the boat to follow the current or hold ← or → on the keyboard or screen to steer. Release to coast sideways to a stop. The current carries the boat clear of mossy stones and over three small drops. The blossom bend returns after five minutes.

Space or **Pause** holds the scene and silences the river. Choose **Resume** after a pause or a switch to another tab. **Start again** centres the boat at the opening bend and keeps a paused trip paused. The speaker remembers its own river setting. After a reload, enabled sound waits for steering or Resume.

With reduced motion, use ← or → to step through twelve captioned still views. Space or **Next view** moves downstream one bend at a time.

For a browser check, open the direct link, Switch off and the illustrated chooser. Let the boat drift for a circuit, then hold each direction past the rocks and through the join. Try reversing, cancelling a touch, rotating the phone and switching tabs during a drop. Check both saved sound settings, pause and reset, then step through the still views in both directions.

### [Beneath](http://localhost:8765/wander/beneath/)

Hold → to swim from the kelp forest through coral and shoals to a luminous cave. The trip takes about five minutes. Use ← to return and ↑ or ↓ to change depth. Hold two arrows on the keyboard or touch pad to swim diagonally. Release to drift to a stop. Nearby fish, turtles and rays light up as you approach.

Space or **Pause** freezes the water and silences the underwater sounds. Choose **Resume** after leaving the tab. **Start again** returns to the kelp and preserves a pause. The speaker remembers a separate sound choice. Reloading stays quiet until you interact.

With reduced motion, ← and → step through twelve captioned views. Use ↑ and ↓ to explore three depths. Space or **Next view** continues from the cave to the first view.

For a browser check, load the direct link and both choosers. Compare straight and diagonal speed, slide along each edge, reverse at each corner and pass the same fish several times. Try two fingers, cancel a touch and rotate the phone. Check pause, tab changes, both saved sound settings, and switching reduced motion on and off while paused.
