"use strict";
// === Global State ===
let walletConnected = false;
let tokenSelected = false;
let selectedSellToken = "ETH";
let selectedBuyToken = "GRAY";

// === DOM Elements ===
const overlayEl = document.querySelector(".overlay");
const tokenModalEl = document.querySelector("#select-sell");
const selectModalEl = document.querySelector("#select-buy");
const connectModalEl = document.querySelector("#connect");
const swapModalEl = document.querySelector(".modal--swap");

const closeSelectModalBtn = document.querySelector("#close-select");
const closeTokenModalBtn = document.querySelector("#close-token");
const closeConnectModalBtn = document.querySelector(".btn--cancel");
const closeSwapModalBtn = document.querySelector(".btn--reject");

const openTokenModalBtn = document.querySelector("#open-token");
const openSelectModalBtn = document.querySelector("#open-select");
const selectTokenBtn = document.querySelector(".select--btn");
const openConnectModal = document.querySelectorAll("#open-connect");
const navBtn = document.querySelector(".nav--btn");
const selectEl = document.querySelector("#selected-acct");
const connectBtn = document.querySelector(".btn--connect");
const bodyBtn = document.querySelector(".body--btn");

const sellInput = document.getElementById("sell-input");
const buyOutput = document.getElementById("buy-output");
const sellAmountText = document.querySelector(".sell .info--amount");
const buyAmountText = document
  .querySelectorAll(".body--figure")[1]
  .querySelector(".info--amount");

const tokenCards = document.querySelectorAll("#token-card");
const buyTokenCards = document.querySelectorAll("#select-buy .order--card");

// === CoinGecko Mapping ===
const tokenIdMap = {
  ETH: "ethereum",
  USDC: "usd-coin",
  USDT: "tether",
  WBTC: "wrapped-bitcoin",
  USDe: "usde",
  GRAY: "gradient",
};
const tokenPrices = {}; // populated dynamically

// === Fetch live prices ===
async function fetchTokenPrices() {
  const ids = Object.values(tokenIdMap)
    .filter((id) => id)
    .join(",");
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
    );
    const data = await res.json();
    for (const [sym, id] of Object.entries(tokenIdMap)) {
      if (id && data[id]?.usd != null) tokenPrices[sym] = data[id].usd;
    }
    tokenPrices.GRAY = 1.23; // mock price for GRAY
    updateBuyAmount();
  } catch (err) {
    console.error("Price fetch error", err);
  }
}

// === Conversion logic ===
function updateBuyAmount() {
  const amt = parseFloat(sellInput.value);
  if (!amt || isNaN(amt)) {
    buyOutput.textContent = "0";
    sellAmountText.textContent = "$0";
    buyAmountText.textContent = "$0";
    return;
  }
  const sp = tokenPrices[selectedSellToken] || 0;
  const bp = tokenPrices[selectedBuyToken] || 0;
  if (!sp || !bp) return;
  const buyVal = (amt * sp) / bp;
  sellAmountText.textContent = `$${(amt * sp).toFixed(2)}`;
  buyAmountText.textContent = `$${(buyVal * bp).toFixed(2)}`;
  buyOutput.textContent = buyVal.toFixed(6);
}

// === Modal handling ===
overlayEl.addEventListener("click", () => {
  [tokenModalEl, selectModalEl, connectModalEl, swapModalEl].forEach((el) =>
    el?.classList.add("none")
  );
  overlayEl.classList.add("none");
});
closeTokenModalBtn?.addEventListener("click", () => {
  tokenModalEl.classList.add("none");
  overlayEl.classList.add("none");
});
closeSelectModalBtn?.addEventListener("click", () => {
  selectModalEl.classList.add("none");
  overlayEl.classList.add("none");
});
closeConnectModalBtn?.addEventListener("click", () => {
  connectModalEl.classList.add("none");
  overlayEl.classList.add("none");
});
closeSwapModalBtn?.addEventListener("click", () => {
  swapModalEl.classList.add("none");
  overlayEl.classList.add("none");
  tokenSelected = false;
});

// === Wallet connect ===
openConnectModal.forEach((el) =>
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
  overlayEl.classList.add("none");
  connectModalEl.classList.add("none");
  checkSwapButtonState();
});

