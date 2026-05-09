import { goTo, handleRoute } from "../router";
export function welcomePage() {
  const rootEl = document.querySelector(".root");
  if (rootEl) {
    rootEl.innerHTML = `
    <text-el class="text" tag-text="h1"></text-el>
    <button-el class="button-top" text-button="Nuevo Juego"></button-el>
    <button-el class="button-bottom" text-button="Ingresar a una sala"></button-el>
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
    .button-top{
    margin-top:20px;
    margin-bottom:20px;
    }
    @media(min-width:720px){
    .text{
    margin-top:135px;
    }
    }
    `;
    rootEl.appendChild(style);
    const buttonTopEl = rootEl.querySelector(".button-top") as HTMLElement;
    buttonTopEl.addEventListener("click", () => {
      goTo("/login");
      handleRoute(location.pathname);
    });
    const buttonBottomEl = rootEl.querySelector(
      ".button-bottom",
    ) as HTMLElement;
    buttonBottomEl.addEventListener("click", () => {
      goTo("/join-gameroom");
      handleRoute(location.pathname);
    });
  }
}
