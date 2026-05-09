import { state } from "../state";
import { goTo, handleRoute } from "../router";
let shareCodePageUnsubscribe: (() => void) | null = null;
let isSuscribed = false;
export function shareCodePage() {
  const rootEl = document.querySelector(".root");
  if (rootEl) {
    rootEl.innerHTML = `
    <h1 class="title">Compartí el código:</h1>
    <h1 class="code">${state.getState().gameroomId}</h1>
    <h1 class="sub-title">Con tu contrincante</h1>
     <div class="hands-container">
    <hand-el type="tijera"></hand-el>
    <hand-el type="piedra"></hand-el>
    <hand-el type="papel"></hand-el>
    </div>
    `;
    const style = document.createElement("style");
    style.textContent = `
    .title, .sub-title{
    text-align:center;
    font-family:Courier Prime, monospace;
    font-size:35px;
    font-weight:600;
    }
    .title{
    margin-top:auto;
    }
    .code{
    text-align:center;
    font-family:Courier Prime, monospace;
    font-size:48px;
    font-weight:700;
    }
    .hands-container{
    display:flex;
    margin-top:auto;
    align-self:center;
    gap:46px;
    }
    `;
    rootEl.appendChild(style);
    state.setStatus(true, state.getState().playerIdInGameroom);

    if (!isSuscribed) {
      shareCodePageUnsubscribe = state.subscribe(() => {
        const players = Object.values(state.getState().gameInRealTime) as {
          name: string;
          choice: string;
          online: boolean;
          start: boolean;
        }[];
        const allOnline =
          players.length === 2 &&
          players.every((player) => player.online === true);
        if (allOnline) {
          shareCodePageUnsubscribe?.();
          goTo("/instructions-page");
          handleRoute(location.pathname);
        } else {
          console.log("Esperando a que tu contrincante se conecte...");
        }
      });

      isSuscribed = true;
    }
  }
}