// === Token selection triggers ===
openTokenModalBtn?.addEventListener("click", () => {
  overlayEl.classList.remove("none");
  tokenModalEl.classList.remove("none");
});
openSelectModalBtn?.addEventListener("click", () => {
  overlayEl.classList.remove("none");
  selectModalEl.classList.remove("none");
});
selectTokenBtn?.addEventListener("click", () => {
  if (!walletConnected) {
    alert("Connect your wallet first!");
    return;
  }
  tokenSelected = true;
  document.querySelector(".selected").innerHTML = `
    <img src="/assets/fav.png" class="img" /> GRAY <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 icon">
    <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
</svg></svg>`;
  document.querySelector(".selected").classList.remove("buy");
  document.querySelector("#token-input").disabled = false;
  document.querySelector("#token-input").value = 1;
  checkSwapButtonState();
  selectModalEl.classList.add("none");
  overlayEl.classList.add("none");
});

// === Swap button ===
bodyBtn?.addEventListener("click", () => {
  if (bodyBtn.id === "swap-btn") {
    // Show modal
    overlayEl.classList.remove("none");
    swapModalEl.classList.remove("none");

    // === Get values
    const amount = parseFloat(sellInput.value);
    const sellPrice = tokenPrices[selectedSellToken] || 0;
    const buyPrice = tokenPrices[selectedBuyToken] || 0;

    let sellDollar = 0;
    let buyAmount = 0;
    let buyDollar = 0;

    if (!isNaN(amount) && amount > 0 && sellPrice && buyPrice) {
      sellDollar = amount * sellPrice;
      buyAmount = sellDollar / buyPrice;
      buyDollar = buyAmount * buyPrice;
    }

    document.getElementById("modal-sell-amount").textContent = `${
      !isNaN(amount) && amount > 0 ? amount : 0
    } ${selectedSellToken}`;
    document.getElementById(
      "modal-sell-dollar"
    ).textContent = `$${sellDollar.toFixed(2)}`;

    const modalBuyAmt = document.getElementById("modal-buy-amount");
    const modalBuyDollar = document.getElementById("modal-buy-dollar");

    if (modalBuyAmt && modalBuyDollar) {
      modalBuyAmt.textContent = `≈ ${buyAmount.toFixed(4)} ${selectedBuyToken}`;
      modalBuyDollar.textContent = `$${buyDollar.toFixed(2)}`;
    }
  } else {
    overlayEl.classList.remove("none");
    connectModalEl.classList.remove("none");
  }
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

// === Token card click handlers ===
tokenCards.forEach((card) => {
  card.addEventListener("click", () => {
    selectedSellToken = card.querySelector(".order--text").textContent.trim();
    openTokenModalBtn.innerHTML = card.innerHTML;
    tokenModalEl.classList.add("none");
    overlayEl.classList.add("none");
    updateBuyAmount();
  });
});
buyTokenCards.forEach((card) => {
  card.querySelector(".select--btn")?.addEventListener("click", () => {
    selectedBuyToken = card.querySelector(".order--text").textContent.trim();
    openSelectModalBtn.innerHTML = card.querySelector(".order--info").innerHTML;
    selectModalEl.classList.add("none");
    overlayEl.classList.add("none");
    updateBuyAmount();
  });
});

// buyTokenCards.forEach((card) => {
//   card.querySelector(".select--btn")?.addEventListener("click", () => {
//     const tokenName = card.querySelector(".order--title .main").textContent.trim();

//     if (tokenName === "GRAY") {
//       selectedBuyToken = tokenName;
//       openSelectModalBtn.innerHTML = card.querySelector(".order--info").innerHTML;
//       selectModalEl.classList.add("none");
//       overlayEl.classList.add("none");
//       updateBuyAmount();
//     } else {
//       alert("Only GRAY is selectable at this time.");
//     }
//   });
// });

// === Input listener ===
sellInput.addEventListener("input", updateBuyAmount);

// === Initialize ===
window.addEventListener("DOMContentLoaded", () => {
  fetchTokenPrices();
  setInterval(fetchTokenPrices, 60000);
});
