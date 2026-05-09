import { initButton } from "./components/button-component";
import { initHands } from "./components/hands-component";
import { initScore } from "./components/score-component";
import { initStars } from "./components/star-component";
import { initText } from "./components/text-component";
import { handleRoute } from "./router";
import { state } from "./state";
import { rtdb } from "../server/db";
function main() {
  initButton();
  initHands();
  initScore();
  initStars();
  initText();

  if (location.pathname === "/") {
    history.replaceState({}, "", "/welcome");
  }
  handleRoute(location.pathname);
  window.addEventListener("popstate", () => {
    handleRoute(location.pathname);
  });
  window.addEventListener("beforeunload", () => {
    state.setStatus(false, state.getState().playerIdInGameroom);
  });
  window.addEventListener("beforeunload", () => {
    state.isStarting(false, state.getState().playerIdInGameroom);
  });
  // localStorage.clear();
}

main();
