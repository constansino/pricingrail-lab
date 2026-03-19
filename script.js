const elements = {
  serviceLane: document.querySelector("#serviceLane"),
  buyerPosture: document.querySelector("#buyerPosture"),
  hourlyFloor: document.querySelector("#hourlyFloor"),
  hours: document.querySelector("#hours"),
  urgency: document.querySelector("#urgency"),
  trustScore: document.querySelector("#trustScore"),
  trustValue: document.querySelector("#trustValue"),
  paymentStyle: document.querySelector("#paymentStyle"),
  revisions: document.querySelector("#revisions"),
  outcome: document.querySelector("#outcome"),
  deliverables: document.querySelector("#deliverables"),
  layers: [...document.querySelectorAll('.stack input[type="checkbox"]')],
  floorPrice: document.querySelector("#floorPrice"),
  anchorPrice: document.querySelector("#anchorPrice"),
  flagshipPrice: document.querySelector("#flagshipPrice"),
  floorMeta: document.querySelector("#floorMeta"),
  anchorMeta: document.querySelector("#anchorMeta"),
  flagshipMeta: document.querySelector("#flagshipMeta"),
  anchorNote: document.querySelector("#anchorNote"),
  paymentNote: document.querySelector("#paymentNote"),
  riskNote: document.querySelector("#riskNote"),
  upgradeNote: document.querySelector("#upgradeNote"),
  clientSummary: document.querySelector("#clientSummary"),
  copySummary: document.querySelector("#copySummary"),
  walletAddress: document.querySelector("#walletAddress"),
  copyWallet: document.querySelector("#copyWallet")
};

const buyerFactor = {
  budget: 0.92,
  balanced: 1,
  premium: 1.12
};

const urgencyFactor = {
  normal: 1,
  tight: 1.14,
  rush: 1.3
};

const trustFactor = {
  1: 0.9,
  2: 0.96,
  3: 1,
  4: 1.08,
  5: 1.15
};

const serviceMeta = {
  "conversion sprint": "a conversion-focused delivery path with quick decision support",
  "offer rebuild": "an offer refresh designed to sharpen buyer clarity",
  "automation setup": "an automation lane that removes repeated manual work",
  "landing page build": "a landing page lane aimed at cleaner conversion flow",
  "analytics cleanup": "a reporting lane built around better decision visibility",
  "content system": "a content lane designed for repeatable output"
};

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Math.round(value));
}

