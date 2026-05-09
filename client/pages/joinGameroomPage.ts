import { goTo, handleRoute } from "../router";
import { state } from "../state";

export function joinGameroomPage() {
  const rootEl = document.querySelector(".root");
  if (rootEl) {
    rootEl.innerHTML = `
    <text-el class="text" tag-text="h1"></text-el>
    <input class="input" type="text" placeholder="código" name="code" />
    <button-el class="button" text-button="Ingresar a la sala"></button-el>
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
      'input[name="code"]',
    ) as HTMLInputElement;
    buttonEl.addEventListener("click", () => {
      const codeValue = inputEl.value;
      const currentState = state.getState();
      currentState.gameroomId = codeValue;
      state.setState(currentState);
      goTo("/login");
      handleRoute(location.pathname);
    });
  }
}
