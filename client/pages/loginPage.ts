import { state } from "../state";
import { goTo, handleRoute } from "../router";
export function loginPage() {
  const rootEl = document.querySelector(".root");
  if (rootEl) {
    rootEl.innerHTML = `
    <text-el class="text" tag-text="h1"></text-el>
    <h1 class="name-title">Tu nombre</h1>
    <input class="input" type="text" name="name"/>
    <button-el class="button" text-button="Empezar"></button-el>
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
    .button{
    margin-top:20px;
    margin-bottom:20px;
    }
    .name-title{
    font-size:45px;
    text-align:center;
    font-family:"Odibee Sans", sans-serif;
    font-weight:400;
    margin:0;
    }
    .input{
    width:322px;
    height:87px;
    font-family:"Odibee Sans", sans-serif;
    font-size: 45px;
    margin:0 auto;
    border-radius:10px;
    border:solid 10px #001997;
    text-align:center;
    }
    @media(min-width:720px){
    .text{
    margin-top:135px;
    }
    }
    `;
    rootEl.appendChild(style);
    const buttonEl = rootEl.querySelector(".button") as HTMLElement;
    const inputEl = rootEl.querySelector(
      'input[name="name"]',
    ) as HTMLInputElement;
    buttonEl.addEventListener("click", () => {
      const nameValue = inputEl.value;
      if (!state.getState().gameroomId) {
        if (nameValue !== "") {
          state.setName(nameValue);
          state.signUp(() => {
            state.setPlayerId(() => {
              state.createGameroom(() => {
                state.setGameroomKey(() => {
                  const playerIdInGameroom =
                    "playerOneId_" + state.getState().playerId;
                  state.getState().playerIdInGameroom = playerIdInGameroom;
                  state.listenDatabase();
                  goTo("/share-code");
                  handleRoute(location.pathname);
                });
              });
            });
          });
        } else {
          console.log("Por favor completa la casilla con tu nombre");
        }
      } else {
        if (nameValue !== "") {
          state.setName(nameValue);
          state.signUp(() => {
            state.setPlayerId(() => {
              state.setGameroomKey(async () => {
                const { canJoin, role } = await state.checkGameroomCapacity();
                if (canJoin) {
                  state.setPlayerIdInGameroom(role);
                  state.joinGameroom(() => {
                    state.listenDatabase();
                    goTo("/share-code");
                    handleRoute(location.pathname);
                  });
                } else {
                  goTo("/gameroom-is-full");
                  handleRoute(location.pathname);
                }
              });
            });
          });
        } else {
          console.log("Por favor completa la casilla con tu nombre");
        }
      }
    });
  }
}
