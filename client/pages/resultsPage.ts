import { goTo, handleRoute } from "../router";
import { state } from "../state";
let isInResultsPage = false;
export function resultsPage() {
  isInResultsPage = true;
  const rootEl = document.querySelector(".root");
  if (rootEl) {
    rootEl.innerHTML = `

    <hand-el class="pc-hand" type="${state.getState().currentGame.opponentChoice}"></hand-el>
    <hand-el class="my-hand" type="${state.getState().currentGame.choice}"></hand-el>
    `;
    const pcHandEl = rootEl.querySelector(".pc-hand") as HTMLElement | null;
    const myHandEl = rootEl.querySelector(".my-hand") as HTMLElement | null;
    if (pcHandEl) {
      pcHandEl.style.marginBottom = "auto";
      pcHandEl.style.transform = "rotate(180deg)";
      pcHandEl.style.alignSelf = "center";
    }
    if (myHandEl) {
      myHandEl.style.marginTop = "auto";
      myHandEl.style.alignSelf = "center";
    }
    state.whoWins(
      state.getState().currentGame.choice,
      state.getState().currentGame.opponentChoice,
    );

    const scores = state.calculateScore();
    const interval = setInterval(() => {
      if (state.getState().currentGame.gameResult === "draw") {
        isInResultsPage = false;
        goTo("/instructions-page");
        handleRoute(location.pathname);
        clearInterval(interval);
      } else if (state.getState().currentGame.gameResult === "lose") {
        const lose = document.createElement("div");
        lose.innerHTML = `
          <star-el class="star" color-star="red"></star-el>
          <score-el my-score="${scores.playerScore}" pc-score="${scores.opponentScore}"></score-el>
          <button-el class="button" text-button="Volver a jugar"></button-el>
          `;
        const starEl = lose.querySelector(".star") as HTMLElement;
        lose.style.position = "absolute";
        lose.style.backgroundColor = "rgba(255, 0, 0 ,0.5)";
        lose.style.top = "0";
        lose.style.left = "0";
        lose.style.right = "0";
        lose.style.bottom = "0";
        lose.style.margin = "0 auto";
        lose.style.display = "flex";
        lose.style.flexDirection = "column";
        lose.style.justifyContent = "center";
        lose.style.alignItems = "center";
        lose.style.gap = "10px";
        starEl.style.opacity = "1";
        const buttonEl = lose.querySelector(".button");
        if (buttonEl) {
          buttonEl.addEventListener("click", () => {
            state.isStarting(true, state.getState().playerIdInGameroom, () => {
              isInResultsPage = false;
              goTo("/waiting");
              handleRoute(location.pathname);
            });
          });
        }
        rootEl.appendChild(lose);
        clearInterval(interval);
      } else if (state.getState().currentGame.gameResult === "win") {
        const win = document.createElement("div");
        win.innerHTML = `
        <star-el class="star" color-star="green"></star-el>
        <score-el my-score="${scores.playerScore}" pc-score="${scores.opponentScore}"></score-el>
        <button-el class="button" text-button="Volver a jugar"></button-el>
        `;
        const starEl = win.querySelector(".star") as HTMLElement;
        win.style.position = "absolute";
        win.style.backgroundColor = "rgba(0, 128, 0, 0.5)";
        win.style.top = "0";
        win.style.left = "0";
        win.style.right = "0";
        win.style.bottom = "0";
        win.style.margin = "0 auto";
        win.style.display = "flex";
        win.style.flexDirection = "column";
        win.style.justifyContent = "center";
        win.style.alignItems = "center";
        win.style.gap = "10px";
        starEl.style.opacity = "1";
        const buttonEl = win.querySelector(".button");
        if (buttonEl) {
          buttonEl.addEventListener("click", () => {
            state.isStarting(true, state.getState().playerIdInGameroom, () => {
              isInResultsPage = false;
              goTo("/waiting");
              handleRoute(location.pathname);
            });
          });
        }
        rootEl.appendChild(win);
        clearInterval(interval);
      }
    }, 3000);
  }
}

// import { goTo, handleRoute } from "../router";
// import { state } from "../state";

// let hasInitialized = false;

// export function resultsPage() {
//   if (hasInitialized) return;
//   hasInitialized = true;

//   const rootEl = document.querySelector(".root");
//   if (!rootEl) return;

//   const current = state.getState().currentGame;
//   const myChoice = current.choice || "";
//   const opponentChoice = current.opponentChoice || "";

//   // Render inicial de las manos
//   rootEl.innerHTML = `
//     <hand-el class="pc-hand" type="${opponentChoice}"></hand-el>
//     <hand-el class="my-hand" type="${myChoice}"></hand-el>
//   `;

//   const pcHand = rootEl.querySelector(".pc-hand") as HTMLElement;
//   const myHand = rootEl.querySelector(".my-hand") as HTMLElement;

//   if (pcHand) {
//     pcHand.style.marginBottom = "auto";
//     pcHand.style.transform = "rotate(180deg)";
//   }
//   if (myHand) {
//     myHand.style.marginTop = "auto";
//   }

//   // Calcular resultado
//   state.whoWins(myChoice, opponentChoice);

//   // Esperar 3 segundos y mostrar resultado
//   setTimeout(() => {
//     const result = state.getState().currentGame.gameResult; // Asegurate que el nombre coincida con tu state
//     const scores = state.calculateScore();

//     if (result === "draw") {
//       goTo("/instructions-page");
//       handleRoute(location.pathname);
//       return;
//     }

//     // Overlay de victoria o derrota
//     const isWin = result === "win";
//     const overlay = document.createElement("div");

//     overlay.innerHTML = `
//       <star-el class="star" color-star="${isWin ? "green" : "red"}"></star-el>
//       <score-el my-score="${scores.playerScore}" pc-score="${scores.opponentScore}"></score-el>
//       <button-el class="button" text-button="Volver a jugar"></button-el>
//     `;

//     // Estilos del overlay
//     Object.assign(overlay.style, {
//       position: "absolute",
//       top: "0",
//       left: "0",
//       right: "0",
//       bottom: "0",
//       backgroundColor: isWin
//         ? "rgba(0, 128, 0, 0.65)"
//         : "rgba(255, 0, 0, 0.65)",
//       display: "flex",
//       flexDirection: "column",
//       justifyContent: "center",
//       alignItems: "center",
//       gap: "20px",
//       zIndex: "10",
//     });

//     const button = overlay.querySelector(".button") as HTMLElement;
//     if (button) {
//       button.addEventListener("click", () => {
//         state.isStarting(true, state.getState().playerIdInGameroom, () => {
//           goTo("/waiting");
//           handleRoute(location.pathname);
//         });
//       });
//     }

//     rootEl.appendChild(overlay);
//   }, 3000);
// }