function titleCase(text) {
  return text
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function buildAnchorNote(buyerPosture, serviceLane) {
  if (buyerPosture === "budget") {
    return "Use Anchor as the safe middle choice and make Floor visibly narrower so the buyer feels the cost of going cheap.";
  }

  if (buyerPosture === "premium") {
    return `Anchor should frame ${serviceMeta[serviceLane]}, while Flagship stays high enough to protect the value of speed and premium access.`;
  }

  return "Keep Anchor as the default recommendation, with Floor as a stripped-down path and Flagship as the premium expansion lane.";
}

function buildPaymentNote(paymentStyle, anchor) {
  if (paymentStyle === "half") {
    return `Suggested payment split: 50% upfront ${formatMoney(anchor * 0.5)} and 50% on delivery ${formatMoney(anchor * 0.5)}.`;
  }

  if (paymentStyle === "monthly") {
    return `Suggested billing: bill monthly at ${formatMoney(anchor)} if delivery spans beyond one cycle, and treat overflow as a separate quote.`;
  }

  return `Suggested payment split: 50% deposit ${formatMoney(anchor * 0.5)}, 30% midpoint ${formatMoney(anchor * 0.3)}, and 20% final ${formatMoney(anchor * 0.2)}.`;
}

function buildRiskNote(urgency, trustScore, revisions) {
  if (urgency === "rush") {
    return "Rush timing is the main risk. Keep the rush premium explicit and lock client response windows before committing.";
  }

  if (Number(trustScore) <= 2) {
    return "Trust is still light, so sell clarity, speed, and execution quality instead of promising hard business outcomes.";
  }

  if (Number(revisions) >= 3) {
    return "Revision load is the likely margin leak. Treat extra rounds as paid scope changes instead of free labor.";
  }

  return "Primary risk is quiet scope drift. Keep written boundaries tight and route extras into a separate paid lane.";
}

function calculatePricing() {
  const serviceLane = elements.serviceLane.value;
  const buyerPosture = elements.buyerPosture.value;
  const hourlyFloor = Number(elements.hourlyFloor.value) || 0;
  const hours = Number(elements.hours.value) || 0;
  const urgency = elements.urgency.value;
  const trustScore = elements.trustScore.value;
  const paymentStyle = elements.paymentStyle.value;
  const revisions = Number(elements.revisions.value);
  const outcome = elements.outcome.value.trim();
  const deliverables = elements.deliverables.value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const layers = elements.layers.filter((item) => item.checked).map((item) => item.value);

  const base =
    hourlyFloor *
    hours *
    buyerFactor[buyerPosture] *
    urgencyFactor[urgency] *
    trustFactor[trustScore];
  const revisionLoad = 1 + Math.max(0, revisions - 2) * 0.06;
  const layerValue = layers.length * Math.max(hourlyFloor, 170);
  const anchor = base * revisionLoad + layerValue;
  const floor = anchor * 0.74;
  const flagship = anchor * 1.34 + hourlyFloor * 3;

  elements.trustValue.textContent = `${trustScore} / 5`;
  elements.floorPrice.textContent = formatMoney(floor);
  elements.anchorPrice.textContent = formatMoney(anchor);
  elements.flagshipPrice.textContent = formatMoney(flagship);

  elements.floorMeta.textContent = "Narrowest price rail with fewer layers and tighter approvals.";
  elements.anchorMeta.textContent = `Best anchor for ${serviceMeta[serviceLane]}.`;
  elements.flagshipMeta.textContent = "Adds faster handling, wider support, and premium access.";

  elements.anchorNote.textContent = buildAnchorNote(buyerPosture, serviceLane);
  elements.paymentNote.textContent = buildPaymentNote(paymentStyle, anchor);
  elements.riskNote.textContent = buildRiskNote(urgency, trustScore, revisions);
  elements.upgradeNote.textContent = layers.length
    ? `${layers.map(titleCase).join(", ")} can be framed as visible value layers now and used as upgrade triggers later.`
    : "No value layers are selected yet, so the price competes more directly on cost. Add one or two visible layers to widen perceived value.";

  elements.clientSummary.value = [
    `Recommended pricing rail for ${serviceLane}:`,
    ``,
    `Main outcome: ${outcome || "Clarify the client outcome before sending the summary."}`,
    `Core deliverables: ${deliverables.length ? deliverables.slice(0, 5).join(", ") : "To be defined"}.`,
    ``,
    `Pricing rails:`,
    `Floor ${formatMoney(floor)} for a narrower version of the work.`,
    `Anchor ${formatMoney(anchor)} as the recommended price.`,
    `Flagship ${formatMoney(flagship)} for faster access and broader support.`,
    ``,
    `Anchor note: ${buildAnchorNote(buyerPosture, serviceLane)}`,
    `Risk note: ${buildRiskNote(urgency, trustScore, revisions)}`,
    `Payment note: ${buildPaymentNote(paymentStyle, anchor)}`,
    `Value layers: ${layers.length ? layers.map(titleCase).join(", ") : "None selected yet"}.`,
    `Commercial framing: keep Anchor as the safest buying choice, make Floor clearly narrower, and let Flagship protect the value of speed and extra access.`
  ].join("\n");
}

async function copyText(text, button) {
  const original = button.textContent;

  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch (error) {
    button.textContent = "Copy failed";
  }

  window.setTimeout(() => {
    button.textContent = original;
  }, 1200);
}

[
  elements.serviceLane,
  elements.buyerPosture,
  elements.hourlyFloor,
  elements.hours,
  elements.urgency,
  elements.trustScore,
  elements.paymentStyle,
  elements.revisions,
  elements.outcome,
  elements.deliverables,
  ...elements.layers
].forEach((element) => {
  element.addEventListener("input", calculatePricing);
  element.addEventListener("change", calculatePricing);
});

elements.copySummary.addEventListener("click", () => {
  copyText(elements.clientSummary.value, elements.copySummary);
});

elements.copyWallet.addEventListener("click", () => {
  copyText(elements.walletAddress.textContent.trim(), elements.copyWallet);
});

calculatePricing();
