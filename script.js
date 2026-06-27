const form = document.querySelector("#skinForm");
const previewInput = document.querySelector("#skinImages");
const previewGrid = document.querySelector("#previewGrid");
const recommendation = document.querySelector("#recommendation");

const concernLabels = {
  acne: "breakouts",
  redness: "redness",
  pigmentation: "uneven tone",
  texture: "texture",
  dehydration: "dehydration",
  aging: "fine lines",
};

const productMap = {
  dry: {
    cleanser: "cream or milk cleanser",
    moisturizer: "ceramide-rich moisturizer",
    active: "low-strength lactic acid once weekly",
  },
  oily: {
    cleanser: "gentle gel cleanser",
    moisturizer: "light gel-cream moisturizer",
    active: "2% salicylic acid two or three nights weekly",
  },
  combination: {
    cleanser: "balanced gel cleanser",
    moisturizer: "light lotion on T-zone and richer cream on dry patches",
    active: "niacinamide serum",
  },
  normal: {
    cleanser: "gentle daily cleanser",
    moisturizer: "simple barrier-support moisturizer",
    active: "vitamin C or niacinamide serum",
  },
  sensitive: {
    cleanser: "fragrance-free non-foaming cleanser",
    moisturizer: "barrier repair moisturizer",
    active: "azelaic acid at low frequency after patch testing",
  },
  unsure: {
    cleanser: "gentle fragrance-free cleanser",
    moisturizer: "medium-weight moisturizer",
    active: "one mild active at a time after two calm weeks",
  },
};

previewInput.addEventListener("change", () => {
  previewGrid.innerHTML = "";
  [...previewInput.files].slice(0, 8).forEach((file) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const item = document.createElement("div");
      item.className = "preview-item";
      item.innerHTML = `<img src="${reader.result}" alt="Uploaded skin area preview"><span>${file.name}</span>`;
      previewGrid.append(item);
    });
    reader.readAsDataURL(file);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const skinType = data.get("skinType");
  const concerns = data.getAll("concerns");
  const symptoms = data.getAll("symptoms");
  const triggers = data.getAll("triggers");
  const areas = data.getAll("areas");
  const sensitivity = data.get("sensitivity");
  const climate = data.get("climate");
  const cleanser = data.get("cleanser");
  const sunExposure = Number(data.get("sunExposure"));
  const experience = data.get("experience");
  const notes = String(data.get("photoNotes") || "").trim();
  const imageCount = previewInput.files.length;

  const base = productMap[skinType] || productMap.unsure;
  const plan = buildPlan({ base, skinType, concerns, symptoms, triggers, areas, sensitivity, climate, cleanser, sunExposure, experience, notes, imageCount });
  renderPlan(plan);
});

function buildPlan(profile) {
  const morning = [
    `Cleanse with a ${profile.base.cleanser}.`,
    "Apply a hydrating layer on slightly damp skin.",
    `Use ${profile.base.moisturizer}.`,
    "Finish with broad-spectrum SPF 30 or higher.",
  ];

  const night = [
    "Cleanse gently and avoid scrubbing.",
    "Use a treatment only on calm, dry skin.",
    `Apply ${profile.base.moisturizer} to seal the routine.`,
  ];

  const insights = [];
  const cautions = [];

  if (profile.concerns.includes("acne")) {
    night.splice(1, 0, "Use salicylic acid or benzoyl peroxide as a spot-focused step, starting two nights weekly.");
    insights.push("Breakout-prone skin usually does better with fewer heavy layers and consistent cleansing after sweat.");
  }

  const sensitivePattern = profile.sensitivity === "high" || profile.skinType === "sensitive" || profile.symptoms.length >= 2;

  if (profile.concerns.includes("redness") || sensitivePattern) {
    morning.splice(1, 0, "Choose niacinamide, panthenol, centella, ceramides, or colloidal oatmeal instead of strong exfoliants.");
    cautions.push("Patch test new products for 24-48 hours and avoid fragrance-heavy or high-preservative formulas.");
  }

  if (profile.concerns.includes("pigmentation")) {
    morning.splice(2, 0, "Add vitamin C, niacinamide, or alpha arbutin if your skin tolerates it.");
    insights.push("Uneven tone care depends heavily on daily sunscreen and patience over 8-12 weeks.");
  }

  if (profile.concerns.includes("texture")) {
    night.splice(1, 0, `Add ${profile.base.active}, then pause if skin feels tight or stingy.`);
  }

  if (profile.concerns.includes("dehydration") || profile.skinType === "dry") {
    morning.splice(1, 0, "Layer glycerin, hyaluronic acid, or beta-glucan before moisturizer.");
    night.push("For facial-sensitive dryness, consider ceramide or colloidal oatmeal-based emollients.");
    insights.push("Tightness can happen even on oily skin, so hydration and oil control should be separated.");
  }

  if (profile.concerns.includes("aging")) {
    night.splice(1, 0, "Consider a gentle retinoid one or two nights weekly, never on irritated skin.");
    cautions.push("Avoid retinoids during pregnancy or breastfeeding unless a clinician approves.");
  }

  if (profile.climate === "humid" && profile.skinType !== "dry") {
    insights.push("In humid weather, choose lighter layers and keep sunscreen texture comfortable enough to reapply.");
  }

  if (profile.climate === "dry" || profile.climate === "cold") {
    insights.push("Dry air calls for richer moisturizer at night and less frequent exfoliation.");
  }

  if (profile.cleanser === "scrub") {
    cautions.push("Swap physical scrubs for a gentle cleanser while you rebuild the skin barrier.");
  }

  if (profile.cleanser === "foaming" && sensitivePattern) {
    cautions.push("If foaming cleanser leaves tightness, switch to a mild acidic, non-irritating, fragrance-free cleanser.");
  }

  if (profile.triggers.includes("fragrance")) {
    cautions.push("Use fragrance-free products and keep the routine minimal when introducing new cosmetics.");
  }

  if (profile.triggers.includes("weather") || profile.triggers.includes("pollution")) {
    insights.push("Weather changes and pollution can disturb the skin barrier, so barrier repair and sunscreen matter more than adding many actives.");
  }

  if (profile.triggers.includes("stress")) {
    insights.push("The paper notes stress can contribute to skin reactivity, so track flare-ups alongside sleep and stress patterns.");
  }

  if (profile.sunExposure > 6) {
    morning.push("Reapply sunscreen every two hours outdoors, and use a hat or shade when possible.");
  }

  if (profile.sunExposure <= 6) {
    insights.push("Daily broad-spectrum SPF 30+ remains important, especially for redness, sensitivity, and post-breakout dark marks.");
  }

  if (profile.experience === "simple") {
    night.push("Keep this routine steady for two weeks before adding another active.");
  }

  if (sensitivePattern) {
    insights.push("This plan follows the paper's sensitive-skin approach: questionnaire-based context, trigger avoidance, gentle cleansing, emollients, and individualized product selection.");
    cautions.push("If burning, itching, peeling, or hives continue, try a two-week simplified routine and seek dermatology advice if symptoms persist.");
  }

  const areaAdvice = buildAreaAdvice(profile.areas, profile.concerns);
  const imageInsight = buildImageInsight(profile.imageCount, profile.notes);

  return {
    title: `${titleCase(profile.skinType || "unsure")} skin starter plan`,
    tags: [
      profile.skinType || "unsure",
      profile.sensitivity + " sensitivity",
      ...profile.concerns.map((concern) => concernLabels[concern]),
      ...profile.symptoms.map((symptom) => symptom.replace("-", " ")),
    ],
    morning,
    night,
    insights,
    cautions,
    areaAdvice,
    imageInsight,
    sourceNote: "Evidence base: Pandhi et al. (2025), Spectrum of sensitive skin in India, Frontiers in Medicine.",
  };
}

