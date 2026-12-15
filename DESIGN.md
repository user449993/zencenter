# Zen Center design

Zen Center uses a pale blue-gray frame around a deep slate activity surface. An apricot button marks the primary action, and tinted off-white keeps supporting text legible. The landing page pairs a large system serif headline with an original line drawing of a horizontal wave. Controls and instructions use the system sans serif. On a narrow screen, the drawing sits below the start button.

The same wave fills the breathing activity and expands and settles with each five-second phase. Text names each phase and the timer shows the time remaining. Reduced-motion mode keeps the drawing stationary. The cue, end control, and way home stay easy to find, with focus visible against both the slate and the page frame.

All art and controls are rendered locally. The wave comes from a canvas routine in `horizon.js` shared by Home, Breathe, and Listen.

Listen puts the same slate and apricot palette around a three-row mixer. Selection and volume use native, keyboard-operable controls. The desktop layout pairs the introductory copy and the horizon drawing with the mixer. On small screens the mixer follows the introduction directly so all three layers and the stop button fit together.

Draw uses a dark canvas with apricot and blue-green filaments. An original drawing routine fans strands out from the direction of each gesture and folds them back as the stroke travels. A center guide shows when new strokes will mirror. The canvas keeps its proportions as the viewport changes, and the keyboard cursor fills in when marking is enabled.

## Audio provenance

Listen serves three local MP3 loops adapted from Freesound field recordings released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

| Layer | Recording | Creator |
| --- | --- | --- |
| Rain | [Light Rain](https://freesound.org/people/soundrecorder7/sounds/167034/) | soundrecorder7 |
| Soft wind | [Ambiance_Wind_Forest_Trees_Loop_01.wav](https://freesound.org/people/Nox_Sound/sounds/530908/) | Nox_Sound |
| Distant thunder | [Distant Thunder Jesolo](https://freesound.org/people/myLoop/sounds/856815/) | myLoop |

The local files use excerpts from Freesound’s published MP3 previews. Zen Center crossfades the loop seams, adjusts the levels, and softens the higher frequencies in the thunder layer.

The previous rain loop, [Rain in Munich Westpark](https://freesound.org/people/myLoop/sounds/849800/) by myLoop, is kept as `listen/audio/rain-westpark.mp3`. To restore it, set the Rain row’s `data-sound` to `rain-westpark` in `listen/index.html`.
