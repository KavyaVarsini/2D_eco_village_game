ECO VILLAGE – Sound Effects Architecture
---------------------------------------
All game sound effects (button clicks, resource collection, resource delivery,
tree planting, pollution cleaning, hazard warnings, level completion fanfare,
and game over tones) are synthesized in real time via the browser's Web Audio API
inside js/audio.js. This guarantees zero external network dependencies and
instantaneous low-latency playback across desktop and mobile browsers.
