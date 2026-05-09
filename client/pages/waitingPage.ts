import { goTo, handleRoute } from "../router";
import { state } from "../state";
interface Player {
  choice: string;
  name: string;
  online: boolean;
  start: boolean;
}

export function waitingPage() {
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
    const score = state.calculateScore();

    rootEl.innerHTML = `
        <div class="header">
        <div class="players">
        <p class="player-one">${state.data.currentGame.name}:${score.playerScore}</p>
        <p class="player-two">${state.data.opponentName}:${score.opponentScore}</p>
        </div>
        <div class="sala-info">
        <p class="sala">Sala</p>
        <p class="sala-code">${state.getState().gameroomId}</p>
        </div>
        </div>
        <text-el class="text" tag-text="wait"></text-el>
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

    const checkIfBothReady = () => {
      const players = Object.values(state.getState().gameInRealTime) as {
        name: string;
        choice: string;
        online: boolean;
        start: boolean;
      }[];
      const allStart =
        players.length === 2 &&
        players.every((player) => player.start === true);
      if (allStart) {
        goTo("/play");
        handleRoute(location.pathname);
      } else {
        console.log("Esperando a que tu contrincante pulse Jugar!");
      }
    };
    checkIfBothReady();
    state.subscribe(checkIfBothReady);
  }
}
