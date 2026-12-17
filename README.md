# Zen Center

A quiet place to take a short break. Breathe for a minute, blend twelve quiet sounds, draw flowing ribbons, or row across a mountain lake.

From the repo root, start a local static server.

```sh
python3 -m http.server 8000
```

Open [the home page](http://localhost:8000/), [Breathe](http://localhost:8000/breathe/), [Listen](http://localhost:8000/listen/), [Draw](http://localhost:8000/draw/), or [Wander · Still Waters](http://localhost:8000/wander/). The site uses static HTML, CSS, and JavaScript.

Run the regression tests with `node --test`.

## Still Waters

Hold either arrow key or press and hold an on-screen arrow to row. Release to drift to a stop. Space or **Cast a line** stops the boat to fish. Cast again or row to retrieve the line. The speaker toggles water and reed sounds. Sound starts off. This browser remembers your choice when local storage is available. Leaving the window pauses sound and stops rowing. If enabled, sound resumes when you row or cast again.

A circuit takes about three minutes and twenty seconds at full speed. Row either way, linger as long as you like, continue at dusk or choose **Return to dawn**. With reduced motion enabled on your device, each arrow press shows one still view and a short description.

For a browser check, open `/wander/` directly and from home. Reverse while fishing, switch tabs mid-stroke and check that sound and rowing stop. Try the touch controls in both orientations. With reduced motion enabled, step through eight views in each direction and check the loop, dusk and reset.
