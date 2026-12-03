/**
 * Eco Village – Application Bootstrap
 */
window.addEventListener("DOMContentLoaded", () => {
  const {
    StorageManager,
    AudioManager,
    UIManager,
    Game
  } = window.EcoVillage;

  const storage = new StorageManager();
  const audio = new AudioManager(storage);
  const ui = new UIManager(storage, audio);

  const game = new Game({
    gameCanvas: document.getElementById("game-canvas"),
    menuBgCanvas: document.getElementById("menu-bg-canvas"),
    storage,
    audio,
    ui
  });

  ui.attachGame(game);
  game.setState("MAIN_MENU");
  game.startLoop();

  // Handle window resize cleanly for touch control auto-detection
  window.addEventListener("resize", () => {
    ui.updateTouchVisibility(game.state);
  });
});
