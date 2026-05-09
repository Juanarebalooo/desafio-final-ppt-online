import { goTo, handleRoute } from "../router";
import { state } from "../state";
interface Player {
  choice: string;
  name: string;
  online: boolean;
  start: boolean;
}

export function instructionsPage() {
  const rootEl = document.querySelector(".root");

  if (rootEl) {
    const gameInRealTime = state.getState().gameInRealTime;

    const playerOneEntry = Object.entries(gameInRealTime).find(([key]) =>
      key.startsWith("playerOneId"),
    );
    const playerTwoEntry = Object.entries(gameInRealTime).find(([key]) =>
      key.startsWith("playerTwoId"),
    );
    const playerOneName = playerOneEntry
      ? (playerOneEntry[1] as Player).name
      : "Sin nombre";
    const playerTwoName = playerTwoEntry
      ? (playerTwoEntry[1] as Player).name
      : "Sin nombre";
    rootEl.innerHTML = `
    <div class="header">
    <div class="players">
    <p class="player-one">${playerOneName}</p>
    <p class="player-two">${playerTwoName}</p>
    </div>
    <div class="sala-info">
    <p class="sala">Sala</p>
    <p class="sala-code">${state.getState().gameroomId}</p>
    </div>
    </div>
    <text-el class="text" tag-text="p"></text-el>
    <button-el class="button" text-button="¡Jugar!"></button-el>
    <div class="hands-container">
    <hand-el type="tijera"></hand-el>
    <hand-el type="piedra"></hand-el>
    <hand-el type="papel"></hand-el>
    </div>
    `;
    const handsContainerEl = rootEl.querySelector(
      ".hands-container",
    ) as HTMLElement;
    handsContainerEl.style.cssText = `
    display:flex;
    margin-top:auto;
    align-self:center;
    gap:46px;
    `;
    const style = document.createElement("style");
    style.textContent = `
    .header{
    display:flex;
    justify-content: space-between;
    padding: 0 20px;
    font-family: Courier Prime, monospace;
    font-size:24px;
    font-weight:600;
    }
    .player-two, .sala-code{
    margin-bottom:10px;
    }
    .player-two{
    color: red; 
    }
    .sala-code{
    font-weight:500;
    margin-top:5px;
    }
    .sala{
    margin-bottom:5px;
    }
    @media(min-width:720px){
    .text{
    margin-top:135px;
    }
    }
    `;
    rootEl.appendChild(style);
    const buttonEl = rootEl.querySelector(".button");
    buttonEl.addEventListener("click", () => {
      state.isStarting(true, state.getState().playerIdInGameroom, () => {
        let opponentName = "";
        for (const key in state.getState().gameInRealTime) {
          if (key !== state.getState().playerIdInGameroom) {
            opponentName = state.getState().gameInRealTime[key].name;
          }
        }
        state.setOpponentIdInGameroom(opponentName);
        goTo("/waiting");
        handleRoute(location.pathname);
      });
    });
  }
}
