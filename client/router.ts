import { welcomePage } from "./pages";
import { joinGameroomPage } from "./pages/joinGameroomPage";
import { loginPage } from "./pages/loginPage";
import { shareCodePage } from "./pages/shareCodePage";
import { instructionsPage } from "./pages/instructionsPage";
import { gameroomIsFull } from "./pages/gameroomIsFullPage";
import { waitingPage } from "./pages/waitingPage";
import { playPage } from "./pages/playPage";
import { resultsPage } from "./pages/resultsPage";
function goTo(path: string) {
  history.pushState({}, "", path);
}

const routes = [
  {
    path: new RegExp(`^/welcome`),
    content: welcomePage,
  },
  {
    path: new RegExp(`^/join-gameroom`),
    content: joinGameroomPage,
  },
  {
    path: new RegExp(`^/login`),
    content: loginPage,
  },
  {
    path: new RegExp(`^/share-code`),
    content: shareCodePage,
  },
  {
    path: new RegExp(`^/instructions-page`),
    content: instructionsPage,
  },
  {
    path: new RegExp(`^/gameroom-is-full`),
    content: gameroomIsFull,
  },
  {
    path: new RegExp(`^/waiting`),
    content: waitingPage,
  },
  {
    path: new RegExp(`^/play`),
    content: playPage,
  },
  {
    path: new RegExp(`^/results`),
    content: resultsPage,
  },
];

function handleRoute(route: string) {
  const rootEl = document.querySelector(".root");
  if (rootEl) rootEl.innerHTML = "";
  for (const r of routes) {
    if (r.path.test(route)) {
      r.content();
      break;
    }
  }
}

export { goTo, handleRoute };
