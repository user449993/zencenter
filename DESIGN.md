# Zen Center design

Zen Center uses a full-bleed lake print with warm paper, pine green ink and a vermilion sun. Keep the sky clear for the headline and start control. Portrait layouts center the text above the lake. Newsreader sets the wordmark and headings, with italic emphasis on “minute.” Controls and instructions use the system sans serif. The generated landscape, custom SVG marks and licensed fonts are served locally from `assets/`.

Activity pages use the full viewport with the landscape shaded pine green behind light controls. The introduction disappears during a breathing session to leave the center of the screen for the cue.

An apricot circle expands and contracts around the breathing cue and timer with each inhale and exhale, staying still during holds. The default is one minute with five seconds in and five seconds out. A gear at the upper right of the guide opens the settings dialog before starting or while paused. Applying changes while paused restarts the exercise. Text names each phase and the timer shows the time remaining. Reduced-motion mode keeps the drawing stationary. The cue, end control, and way home stay easy to find, with focus visible against both the pine green surface and the page frame.

Listen pairs nine illustrated sound layers with four presets. Each woodblock-style print is a toggle. A checkmark and apricot outline identify selected sounds. Volume sliders enable their layer when adjusted. On phones the playback controls stay above the two-column gallery.

Draw sizes the canvas to the initial screen, then keeps its proportions so resizing preserves existing strokes. Draw opens with a butterfly made using the brush. The first stroke replaces this preview. Spring-driven strands follow each gesture in one of six colors. Mirror reflects across the center line and rotation repeats each stroke around the canvas center. Undo retains up to five changes, including clears. PNG exports include the dark ground and omit guides. The keyboard cursor fills in when marking is enabled.

## Audio provenance

Listen serves nine local MP3 loops adapted from Freesound field recordings released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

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

The local files use excerpts from Freesound’s published MP3 previews. Zen Center crossfades the loop seams, adjusts the levels, and softens the higher frequencies in the thunder layer.

The previous rain loop, [Rain in Munich Westpark](https://freesound.org/people/myLoop/sounds/849800/) by myLoop, is kept as `listen/audio/rain-westpark.mp3`. To restore it, set the Rain row’s `data-sound` to `rain-westpark` in `listen/index.html`.
