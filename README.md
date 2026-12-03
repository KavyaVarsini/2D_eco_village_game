# ECO VILLAGE

**Build Green. Live Clean. Protect Tomorrow.**

A 2D HTML5 Canvas resource-management and environmental sustainability game built with vanilla JavaScript (ES6+), CSS3, and the Web Audio API.

---

## Gameplay

Play as an eco-village explorer keeping village supplies balanced while protecting the ecosystem from pollution and moving hazards before the timer runs out.

- **Resources:** Manage **Water**, **Energy**, **Food**, **Eco Health**, and **Pollution** in real time.
- **Balancing Mechanic:** Carry up to 5 items at a time and deliver them to the right stations without overflowing full storage.
- **3 Progressive Stages:**
  1. **Green Beginnings (Easy):** Collect water and food, cross wooden bridges, and supply both stations while keeping Eco Health at **60%+**.
  2. **Power of Nature (Medium):** Balance water, food, and renewable energy from Solar and Wind stations while dodging moving smog clouds and saw-bot hazards (Pollution **< 40%**).
  3. **Eco Guardians (Challenging):** Keep supplies flowing under tighter limits, plant **5 trees**, scrub **3 pollution zones**, use the **Eco Purifier**, avoid hazardous waste barrels, and maintain Eco Health at **80%+**.
- **Progression & Scoring:** Earn up to **3 Stars** per stage based on remaining time, Eco Health, and clean play. Progress and high scores are saved automatically in `localStorage`.

---

## Controls

| Action | Desktop | Mobile |
| :--- | :--- | :--- |
| Move Explorer | `WASD` or `Arrow Keys` | On-screen Analog Joystick |
| Collect / Plant Tree / Clean Zone | `Space` | `ACT` button |
| Deliver / Activate Station | `E` | `STATION` button |
| Pause / Resume | `P` or `Esc` | Pause icon |

---

## How to Run

### Option 1: Open Directly
Open `index.html` in any modern web browser (Chrome, Edge, Firefox). No build step or backend is required.

### Option 2: Local Server
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

---

## Project Structure

```text
Eco Village/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── audio.js        # Web Audio API sound synthesizer
│   ├── collision.js    # Circle/rect collision detection & resolution
│   ├── game.js         # Main loop, state machine, scoring & interactions
│   ├── levels.js       # 3 distinct stage layouts and objectives
│   ├── main.js         # App bootstrap
│   ├── player.js       # Player movement, backpack & river collision
│   ├── renderer.js     # 2D Canvas rendering & offscreen terrain caching
│   ├── resources.js    # Resource drain, overflow & eco-health logic
│   ├── storage.js      # localStorage persistence
│   └── ui.js           # HUD, screens, modals & touch controls
└── assets/
    ├── images/
    │   └── logo.svg
    └── sounds/
        └── README.txt
```

---

## Tech Stack

- **HTML5 & CSS3** — Responsive layout and tactile 2D game UI
- **JavaScript (ES6+)** — Modular architecture using `requestAnimationFrame` and delta-time updates
- **HTML5 Canvas API** — Custom 2D cartoon art with offscreen terrain caching
- **Web Audio API** — Real-time procedural sound effects with zero external audio dependencies
