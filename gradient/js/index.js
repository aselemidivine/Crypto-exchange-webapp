let walletConnected = false;
let tokenSelected = false;

const overlayEl = document.querySelector(".overlay");
const connectModalEl = document.querySelector("#connect");
const closeConnectModalBtn = document.querySelector(".btn--cancel");
const tokenModalEl = document.querySelector("#select-sell");
const selectModalEl = document.querySelector("#select-buy");
const swapModalEl = document.querySelector(".modal--swap");
const connectBtn = document.querySelector(".btn--connect");
const selectEl = document.querySelector("#selected-acct");
const navBtn = document.querySelector(".nav--btn");
const secondConnectBtn = document.querySelector(".bright");
const bodyBtn = document.querySelector(".body--btn");
const openConnectModalPools = document.querySelectorAll("#open-connect-pools");
const walletStatusText = document.querySelector("#wallet-status");

overlayEl.addEventListener("click", () => {
  [tokenModalEl, selectModalEl, connectModalEl, swapModalEl].forEach((el) =>
    el?.classList.add("none")
  );
  overlayEl.classList.add("none");
});

closeConnectModalBtn?.addEventListener("click", () => {
  connectModalEl.classList.add("none");
  overlayEl.classList.add("none");
});

closeConnectModalBtn?.addEventListener("click", () => {
  connectModalEl.classList.add("none");
  overlayEl.classList.add("none");
});

openConnectModalPools.forEach((el) =>
  el.addEventListener("click", () => {
    overlayEl.classList.remove("none");
    connectModalEl.classList.remove("none");
  })
);

connectBtn?.addEventListener("click", () => {
  if (!selectEl.checked) {
    alert("Connect your wallet first!");
    return;
  }
  walletConnected = true;
  navBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 icon"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
 </svg> 0x2...`;
  secondConnectBtn.innerHTML = "Connected";
  if (walletStatusText) {
    walletStatusText.textContent = "Wallet Connected";
  }
  overlayEl.classList.add("none");
  connectModalEl.classList.add("none");
  checkSwapButtonState();
});

function checkSwapButtonState() {
  if (walletConnected) {
    bodyBtn.id = "swap-btn";
    bodyBtn.textContent = "Swap";
  } else {
    bodyBtn.id = "connect-btn";
    bodyBtn.textContent = "Connect Wallet";
  }
}