# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS, and JavaScript for all activities.

## Users

People who want a short, quiet break after work.

## Product Purpose

Give visitors one place to choose a simple activity and unwind for a few minutes. Breathe defaults to one minute and lets visitors adjust duration and rhythm. Listen blends twelve ambient sounds in six presets or a custom mix. Draw turns gestures into layered ribbons of color. Wander offers a choice of journeys. In Still Waters, visitors can row, fish or simply sit on a looping mountain lake. Daylight fades with distance travelled. In The Last Lantern, visitors walk through a sleeping village to an overlook. Lighting roadside lanterns is optional. They stay lit on the walk back until the visitor starts a fresh walk. In Above the Clouds, a balloon drifts forward automatically. Visitors can change altitude to find different sights or pause to linger. Leaving the window pauses the flight until the visitor resumes it. In Autumn Ride, visitors pedal either way through rice fields and across two wooden bridges. They can coast to a stop anywhere or ring the bicycle bell. Night Crossing offers a hands-free ride on a sleeper train. Visitors can choose a cruising speed, open the window or pause to linger. Switching tabs or leaving the browser pauses the train until the visitor chooses Resume. Switching to still views and back preserves that pause. In A Little Paper Boat, the current carries a folded boat around mossy rocks and over small waterfalls. Visitors can steer a little, pause or simply watch the stream loop. Leaving the window pauses the trip until they choose Resume. In Beneath, visitors guide a glowing jellyfish freely through kelp, coral and shoals to a luminous cave. They can swim back, change depth or rest anywhere. Nearby creatures glow gently without any required interaction. Leaving the window pauses the water and sound until Resume.

Reduced motion offers eight described still views on the lake, thirteen in the village, eight at each of three altitudes in the balloon, twelve each on the bicycle, the train and the stream, and twelve at each of three depths underwater.

## Choosing a break

Give every activity a direct Back home link in its header. Keep Start breathing one click away on the homepage. Ask “What do you feel like doing?” and show only moods with at least one available destination. The table includes planned activities. Link each one only when it ships.

| Mood | Activities |
| --- | --- |
| Slow down | Breathe, Rest |
| Switch off | Wander, Gaze |
| Keep my hands busy | Garden, Unwind, Flow |
| Be creative | Draw, Compose |
| Clear my head | Release, Observe |
| Background ambience | Listen |

The Wander shortcut opens the illustrated journey chooser. Switch off links to each available journey. Keep each journey’s sound preference independent.

Surprise me gives each distinct destination an equal chance and opens its ordinary entry screen. It never starts a timer or sound. Keep direct links available without JavaScript.

## Capabilities and Constraints

Activities work on desktop and phones. Starting a session needs no account or browser permission. Use original copy and visuals. Recordings in Listen and Wander are released under CC0. Wander also uses original synthesized sounds. Leave out activities that require third-party permission.

## Sound preferences

New activities with sound start silent. Follow Still Waters in `wander/journey.js`. Remember the visitor’s explicit on or off choice for that activity in this browser. Store only the preference, never session content. If storage is unavailable, the toggle still works for the current visit.

Opening or reloading a page stays silent even with sound enabled. Resume enabled sound on the visitor’s first relevant action, such as starting or interacting with the activity. Pause local sounds on blur, when hidden and on exit without changing the saved choice. Keep the activity usable if playback fails.

Keep instrument, volume and cue controls where the activity needs them. A local sound preference never enables Listen’s separate Keep playing option.

Test first use, both saved choices after reload, playback after interaction, unavailable storage, failed playback and leaving the activity.

## Accessibility & Inclusion

Provide keyboard access, visible focus, and text cues that work with reduced motion.
