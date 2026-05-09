import { state, plays } from "../state";
import { goTo, handleRoute } from "../router";

export function playPage() {
  const rootEl = document.querySelector(".root");

  if (rootEl) {
    rootEl.innerHTML = `
    <div class="counter-circle">
    <span class="counter-number"></span>
    </div>
    <div class="hands-container">
    <hand-el class="tijera" type="tijera"></hand-el>
    <hand-el class="piedra" type="piedra"></hand-el>
    <hand-el class="papel" type="papel"></hand-el>
    </div>
    `;
    const tijeraEl = rootEl.querySelector(".tijera") as HTMLElement;
    const piedraEl = rootEl.querySelector(".piedra") as HTMLElement;
    const papelEl = rootEl.querySelector(".papel") as HTMLElement;
    const style = document.createElement("style");
    style.textContent = `
    .counter-circle {
        width: 243px;
        height: 243px;
        border-radius: 50%;
        border: 20px solid white;
        background: none;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 100px;
        font-family: "Odibee Sans";
        margin:0 auto;
        margin-top:85px;
        }
    .hands-container{
    display:flex;
    margin-top:auto;
    align-self:center;
    gap:15px;
    }
    
    `;
    rootEl.appendChild(style);
    const colors = ["#cccccc", "#666666", "#000000"];
    let count = 0;
    const maxCount = colors.length;
    const counterCircle = rootEl.querySelector(
      ".counter-circle",
    ) as HTMLElement;
    const counterNumber = rootEl.querySelector(".counter-number");

    let selectedChoice: plays = "" as plays;
    const interval = setInterval(() => {
      if (counterNumber) {
        counterNumber.textContent = String(count + 1);
      } else {
        clearInterval(interval);
      }
      if (counterCircle) {
        counterCircle.style.borderColor = colors[count];
      }
      count++;
      if (count >= maxCount) {
        clearInterval(interval);
        console.log("Timer terminado. Elección final:", selectedChoice);

        if (!selectedChoice) {
          console.log("No se seleccionó ninguna mano");
          return;
        }

        state.setChoiceInRtdb(
          selectedChoice,
          state.getState().playerIdInGameroom,
          () => {
            console.log("Elección guardada, esperando al oponente...");
            let hasNavigated = false;
            let waitingInterval: NodeJS.Timeout | null = null;
            let unsubscribe: (() => void) | null = null;
            const checkBothChoices = () => {
              if (hasNavigated) return;
              const currentState = state.getState();
              let opponentChoice = "";
              let myChoice = "";

              for (const key in currentState.gameInRealTime) {
                const playerData = currentState.gameInRealTime[key];
                if (key.includes(currentState.playerId)) {
                  myChoice = playerData.choice;
                } else {
                  opponentChoice = playerData.choice;
                }
              }

              // Si ambos ya eligieron
              if (
                myChoice &&
                opponentChoice &&
                myChoice !== "" &&
                opponentChoice !== ""
              ) {
                hasNavigated = true;
                if (waitingInterval) clearInterval(waitingInterval);
                if (unsubscribe) unsubscribe();
                console.log("Ambos eligieron. Navegando a Results...");

                state.setOpponentChoice(opponentChoice as plays);
                state.isStarting(false, currentState.playerIdInGameroom);

                goTo("/results");
                handleRoute(location.pathname);
              }
            };

            waitingInterval = setInterval(checkBothChoices, 100);
            // También suscribirse por si acaso
            unsubscribe = state.subscribe(checkBothChoices);
            setTimeout(() => {
              if (!hasNavigated) {
                console.error("Timeout esperando al oponente");
                if (waitingInterval) clearInterval(waitingInterval);
                if (unsubscribe) unsubscribe();
                goTo("/welcome");
                handleRoute(location.pathname);
              }
            }, 10000);
          },
        );
      }
    }, 1000);
    function resetHands() {
      tijeraEl.style.marginTop = "0";
      piedraEl.style.marginTop = "0";
      papelEl.style.marginTop = "0";
      tijeraEl.style.opacity = "1";
      piedraEl.style.opacity = "1";
      papelEl.style.opacity = "1";
    }
    tijeraEl.addEventListener("click", () => {
      resetHands();
      selectedChoice = "tijera";
      console.log("Elegí tijera");

      state.setChoice("tijera");

      piedraEl.style.marginTop = "100px";
      papelEl.style.marginTop = "100px";
      piedraEl.style.opacity = "0.5";
      papelEl.style.opacity = "0.5";
    });
    piedraEl.addEventListener("click", () => {
      resetHands();
      selectedChoice = "piedra";
      console.log("Elegí piedra");
      state.setChoice("piedra");

      tijeraEl.style.marginTop = "100px";
      papelEl.style.marginTop = "100px";
      tijeraEl.style.opacity = "0.5";
      papelEl.style.opacity = "0.5";
    });
    papelEl.addEventListener("click", () => {
      resetHands();
      selectedChoice = "papel";
      console.log("Elegí papel");
      state.setChoice("papel");

      piedraEl.style.marginTop = "100px";
      tijeraEl.style.marginTop = "100px";
      piedraEl.style.opacity = "0.5";
      tijeraEl.style.opacity = "0.5";
    });
  }
}
