/**
 * Eco Village – Level Definitions (3 Distinct Playable Levels)
 * Logical canvas world: 1200 x 720
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.LEVELS = [
  {
    id: 1,
    name: "Green Beginnings",
    difficulty: "Easy",
    theme: "A peaceful riverside village.",
    learningObjective: "Gather water and crops, cross the bridges, and supply both stations without overflowing.",
    timeLimit: 120,
    resourceCapacity: 10,
    minEnvHealth: 60,
    maxPollution: 60,
    initialResources: {
      water: 3.5,
      energy: 6,
      food: 3.5,
      environment: 90,
      pollution: 4
    },
    drainRates: {
      water: 0.025,
      energy: 0.015,
      food: 0.025
    },
    playerStart: { x: 430, y: 360 },
    objectives: {
      waterDelivered: 5,
      foodDelivered: 5,
      energyGenerated: 0,
      treesPlanted: 0,
      zonesCleaned: 0,
      requireSolarAndWind: false
    },
    tutorialHints: [
      "Welcome! Use WASD or Arrow keys to move. Press SPACE near Water or Food to collect!",
      "Cross the wooden bridges over the river to reach both sides of the village.",
      "Stand near the Water Tank or Food Barn and press E to deliver your carried resources!"
    ],
    river: {
      points: [
        { x: 595, y: 90 },
        { x: 580, y: 240 },
        { x: 615, y: 420 },
        { x: 585, y: 610 },
        { x: 600, y: 740 }
      ],
      width: 66,
      bridges: [
        { x: 540, y: 245, w: 112, h: 74, orientation: "horizontal" },
        { x: 540, y: 525, w: 112, h: 74, orientation: "horizontal" }
      ]
    },
    stations: [
      { id: "water-tank-1", type: "water_tank", label: "Water Tank", x: 785, y: 470, radius: 36 },
      { id: "food-barn-1", type: "food_barn", label: "Food Barn", x: 380, y: 210, radius: 38 }
    ],
    spawnZones: [
      { type: "water", x: 700, y: 220, w: 380, h: 165, maxActive: 3, interval: 2.6 },
      { type: "food", x: 185, y: 460, w: 285, h: 170, maxActive: 3, interval: 2.6 }
    ],
    treePlots: [],
    pollutionZones: [],
    wasteBarrels: [],
    hazards: [],
    obstacles: [
      // Mountains along northern edge
      { type: "mountain", shape: "circle", x: 160, y: 120, radius: 42 },
      { type: "mountain", shape: "circle", x: 460, y: 122, radius: 34 },
      { type: "mountain", shape: "circle", x: 900, y: 120, radius: 44 },
      // Eco Houses
      { type: "house", shape: "rect", x: 110, y: 315, w: 96, h: 82 },
      { type: "house", shape: "rect", x: 970, y: 470, w: 98, h: 84 },
      // Decorative Wind Turbine & Solar (scenery)
      { type: "scenery_turbine", shape: "circle", x: 1090, y: 220, radius: 22 },
      // Trees & Rocks
      { type: "tree", shape: "circle", x: 295, y: 315, radius: 26 },
      { type: "tree", shape: "circle", x: 120, y: 585, radius: 28 },
      { type: "tree", shape: "circle", x: 465, y: 635, radius: 26 },
      { type: "tree", shape: "circle", x: 875, y: 630, radius: 27 },
      { type: "tree", shape: "circle", x: 1095, y: 375, radius: 26 },
      { type: "rock", shape: "circle", x: 495, y: 425, radius: 20 },
      { type: "rock", shape: "circle", x: 700, y: 585, radius: 21 }
    ]
  },

  {
    id: 2,
    name: "Power of Nature",
    difficulty: "Medium",
    theme: "A valley powered by wind and solar energy.",
    learningObjective: "Balance water, food, and clean power while dodging moving smog clouds and saw bots.",
    timeLimit: 135,
    resourceCapacity: 10,
    minEnvHealth: 60,
    maxPollution: 40,
    initialResources: {
      water: 4,
      energy: 3.5,
      food: 4,
      environment: 86,
      pollution: 12
    },
    drainRates: {
      water: 0.065,
      energy: 0.075,
      food: 0.055
    },
    playerStart: { x: 600, y: 345 },
    objectives: {
      waterDelivered: 8,
      foodDelivered: 6,
      energyGenerated: 8,
      treesPlanted: 0,
      zonesCleaned: 0,
      requireSolarAndWind: true
    },
    tutorialHints: [
      "Activate the Solar Panel & Wind Turbine stations with E to generate clean energy!",
      "Watch out for drifting pollution clouds and rotating machinery hazards!"
    ],
    river: {
      points: [
        { x: -20, y: 460 },
        { x: 280, y: 445 },
        { x: 600, y: 470 },
        { x: 920, y: 445 },
        { x: 1220, y: 465 }
      ],
      width: 60,
      bridges: [
        { x: 295, y: 405, w: 82, h: 102, orientation: "vertical" },
        { x: 845, y: 405, w: 82, h: 102, orientation: "vertical" }
      ]
    },
    stations: [
      { id: "water-tank-2", type: "water_tank", label: "Water Tank", x: 345, y: 205, radius: 36 },
      { id: "food-barn-2", type: "food_barn", label: "Food Barn", x: 875, y: 205, radius: 38 },
      { id: "solar-2", type: "solar_panel", label: "Solar Station", x: 600, y: 215, radius: 38, cooldown: 5.5, energyYield: 2 },
      { id: "wind-2", type: "wind_turbine", label: "Wind Turbine", x: 600, y: 605, radius: 38, cooldown: 5.5, energyYield: 2 }
    ],
    spawnZones: [
      { type: "water", x: 140, y: 280, w: 320, h: 105, maxActive: 3, interval: 2.3 },
      { type: "water", x: 740, y: 525, w: 320, h: 125, maxActive: 2, interval: 2.8 },
      { type: "food", x: 160, y: 525, w: 310, h: 125, maxActive: 3, interval: 2.4 },
      { type: "food", x: 760, y: 280, w: 290, h: 105, maxActive: 2, interval: 3.0 }
    ],
    treePlots: [],
    pollutionZones: [],
    wasteBarrels: [],
    hazards: [
      {
        type: "smog_cloud",
        x: 430, y: 315, radius: 26,
        waypoints: [{ x: 400, y: 315 }, { x: 785, y: 315 }],
        speed: 92
      },
      {
        type: "smog_cloud",
        x: 780, y: 560, radius: 26,
        waypoints: [{ x: 780, y: 560 }, { x: 420, y: 560 }],
        speed: 96
      },
      {
        type: "machinery",
        x: 200, y: 340, radius: 23,
        waypoints: [{ x: 140, y: 340 }, { x: 280, y: 220 }, { x: 140, y: 240 }],
        speed: 88
      },
      {
        type: "machinery",
        x: 1015, y: 550, radius: 23,
        waypoints: [{ x: 1055, y: 530 }, { x: 950, y: 635 }, { x: 1070, y: 635 }],
        speed: 92
      }
    ],
    obstacles: [
      { type: "mountain", shape: "circle", x: 130, y: 125, radius: 40 },
      { type: "mountain", shape: "circle", x: 1070, y: 125, radius: 42 },
      { type: "house", shape: "rect", x: 95, y: 555, w: 92, h: 78 },
      { type: "house", shape: "rect", x: 1015, y: 225, w: 92, h: 78 },
      { type: "tree", shape: "circle", x: 485, y: 200, radius: 25 },
      { type: "tree", shape: "circle", x: 725, y: 200, radius: 25 },
      { type: "tree", shape: "circle", x: 485, y: 615, radius: 26 },
      { type: "tree", shape: "circle", x: 720, y: 615, radius: 26 },
      { type: "rock", shape: "circle", x: 595, y: 390, radius: 20 }
    ]
  },

  {
    id: 3,
    name: "Eco Guardians",
    difficulty: "Challenging",
    theme: "An industrial-edge town ready for a green comeback.",
    learningObjective: "Supply the village, plant 5 trees, and scrub 3 toxic spills while keeping Eco Health at 80%+.",
    timeLimit: 150,
    resourceCapacity: 12,
    minEnvHealth: 80,
    maxPollution: 45,
    initialResources: {
      water: 4,
      energy: 4,
      food: 4,
      environment: 92,
      pollution: 18
    },
    drainRates: {
      water: 0.075,
      energy: 0.08,
      food: 0.065
    },
    playerStart: { x: 420, y: 385 },
    objectives: {
      waterDelivered: 10,
      foodDelivered: 8,
      energyGenerated: 10,
      treesPlanted: 5,
      zonesCleaned: 3,
      requireSolarAndWind: true
    },
    tutorialHints: [
      "Final Mission! Plant 5 saplings (SPACE on soil plots) & scrub 3 toxic zones (SPACE)!",
      "Keep Eco Health above 80% at all times. Use the Recycling Purifier (E) to lower pollution!"
    ],
    river: {
      points: [
        { x: 755, y: 90 },
        { x: 735, y: 250 },
        { x: 770, y: 430 },
        { x: 740, y: 600 },
        { x: 755, y: 740 }
      ],
      width: 62,
      bridges: [
        { x: 695, y: 255, w: 110, h: 72, orientation: "horizontal" },
        { x: 695, y: 525, w: 110, h: 72, orientation: "horizontal" }
      ]
    },
    stations: [
      { id: "water-tank-3", type: "water_tank", label: "Water Tank", x: 965, y: 200, radius: 36 },
      { id: "food-barn-3", type: "food_barn", label: "Food Barn", x: 310, y: 605, radius: 38 },
      { id: "solar-3", type: "solar_panel", label: "Solar Station", x: 540, y: 195, radius: 36, cooldown: 5.0, energyYield: 2 },
      { id: "wind-3", type: "wind_turbine", label: "Wind Turbine", x: 1055, y: 600, radius: 36, cooldown: 5.0, energyYield: 2 },
      { id: "recycler-3", type: "recycler", label: "Eco Purifier", x: 540, y: 430, radius: 34, cooldown: 8.0 }
    ],
    spawnZones: [
      { type: "water", x: 825, y: 260, w: 280, h: 215, maxActive: 2, interval: 2.9 },
      { type: "food", x: 140, y: 455, w: 320, h: 120, maxActive: 2, interval: 3.1 }
    ],
    treePlots: [
      { id: "plot-1", x: 315, y: 265, radius: 24 },
      { id: "plot-2", x: 465, y: 585, radius: 24 },
      { id: "plot-3", x: 630, y: 310, radius: 24 },
      { id: "plot-4", x: 890, y: 475, radius: 24 },
      { id: "plot-5", x: 1085, y: 345, radius: 24 }
    ],
    pollutionZones: [
      { id: "pzone-1", x: 255, y: 400, radius: 38 },
      { id: "pzone-2", x: 615, y: 590, radius: 38 },
      { id: "pzone-3", x: 960, y: 375, radius: 38 }
    ],
    wasteBarrels: [
      { x: 370, y: 310, radius: 17 },
      { x: 595, y: 505, radius: 17 },
      { x: 865, y: 260, radius: 17 },
      { x: 965, y: 525, radius: 17 }
    ],
    hazards: [
      {
        type: "smog_cloud",
        x: 340, y: 230, radius: 25,
        waypoints: [{ x: 295, y: 220 }, { x: 645, y: 220 }],
        speed: 122
      },
      {
        type: "smog_cloud",
        x: 640, y: 635, radius: 25,
        waypoints: [{ x: 410, y: 640 }, { x: 660, y: 465 }],
        speed: 118
      },
      {
        type: "smog_cloud",
        x: 920, y: 440, radius: 25,
        waypoints: [{ x: 840, y: 315 }, { x: 1090, y: 470 }],
        speed: 120
      },
      {
        type: "machinery",
        x: 205, y: 520, radius: 23,
        waypoints: [{ x: 145, y: 365 }, { x: 145, y: 625 }, { x: 380, y: 510 }],
        speed: 114
      },
      {
        type: "machinery",
        x: 1055, y: 270, radius: 23,
        waypoints: [{ x: 1085, y: 215 }, { x: 845, y: 590 }, { x: 1085, y: 500 }],
        speed: 116
      }
    ],
    obstacles: [
      { type: "mountain", shape: "circle", x: 165, y: 120, radius: 42 },
      { type: "mountain", shape: "circle", x: 1090, y: 122, radius: 40 },
      { type: "house", shape: "rect", x: 95, y: 575, w: 90, h: 76 },
      { type: "house", shape: "rect", x: 830, y: 155, w: 86, h: 72 },
      { type: "tree", shape: "circle", x: 415, y: 185, radius: 24 },
      { type: "rock", shape: "circle", x: 430, y: 475, radius: 19 },
      { type: "rock", shape: "circle", x: 880, y: 620, radius: 20 }
    ]
  }
];