function buildAreaAdvice(areas, concerns) {
  if (!areas.length) {
    return ["Select face areas to make the plan more targeted."];
  }

  return areas.map((area) => {
    if (area === "forehead" && concerns.includes("texture")) return "Forehead: keep hair products away from skin and use exfoliating actives sparingly.";
    if (area === "cheeks" && concerns.includes("redness")) return "Cheeks: prioritize barrier repair and avoid hot water.";
    if (area === "nose" && concerns.includes("texture")) return "Nose: use salicylic acid only on congested areas instead of the whole face.";
    if (area === "chin" && concerns.includes("acne")) return "Chin: track cycle, stress, and mask friction patterns.";
    if (area === "under-eye") return "Under-eye: use moisturizer and sunscreen; avoid strong actives close to the lash line.";
    if (area === "jawline" && concerns.includes("acne")) return "Jawline: watch for friction, hair products, and recurring deep breakouts.";
    return `${titleCase(area)}: treat this area gently and compare photos weekly in the same lighting.`;
  });
}

function buildImageInsight(imageCount, notes) {
  if (!imageCount && !notes) {
    return "Add clear, evenly lit face-area photos and short notes to make the plan easier to compare over time.";
  }

  const photoText = imageCount === 1 ? "1 photo" : `${imageCount} photos`;
  if (imageCount && notes) {
    return `Using ${photoText} plus your photo notes: ${notes}`;
  }

  if (imageCount) {
    return `Using ${photoText} as a private visual reference. For best comparisons, retake photos weekly in the same light.`;
  }

  return `Using your photo notes: ${notes}`;
}

function renderPlan(plan) {
  recommendation.classList.remove("empty-state");
  recommendation.innerHTML = `
    <div>
      <p class="eyebrow">Personal recommendation</p>
      <h2>${escapeHtml(plan.title)}</h2>
    </div>
    <div class="tags">${plan.tags.filter(Boolean).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    <div class="routine-grid">
      ${routineCard("Morning", plan.morning)}
      ${routineCard("Night", plan.night)}
    </div>
    <div class="insight-card">
      <h3>Area guidance</h3>
      <ul>${plan.areaAdvice.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
    <div class="insight-card">
      <h3>Photo context</h3>
      <p>${escapeHtml(plan.imageInsight)}</p>
    </div>
    <div class="insight-card">
      <h3>Source used</h3>
      <p>${escapeHtml(plan.sourceNote)}</p>
    </div>
    ${plan.insights.length ? `<div class="insight-card"><h3>Why this fits</h3><ul>${plan.insights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>` : ""}
    ${plan.cautions.length ? `<div class="insight-card warning"><h3>Use extra care</h3><ul>${plan.cautions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>` : ""}
  `;
}

function routineCard(title, items) {
  return `
    <div class="routine-card">
      <h3>${title}</h3>
      <ol>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>
    </div>
  `;
}

function titleCase(value) {
  return value
    .replace("-", " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
