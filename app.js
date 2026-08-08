const demoAds = [
  {
    id: "ad-001",
    platform: "TikTok",
    niche: "Fitness",
    market: "US",
    creativeType: "Video",
    advertiser: "PostureLab",
    engagement: 184200,
    likes: 72100,
    comments: 6400,
    shares: 18500,
    views: 870000,
    hook: "Your desk setup is quietly wrecking your posture",
    hookType: "Problem",
    angle: "Pain relief through a simple daily posture routine",
    audience: "Remote workers and students",
    emotion: "Relief",
    product: "LED posture trainer",
    score: 92,
    saved: true,
  },
  {
    id: "ad-002",
    platform: "Facebook",
    niche: "Beauty",
    market: "France",
    creativeType: "Image",
    advertiser: "GlowPatch",
    engagement: 96300,
    likes: 42100,
    comments: 2900,
    shares: 8200,
    views: 410000,
    hook: "I replaced three skincare steps with this patch",
    hookType: "Benefit",
    angle: "Simplifies the beauty routine while saving time",
    audience: "Busy skincare shoppers",
    emotion: "Confidence",
    product: "Hydrogel glow patches",
    score: 86,
    saved: false,
  },
  {
    id: "ad-003",
    platform: "Instagram",
    niche: "Home",
    market: "UK",
    creativeType: "Carousel",
    advertiser: "CleanNest",
    engagement: 68250,
    likes: 28700,
    comments: 1800,
    shares: 6100,
    views: 220000,
    hook: "This tiny tool made my kitchen look new again",
    hookType: "Curiosity",
    angle: "Before and after home refresh with low effort",
    audience: "Apartment renters and home organizers",
    emotion: "Satisfaction",
    product: "Detail cleaning brush set",
    score: 79,
    saved: true,
  },
  {
    id: "ad-004",
    platform: "TikTok",
    niche: "Pet",
    market: "Canada",
    creativeType: "Video",
    advertiser: "PawPilot",
    engagement: 121900,
    likes: 53600,
    comments: 4100,
    shares: 10900,
    views: 640000,
    hook: "Dog owners are using this before every walk",
    hookType: "Social proof",
    angle: "Safer daily walks with a visible nighttime accessory",
    audience: "Urban dog owners",
    emotion: "Safety",
    product: "Rechargeable pet safety light",
    score: 88,
    saved: false,
  },
  {
    id: "ad-005",
    platform: "YouTube Shorts",
    niche: "Travel",
    market: "US",
    creativeType: "Video",
    advertiser: "PackPilot",
    engagement: 143800,
    likes: 61200,
    comments: 3900,
    shares: 13200,
    views: 720000,
    hook: "If you travel with one bag, you need to see this",
    hookType: "Desire",
    angle: "Minimal packing with a compact organizer",
    audience: "Frequent travelers",
    emotion: "Control",
    product: "Compression travel organizer",
    score: 84,
    saved: false,
  },
];
let ads = [...demoAds];

const products = [
  { name: "LED posture trainer", store: "posturelab.store", price: "$49", priceValue: 49, niche: "Fitness", source: "TikTok", market: "US", audience: "Remote workers", engagement: 184200, trend: 94, newest: 4 },
  { name: "Hydrogel glow patches", store: "glowpatch.co", price: "$24", priceValue: 24, niche: "Beauty", source: "Facebook", market: "France", audience: "Skincare beginners", engagement: 96300, trend: 82, newest: 2 },
  { name: "Detail cleaning brush set", store: "cleannest.shop", price: "$18", priceValue: 18, niche: "Home", source: "Instagram", market: "UK", audience: "Home organizers", engagement: 68250, trend: 74, newest: 1 },
  { name: "Rechargeable pet safety light", store: "pawpilot.co", price: "$29", priceValue: 29, niche: "Pet", source: "TikTok", market: "Canada", audience: "New pet owners", engagement: 121900, trend: 89, newest: 3 },
  { name: "Compression travel organizer", store: "packpilot.co", price: "$34", priceValue: 34, niche: "Travel", source: "YouTube Shorts", market: "US", audience: "Frequent travelers", engagement: 143800, trend: 86, newest: 5 },
];
let activeProducts = [...products];

const suggestionCatalog = {
  niches: [
    "Beauty",
    "Fitness",
    "Home",
    "Pet",
    "Fashion",
    "Gadgets",
    "Wellness",
    "Parenting",
    "Automotive",
    "Travel",
    "Kitchen",
    "Productivity",
  ],
  audiences: [
    "Remote workers",
    "Busy moms",
    "New pet owners",
    "Gen Z shoppers",
    "Skincare beginners",
    "Fitness beginners",
    "Small business owners",
    "Home organizers",
    "Frequent travelers",
    "College students",
    "Luxury gift buyers",
    "Budget-conscious shoppers",
  ],
};

const hookIdeas = [
  {
    id: "hook-001",
    text: "Stop scrolling if your desk setup is ruining your posture",
    platform: "TikTok",
    niche: "Fitness",
    audience: "Remote workers",
    type: "Problem",
    emotion: "Relief",
    score: 94,
    why: "It calls out a hidden daily pain and makes the viewer self-identify fast.",
  },
  {
    id: "hook-002",
    text: "I tested this 10-minute routine for 7 days",
    platform: "YouTube Shorts",
    niche: "Fitness",
    audience: "Fitness beginners",
    type: "Curiosity",
    emotion: "Trust",
    score: 88,
    why: "A timed experiment creates proof, suspense, and a natural watch-through arc.",
  },
  {
    id: "hook-003",
    text: "Nobody tells beginners this about skincare",
    platform: "Instagram Reels",
    niche: "Beauty",
    audience: "Skincare beginners",
    type: "Contrarian",
    emotion: "Confidence",
    score: 91,
    why: "It promises insider knowledge while making the viewer feel early and informed.",
  },
  {
    id: "hook-004",
    text: "This $19 product fixed my biggest morning problem",
    platform: "TikTok",
    niche: "Home",
    audience: "Busy moms",
    type: "Benefit",
    emotion: "Ease",
    score: 86,
    why: "The price anchor and specific daily problem make the value easy to understand.",
  },
  {
    id: "hook-005",
    text: "3 mistakes killing your ROAS before the first click",
    platform: "Facebook Ads",
    niche: "Productivity",
    audience: "Small business owners",
    type: "Mistake",
    emotion: "Urgency",
    score: 90,
    why: "It uses loss aversion and a numbered structure that feels actionable.",
  },
  {
    id: "hook-006",
    text: "Watch this messy corner turn into storage in seconds",
    platform: "Instagram Reels",
    niche: "Home",
    audience: "Home organizers",
    type: "Before/after",
    emotion: "Satisfaction",
    score: 84,
    why: "Visual transformation hooks work well because the payoff is instantly legible.",
  },
  {
    id: "hook-007",
    text: "Pet owners are switching to this for night walks",
    platform: "TikTok",
    niche: "Pet",
    audience: "New pet owners",
    type: "Social proof",
    emotion: "Safety",
    score: 87,
    why: "It combines community proof with a concrete use case and safety motivation.",
  },
  {
    id: "hook-008",
    text: "If you travel with one bag, you need to see this",
    platform: "YouTube Shorts",
    niche: "Travel",
    audience: "Frequent travelers",
    type: "Desire",
    emotion: "Control",
    score: 82,
    why: "It targets a clear identity and hints at a compact solution.",
  },
  {
    id: "hook-009",
    text: "This is why your ads look good but still do not convert",
    platform: "Facebook Ads",
    niche: "Gadgets",
    audience: "Small business owners",
    type: "Problem",
    emotion: "Clarity",
    score: 89,
    why: "It names a frustrating gap between aesthetics and performance.",
  },
  {
    id: "hook-010",
    text: "I would not buy another kitchen gadget until seeing this",
    platform: "Instagram Reels",
    niche: "Kitchen",
    audience: "Budget-conscious shoppers",
    type: "Curiosity",
    emotion: "Smart spending",
    score: 81,
    why: "The hook reduces purchase risk and frames the product as a smarter choice.",
  },
];

const state = {
  userId: localStorage.getItem("adspyUserId"),
  userEmail: localStorage.getItem("adspyEmail") || "demo@adspy.ai",
  activeView: "dashboard",
  importJobs: [],
  systemHealth: null,
  aiUsage: null,
  subscription: { plan: "Demo", status: "demo" },
};

const supabaseConfig = window.ADSPY_CONFIG || {};
const hasSupabaseConfig = Boolean(
  window.supabase
  && supabaseConfig.supabaseUrl
  && supabaseConfig.supabaseAnonKey
  && !supabaseConfig.supabaseAnonKey.includes("PASTE_YOUR")
);
const supabaseClient = hasSupabaseConfig
  ? window.supabase.createClient(supabaseConfig.supabaseUrl, supabaseConfig.supabaseAnonKey)
  : null;
const aiServerUrl = "http://127.0.0.1:3001";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function formatNumber(value) {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeUrl(value) {
  const url = String(value || "");
  return /^https?:\/\//i.test(url) ? url : "#";
}

function createUserId() {
  if (crypto && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function startDemoSession(email = "demo@adspy.ai") {
  state.userId = createUserId();
  state.userEmail = email;
  state.subscription = { plan: "Demo", status: "active" };
  localStorage.setItem("adspyUserId", state.userId);
  localStorage.setItem("adspyEmail", email);
  setAuthVisible(true);
  showToast("Demo mode opened");
}

function setAuthVisible(isAuthed) {
  $("#authShell").classList.toggle("hidden", isAuthed);
  $("#appShell").classList.toggle("hidden", !isAuthed);
  if (isAuthed) {
    $("#userEmail").textContent = state.userEmail;
    $("#userInitial").textContent = state.userEmail.charAt(0).toUpperCase();
    $("#planStatus").textContent = `${state.subscription.plan} ${state.subscription.status}`;
  }
  renderBetaStatus();
}

function openAuth(view) {
  $$("[data-auth-view]").forEach((panel) => {
    panel.classList.toggle("hidden", panel.dataset.authView !== view);
  });
}

function applySession(session) {
  const user = session?.user;
  state.userId = user?.id || localStorage.getItem("adspyUserId");
  state.userEmail = user?.email || localStorage.getItem("adspyEmail") || "demo@adspy.ai";
  if (state.userId) {
    localStorage.setItem("adspyUserId", state.userId);
    localStorage.setItem("adspyEmail", state.userEmail);
  }
  setAuthVisible(Boolean(state.userId));
  loadSavedScripts();
  loadHookLibrary();
  loadAds();
  loadSavedAds();
  loadProducts();
  loadImportJobs();
  loadSubscription();
  loadAiUsage();
}

async function loadSubscription() {
  const session = supabaseClient ? await supabaseClient.auth.getSession() : null;
  const hasRealSession = Boolean(session?.data?.session?.access_token);

  if (!supabaseClient || state.userId?.startsWith("demo-") || !hasRealSession) {
    state.subscription = { plan: "Demo", status: "active" };
    setAuthVisible(Boolean(state.userId));
    return;
  }

  try {
    const headers = await aiRequestHeaders();
    const response = await fetch(`${aiServerUrl}/api/me/subscription`, { headers });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Subscription load failed");
    state.subscription = data.subscription || { plan: "Free", status: "inactive" };
  } catch (_error) {
    state.subscription = { plan: "Free", status: "inactive" };
  }

  setAuthVisible(Boolean(state.userId));
  renderPlanAccess();
  renderBetaStatus();
}

function hasActiveAccess() {
  return state.subscription.status === "active" || state.subscription.status === "demo";
}

function requirePaidAccess(featureName) {
  if (hasActiveAccess()) return true;
  showToast(`${featureName} requires an active plan`);
  openView("plans");
  $("#checkoutSummary").innerHTML = `
    <span>Plan required</span>
    <strong>Activate access</strong>
    <p>${escapeHtml(featureName)} is available after choosing a plan.</p>
  `;
  return false;
}

async function signIn(email, password) {
  if (!supabaseClient) {
    startDemoSession(email);
    return;
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    const message = error.message.includes("Invalid login")
      ? "Compte introuvable ou mot de passe incorrect. Cree un compte avec Register."
      : error.message;
    showToast(message);
    return;
  }
  applySession(data.session);
  showToast("Signed in with Supabase");
}

async function signUp(email, password) {
  if (!supabaseClient) {
    await signIn(email, password);
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({ email, password });
  if (error) {
    showToast(error.message);
    return;
  }
  applySession(data.session);
  showToast(data.session ? "Account created" : "Check your email to confirm");
}

async function resetPassword(email) {
  if (!supabaseClient) {
    showToast("Reset link sent in demo mode");
    return;
  }

  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.href,
  });
  showToast(error ? error.message : "Reset link sent");
}

async function signOut() {
  if (supabaseClient) {
    await supabaseClient.auth.signOut();
  }
  localStorage.removeItem("adspyUserId");
  localStorage.removeItem("adspyEmail");
  state.userId = null;
  state.userEmail = "demo@adspy.ai";
  setAuthVisible(false);
  openAuth("login");
  renderSavedScripts([]);
  renderHooks();
  ads = [...demoAds];
  renderSaved();
  filterAds();
  renderDashboard();
  activeProducts = [...products];
  renderProducts();
}

function scoreBadge(ad) {
  const winning = ad.score >= 80 ? " winning" : "";
  return `<span class="score-badge${winning}">${ad.score}</span>`;
}

function legacyAdCard(ad) {
  const creativeType = escapeHtml(ad.creativeType || "Video");
  const adId = escapeHtml(ad.id);
  return `
    <article class="ad-card">
      <div class="creative ${String(ad.creativeType || "video").toLowerCase()}">${scoreBadge(ad)}</div>
      <div class="ad-body">
        <h4>${escapeHtml(ad.advertiser)}</h4>
        <small>${ad.platform} - ${ad.creativeType} - ${ad.market || "Global"} - ${formatNumber(ad.engagement)} engagement</small>
        <p>${escapeHtml(ad.hook)}</p>
        <span class="tag">${escapeHtml(ad.hookType)}</span>
        <div class="card-actions">
          <button class="primary-btn" data-open-ad="${adId}">Breakdown</button>
          <button class="ghost-btn" data-save-ad="${adId}">${ad.saved ? "Saved" : "Save"}</button>
        </div>
      </div>
    </article>
  `;
}

function renderAds(target, list) {
  $(target).innerHTML = list.map(adCard).join("");
}

function adCard(ad) {
  const creativeType = escapeHtml(ad.creativeType || "Video");
  const adId = escapeHtml(ad.id);
  const creativeClass = escapeHtml(String(ad.creativeType || "video").toLowerCase());
  return `
    <article class="ad-card">
      <div class="creative ${creativeClass}">${scoreBadge(ad)}</div>
      <div class="ad-body">
        <h4>${escapeHtml(ad.advertiser)}</h4>
        <small>${escapeHtml(ad.platform)} / ${creativeType} / ${escapeHtml(ad.market || "Global")} / ${formatNumber(ad.engagement)} engagement</small>
        <p>${escapeHtml(ad.hook)}</p>
        <span class="tag">${escapeHtml(ad.hookType)}</span>
        <div class="card-actions">
          <button class="primary-btn" data-open-ad="${adId}">Breakdown</button>
          <button class="ghost-btn" data-save-ad="${adId}">${ad.saved ? "Saved" : "Save"}</button>
        </div>
      </div>
    </article>
  `;
}

function filterAds() {
  const platform = $("#platformFilter").value;
  const niche = $("#nicheFilter").value;
  const market = $("#adMarketFilter").value;
  const creative = $("#creativeFilter").value;
  const advertiser = $("#advertiserFilter").value.toLowerCase();
  const engagement = Number($("#engagementFilter").value || 0);
  const filtered = ads.filter((ad) => {
    return (!platform || ad.platform === platform)
      && (!niche || ad.niche === niche)
      && (!market || ad.market === market)
      && (!creative || ad.creativeType === creative)
      && (!advertiser || ad.advertiser.toLowerCase().includes(advertiser))
      && ad.engagement >= engagement;
  });
  renderAds("#adResults", filtered);
}

function adRowToCard(row) {
  return {
    id: row.id,
    platform: platformLabel(row.platform),
    niche: row.niche || "Uncategorized",
    market: row.market || "US",
    creativeType: creativeTypeLabel(row.creative_type),
    advertiser: row.advertiser,
    engagement: row.engagement || 0,
    likes: row.likes || 0,
    comments: row.comments || 0,
    shares: row.shares || 0,
    views: row.views || 0,
    hook: row.hook_text || "No hook detected yet",
    hookType: hookTypeLabel(row.hook_type || "curiosity"),
    angle: row.marketing_angle || "No marketing angle yet",
    audience: row.target_audience || "General audience",
    emotion: row.emotion_type || "Neutral",
    product: row.product_name || "Unknown product",
    score: row.winning_score || 0,
    saved: false,
  };
}

function creativeTypeLabel(value) {
  const map = {
    video: "Video",
    image: "Image",
    carousel: "Carousel",
  };
  return map[String(value).toLowerCase()] || value || "Video";
}

function hookTypeLabel(value) {
  return String(value || "Curiosity")
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function dbPlatform(value) {
  const normalized = String(value || "").toLowerCase();
  if (normalized === "youtube shorts") return "youtube_shorts";
  return normalized;
}

function dbCreativeType(value) {
  return String(value || "").toLowerCase();
}

async function addAdToSupabase(event) {
  event.preventDefault();
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    showToast("Sign in with Supabase to add ads.");
    return;
  }

  const engagement = Number($("#newAdEngagement").value || 0);
  const score = Number($("#newAdScore").value || 0);
  const payload = {
    user_id: user.id,
    platform: dbPlatform($("#newAdPlatform").value),
    creative_type: dbCreativeType($("#newAdCreative").value),
    market: $("#newAdMarket").value.trim(),
    niche: $("#newAdNiche").value.trim(),
    advertiser: $("#newAdAdvertiser").value.trim(),
    ad_url: $("#newAdUrl").value.trim(),
    product_name: $("#newAdProduct").value.trim(),
    target_audience: $("#newAdAudience").value.trim(),
    hook_type: dbHookType($("#newAdHookType").value),
    hook_text: $("#newAdHook").value.trim(),
    engagement,
    likes: Math.round(engagement * 0.42),
    comments: Math.round(engagement * 0.04),
    shares: Math.round(engagement * 0.11),
    views: Math.round(engagement * 4.8),
    winning_score: Math.max(0, Math.min(100, score)),
  };

  const { error } = await supabaseClient.from("ads").insert(payload);
  if (error) {
    showToast(`Ad save failed: ${error.message}`);
    return;
  }

  showToast("Ad saved to Supabase");
  await loadAds();
}

async function loadAds() {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    ads = [...demoAds];
    filterAds();
    renderDashboard();
    renderSaved();
    return;
  }

  const { data, error } = await supabaseClient
    .from("ads")
    .select("id, platform, ad_url, creative_type, advertiser, niche, market, engagement, likes, comments, shares, views, winning_score, hook_text, hook_type, target_audience, marketing_angle, emotion_type, product_name, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    showToast(`Ads load failed: ${error.message}`);
    ads = [...demoAds];
  } else {
    ads = data?.length ? data.map(adRowToCard) : [...demoAds];
  }

  await syncSavedStateFromSupabase();
  filterAds();
  renderDashboard();
  renderSaved();
}

function validView(view) {
  return Boolean(document.getElementById(view));
}

function openView(view, options = {}) {
  const targetView = validView(view) ? view : "dashboard";
  state.activeView = targetView;
  $$(".view").forEach((panel) => panel.classList.toggle("active", panel.id === targetView));
  $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === targetView));
  $("#viewTitle").textContent = {
    dashboard: "Dashboard",
    search: "Ad Search",
    hookFinder: "Hook Finder",
    hooks: "Hook Library",
    products: "Product Finder",
    generator: "AI Ad Generator",
    saved: "Saved Ads",
    plans: "Subscription Plans",
    betaGuide: "Beta Guide",
    breakdown: "Ad Breakdown",
  }[targetView] || "Dashboard";
  if (!options.skipHash && targetView !== "breakdown") {
    history.replaceState(null, "", `#${targetView}`);
  }
}

function openViewFromHash() {
  const hashView = window.location.hash.replace("#", "");
  if (hashView) {
    openView(hashView, { skipHash: true });
  }
}

function hookMatches(value, query) {
  return !query || value.toLowerCase().includes(query.toLowerCase());
}

function renderHookFinder() {
  const platform = $("#hookPlatform").value;
  const niche = $("#hookNiche").value.trim();
  const audience = $("#hookAudience").value.trim();
  const type = $("#hookTypeFilter").value;
  const results = hookIdeas
    .filter((hook) => (!platform || hook.platform === platform))
    .filter((hook) => hookMatches(hook.niche, niche))
    .filter((hook) => hookMatches(hook.audience, audience))
    .filter((hook) => (!type || hook.type === type))
    .sort((a, b) => b.score - a.score);

  $("#hookResultCount").textContent = `${results.length} result${results.length === 1 ? "" : "s"}`;
  $("#hookFinderResults").innerHTML = results.length
    ? results.map((hook) => `
      <article class="hook-result-card">
        <div class="hook-result-top">
          <span class="score-badge winning">${hook.score}</span>
          <small>${hook.platform} - ${hook.niche}</small>
        </div>
        <h4>${hook.text}</h4>
        <div class="hook-meta">
          <span>${hook.type}</span>
          <span>${hook.audience}</span>
          <span>${hook.emotion}</span>
        </div>
        <p>${hook.why}</p>
        <div class="card-actions">
          <button class="primary-btn" type="button" data-use-hook="${hook.id}">Use this hook</button>
          <button class="ghost-btn" type="button" data-save-hook="${hook.id}">Save to Library</button>
          <button class="ghost-btn" type="button" data-vary-hook="${hook.id}">Generate variations</button>
        </div>
      </article>
    `).join("")
    : `<div class="empty-state">No exact match yet. Try a broader niche or audience.</div>`;
}

function renderHookSuggestions() {
  $("#hookNicheChips").innerHTML = suggestionCatalog.niches
    .slice(0, 8)
    .map((item) => `<button type="button" data-suggest-field="hookNiche" data-suggest-value="${item}">${item}</button>`)
    .join("");
  $("#hookAudienceChips").innerHTML = suggestionCatalog.audiences
    .slice(0, 8)
    .map((item) => `<button type="button" data-suggest-field="hookAudience" data-suggest-value="${item}">${item}</button>`)
    .join("");
}

function dbHookType(type) {
  return type.toLowerCase();
}

async function saveHookToLibrary(hook) {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    showToast("Sign in with Supabase to save hooks.");
    return;
  }

  const { error } = await supabaseClient.from("hooks").insert({
    user_id: user.id,
    hook_text: hook.text,
    hook_type: dbHookType(hook.type),
    platform: hook.platform,
    niche: hook.niche,
    target_audience: hook.audience,
    emotion: hook.emotion,
    score: hook.score,
    why_it_works: hook.why,
    source: "hook_finder",
  });

  if (error) {
    showToast(`Hook save failed: ${error.message}`);
    return;
  }

  showToast("Hook saved to library");
  await loadHookLibrary();
}

function formatAiText(text) {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => `<p>${line.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
    .join("");
}

function quotaBadgeFromResponse(response) {
  const limit = response.headers.get("x-ai-quota-limit");
  const remaining = response.headers.get("x-ai-quota-remaining");
  if (!limit || remaining === null) return "";
  return `<small class="quota-badge">${escapeHtml(remaining)} of ${escapeHtml(limit)} AI generations left today</small>`;
}

function updateAiUsageFromResponse(response) {
  const limit = response.headers.get("x-ai-quota-limit");
  const remaining = response.headers.get("x-ai-quota-remaining");
  const resetAt = response.headers.get("x-ai-quota-reset");
  if (!limit || remaining === null) return;
  state.aiUsage = {
    plan: state.subscription.plan || "Demo",
    limit: Number(limit),
    remaining: Number(remaining),
    used: Math.max(Number(limit) - Number(remaining), 0),
    resetAt,
  };
  renderAiUsage();
}

function renderAiUsage() {
  const target = $("#aiUsagePanel");
  if (!target) return;

  const usage = state.aiUsage;
  if (!usage) {
    target.innerHTML = `
      <span>AI quota</span>
      <strong>${escapeHtml(state.subscription.plan || "Demo")} access</strong>
      <small>Generate once or refresh the dashboard to sync usage.</small>
    `;
    renderBetaStatus();
    return;
  }

  target.innerHTML = `
    <span>AI quota</span>
    <strong>${escapeHtml(String(usage.remaining))} of ${escapeHtml(String(usage.limit))} left today</strong>
    <small>${escapeHtml(usage.plan || state.subscription.plan || "Demo")} plan${usage.persisted ? " - persisted" : " - local counter"}</small>
  `;
  renderBetaStatus();
}

function betaAccessLabel(subscription) {
  if (!subscription || !subscription.status) return "Not connected";
  if (subscription.provider === "manual" && subscription.status === "active") return "Manual beta active";
  if (["paypal", "stripe"].includes(subscription.provider) && subscription.status === "active") return "Paid access active";
  if (subscription.plan === "Demo") return "Demo mode active";
  if (subscription.status === "active") return "Access active";
  return "Access inactive";
}

function renderBetaStatus() {
  const target = $("#betaStatusPanel");
  if (!target) return;

  const subscription = state.subscription || {};
  const usage = state.aiUsage;
  const isAuthed = Boolean(state.userId);
  const periodEnd = subscription.current_period_end
    ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(subscription.current_period_end))
    : null;
  const planText = isAuthed ? (subscription.plan || "Free") : "Not connected";
  const planStatusText = isAuthed ? betaAccessLabel(subscription) : "Sign in required";
  const quotaText = isAuthed && usage
    ? `${usage.remaining} of ${usage.limit} left today`
    : isAuthed
      ? "Sync after first generation or refresh"
      : "Sign in first";
  const accessNote = !isAuthed
    ? "Sign in to confirm beta access before testing."
    : subscription.provider === "manual"
    ? `Manual beta access${periodEnd ? ` until ${periodEnd}` : ""}.`
    : subscription.plan === "Demo"
      ? "Demo mode uses a local quota for quick testing."
      : subscription.status === "active"
        ? `Access active${periodEnd ? ` until ${periodEnd}` : ""}.`
        : "Ask the admin to grant beta access after account creation.";

  target.innerHTML = `
    <div>
      <span class="eyebrow">Tester status</span>
      <h3>Beta access status</h3>
      <p>${escapeHtml(accessNote)}</p>
    </div>
    <div class="beta-status-grid">
      <span>Account</span>
      <strong>${escapeHtml(isAuthed ? state.userEmail : "Not connected")}</strong>
      <small>${escapeHtml(isAuthed ? "Signed in and ready to test." : "Create an account or sign in first.")}</small>

      <span>Plan</span>
      <strong>${escapeHtml(planText)} - ${escapeHtml(planStatusText)}</strong>
      <small>${escapeHtml(isAuthed ? (periodEnd ? `Valid until ${periodEnd}` : "No paid checkout required for manual beta.") : "Create an account or sign in first.")}</small>

      <span>AI quota</span>
      <strong>${escapeHtml(quotaText)}</strong>
      <small>${escapeHtml(isAuthed ? (usage?.persisted ? "Saved in Supabase daily quota." : "Local/demo counter until real user quota syncs.") : "Quota appears after login.")}</small>
    </div>
  `;
}

async function loadAiUsage() {
  try {
    const headers = await aiRequestHeaders();
    const response = await fetch(`${aiServerUrl}/api/me/ai-usage`, { headers });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "AI usage load failed");
    state.aiUsage = data.usage || null;
  } catch (_error) {
    state.aiUsage = null;
  }
  renderAiUsage();
  renderBetaStatus();
}

function plainGeneratedScriptText(text, meta) {
  return [
    `Product: ${meta.product}`,
    `Niche: ${meta.niche}`,
    `Target audience: ${meta.audience}`,
    `Hook type: ${meta.hookType}`,
    "",
    text,
  ].join("\n");
}

async function currentSupabaseUser() {
  if (!supabaseClient) return null;
  const { data } = await supabaseClient.auth.getSession();
  return data.session?.user || null;
}

async function saveGeneratedScript(scriptText, meta) {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    showToast("Script generated. Sign in to save it.");
    return;
  }

  const { error } = await supabaseClient.from("scripts").insert({
    user_id: user.id,
    script_text: plainGeneratedScriptText(scriptText, meta),
    product: meta.product,
    niche: meta.niche,
    target_audience: meta.audience,
    hook_type: meta.hookType,
    generated_by_ai: true,
  });

  if (error) {
    showToast(`Save failed: ${error.message}`);
    return;
  }

  showToast("Script saved to Supabase");
  await loadSavedScripts();
}

async function submitBetaFeedback(event) {
  event.preventDefault();
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    showToast("Sign in with Supabase to send beta feedback");
    return;
  }

  const message = $("#feedbackMessage").value.trim();
  if (!message) {
    showToast("Write feedback before sending");
    return;
  }

  const { error } = await supabaseClient.from("beta_feedback").insert({
    user_id: user.id,
    category: $("#feedbackCategory").value,
    rating: Number($("#feedbackRating").value),
    message,
  });

  if (error) {
    showToast(`Feedback failed: ${error.message}`);
    return;
  }

  $("#feedbackMessage").value = "";
  showToast("Feedback sent. Thank you.");
}

function renderSavedScripts(items) {
  const target = $("#savedScriptsList");
  if (!target) return;
  if (!items.length) {
    target.innerHTML = "<p>No saved scripts yet.</p>";
    return;
  }
  target.innerHTML = items.map((item) => `
    <article class="saved-script-item">
      <small>${new Date(item.created_at).toLocaleString()}</small>
      <div class="saved-script-meta">
        <span>${item.product || "Product"}</span>
        <span>${item.niche || "Niche"}</span>
        <span>${item.hook_type || "Hook"}</span>
      </div>
      <p>${item.script_text.replace(/</g, "&lt;").replace(/>/g, "&gt;").slice(0, 260)}${item.script_text.length > 260 ? "..." : ""}</p>
    </article>
  `).join("");
}

async function loadSavedScripts() {
  const target = $("#savedScriptsList");
  if (!target) return;

  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    target.innerHTML = "<p>Sign in with Supabase to load saved scripts.</p>";
    return;
  }

  const { data, error } = await supabaseClient
    .from("scripts")
    .select("id, script_text, product, niche, target_audience, hook_type, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    target.innerHTML = `<p>Could not load scripts: ${error.message}</p>`;
    return;
  }
  renderSavedScripts(data || []);
}

async function renderHookVariations(hook) {
  if (!requirePaidAccess("Hook variations")) return;

  const product = $("#genProduct").value.trim() || "your product";
  const audience = hook.audience.toLowerCase();
  $("#hookVariationList").innerHTML = "<span>Generating...</span>";
  try {
    const headers = await aiRequestHeaders();
    const response = await fetch(`${aiServerUrl}/api/generate-hook-variations`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        hook: hook.text,
        niche: hook.niche,
        audience: hook.audience,
        platform: hook.platform,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "AI server error");
    const quotaBadge = quotaBadgeFromResponse(response);
    updateAiUsageFromResponse(response);
    $("#hookVariationList").innerHTML = `
      <span>${hook.type} variations</span>
      <strong>${hook.text}</strong>
      ${quotaBadge}
      ${formatAiText(data.text)}
    `;
  } catch (_error) {
    $("#hookVariationList").innerHTML = `
      <span>${hook.type} variations</span>
      <strong>${hook.text}</strong>
      <p>1. If you are one of the ${audience}, this fixes the part nobody talks about.</p>
      <p>2. I tried ${product} so you do not waste money guessing.</p>
      <p>3. The reason ${audience} keep switching to this is surprisingly simple.</p>
    `;
    setBackendBanner(true);
    showToast("Backend offline: run npm.cmd run server");
  }
}

function generatorHookType(type) {
  const map = {
    Fear: "Problem",
    Desire: "Benefit",
    Contrarian: "Curiosity",
    "Before/after": "Benefit",
    Mistake: "Problem",
  };
  return map[type] || type;
}

function renderBreakdown(ad) {
  $("#breakdownContent").innerHTML = `
    <div class="breakdown-grid">
      <div class="breakdown-card">
        <div class="creative ${ad.creativeType.toLowerCase()}">${scoreBadge(ad)}</div>
        <h3>${ad.advertiser}</h3>
        <p>${ad.platform} - ${ad.niche} - ${ad.creativeType}</p>
      </div>
      <div class="breakdown-card">
        <h3>Engagement Metrics</h3>
        <div class="stats-list">
          <div><strong>${formatNumber(ad.likes)}</strong><small>Likes</small></div>
          <div><strong>${formatNumber(ad.comments)}</strong><small>Comments</small></div>
          <div><strong>${formatNumber(ad.shares)}</strong><small>Shares</small></div>
          <div><strong>${formatNumber(ad.views)}</strong><small>Views</small></div>
        </div>
        <h3>Hooks Detected</h3>
        <p>${ad.hook}</p>
        <h3>Marketing Angle</h3>
        <p>${ad.angle}</p>
        <h3>Target Audience</h3>
        <p>${ad.audience}</p>
        <h3>AI Insights</h3>
        <p>This ad performs well because it opens with a concrete tension, demonstrates the product quickly, and uses ${ad.emotion.toLowerCase()} as the emotional payoff.</p>
      </div>
    </div>
  `;
  openView("breakdown");
}

function renderHookLibraryItems(items) {
  $("#hookLibrary").innerHTML = items.map((hook) => `
    <article class="hook-card">
      <h4>${hook.hook_type || hook.hookType}</h4>
      <p>${hook.hook_text || hook.hook}</p>
      <small>${[hook.platform, hook.niche, hook.target_audience].filter(Boolean).join(" - ") || `${hook.advertiser} - ${hook.platform}`}</small>
    </article>
  `).join("");
}

function renderHooks() {
  renderHookLibraryItems(ads.map((ad) => ({
    hook_type: ad.hookType,
    hook_text: ad.hook,
    advertiser: ad.advertiser,
    platform: ad.platform,
  })));
}

async function loadHookLibrary() {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    renderHooks();
    return;
  }

  const { data, error } = await supabaseClient
    .from("hooks")
    .select("id, hook_text, hook_type, platform, niche, target_audience, emotion, score, why_it_works, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(24);

  if (error) {
    showToast(`Hook library load failed: ${error.message}`);
    renderHooks();
    return;
  }

  renderHookLibraryItems(data?.length ? data : []);
}

function savedAdPayload(ad, userId) {
  return {
    user_id: userId,
    external_ad_id: ad.id,
    platform: ad.platform,
    niche: ad.niche,
    creative_type: ad.creativeType,
    advertiser: ad.advertiser,
    hook_text: ad.hook,
    hook_type: ad.hookType,
    product: ad.product,
    engagement: ad.engagement,
    likes: ad.likes,
    comments: ad.comments,
    shares: ad.shares,
    views: ad.views,
    winning_score: ad.score,
    snapshot: ad,
  };
}

function savedAdRowToCard(row) {
  return {
    id: row.external_ad_id,
    platform: row.platform,
    niche: row.niche,
    creativeType: row.creative_type || "Video",
    advertiser: row.advertiser,
    engagement: row.engagement || 0,
    likes: row.likes || 0,
    comments: row.comments || 0,
    shares: row.shares || 0,
    views: row.views || 0,
    hook: row.hook_text,
    hookType: row.hook_type,
    product: row.product,
    score: row.winning_score || 0,
    saved: true,
  };
}

async function syncSavedStateFromSupabase() {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) return;

  const { data, error } = await supabaseClient
    .from("saved_ads")
    .select("external_ad_id")
    .eq("user_id", user.id);

  if (error) {
    showToast(`Saved ads sync failed: ${error.message}`);
    return;
  }

  const savedIds = new Set((data || []).map((row) => row.external_ad_id));
  ads.forEach((ad) => {
    ad.saved = savedIds.has(ad.id);
  });
  filterAds();
  renderDashboard();
  renderSaved();
}

async function toggleSavedAd(ad) {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    ad.saved = !ad.saved;
    filterAds();
    renderDashboard();
    renderSaved();
    showToast(ad.saved ? "Ad saved locally" : "Ad removed locally");
    return;
  }

  if (ad.saved) {
    const { error } = await supabaseClient
      .from("saved_ads")
      .delete()
      .eq("user_id", user.id)
      .eq("external_ad_id", ad.id);

    if (error) {
      showToast(`Unsave failed: ${error.message}`);
      return;
    }
    ad.saved = false;
    showToast("Ad removed from Supabase");
  } else {
    const { error } = await supabaseClient
      .from("saved_ads")
      .upsert(savedAdPayload(ad, user.id), { onConflict: "user_id,external_ad_id" });

    if (error) {
      showToast(`Save failed: ${error.message}`);
      return;
    }
    ad.saved = true;
    showToast("Ad saved to Supabase");
  }

  filterAds();
  renderDashboard();
  await loadSavedAds();
}

function renderProducts() {
  const sort = $("#productSort").value;
  const niche = $("#productNicheFilter").value;
  const platform = $("#productPlatformFilter").value;
  const market = $("#productMarketFilter").value;
  const minEngagement = Number($("#productEngagementFilter").value || 0);
  const maxPrice = Number($("#productPriceFilter").value || 0);
  const filtered = activeProducts.filter((product) => {
    return (!niche || product.niche === niche)
      && (!platform || product.source.toLowerCase() === platform.toLowerCase())
      && (!market || product.market === market)
      && product.engagement >= minEngagement
      && (!maxPrice || product.priceValue <= maxPrice);
  });
  const sorted = [...filtered].sort((a, b) => b[sort] - a[sort]);
  $("#productGrid").innerHTML = sorted.length ? sorted.map((product) => `
    <article class="product-card">
      <h4>${escapeHtml(product.name)}</h4>
      <small>${escapeHtml([product.source, product.niche, product.market].filter(Boolean).join(" / "))}</small>
      <p class="product-description">${escapeHtml(product.description || "Market signal based on imported ad activity.")}</p>
      <a class="product-link" href="${escapeHtml(safeUrl(product.store))}" target="_blank" rel="noreferrer">Open product</a>
      <span class="tag">${escapeHtml(product.audience || "General audience")}</span>
      <div class="stats-list">
        <div><strong>${escapeHtml(product.price)}</strong><small>Price</small></div>
        <div><strong>${formatNumber(product.engagement)}</strong><small>Engagement</small></div>
        <div><strong>${product.trend}</strong><small>Trend</small></div>
        <div><strong>${product.newest}</strong><small>Days</small></div>
      </div>
    </article>
  `).join("") : "<p>No products yet.</p>";
}

function productRowToCard(row) {
  const priceValue = row.price === null || row.price === undefined ? 0 : Number(row.price);
  return {
    name: row.product_name,
    store: row.store_url || "No store URL",
    price: row.price === null || row.price === undefined ? "N/A" : `$${priceValue.toFixed(2)}`,
    priceValue,
    niche: row.niche || "Uncategorized",
    source: platformLabel(row.platform_source || "Manual"),
    market: row.market || "US",
    audience: row.target_audience || "General audience",
    description: row.description || "",
    engagement: row.engagement || 0,
    trend: row.trend_velocity || 0,
    newest: row.newest_ads_count || 0,
  };
}

function platformLabel(value) {
  const map = {
    facebook: "Facebook",
    tiktok: "TikTok",
    instagram: "Instagram",
    shopify: "Shopify",
    youtube_shorts: "YouTube Shorts",
  };
  return map[String(value).toLowerCase()] || value;
}

async function loadProducts() {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    activeProducts = [...products];
    renderProducts();
    renderDashboard();
    return;
  }

  const { data, error } = await supabaseClient
    .from("products")
    .select("id, product_name, store_url, price, niche, platform_source, market, target_audience, description, engagement, trend_velocity, newest_ads_count, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    showToast(`Products load failed: ${error.message}`);
    activeProducts = [...products];
    renderProducts();
    renderDashboard();
    return;
  }

  activeProducts = data?.length ? data.map(productRowToCard) : [...products];
  renderProducts();
  renderDashboard();
}

function renderSuggestions() {
  $("#nicheSuggestions").innerHTML = suggestionCatalog.niches
    .map((item) => `<option value="${item}"></option>`)
    .join("");
  $("#audienceSuggestions").innerHTML = suggestionCatalog.audiences
    .map((item) => `<option value="${item}"></option>`)
    .join("");
  $("#nicheChips").innerHTML = suggestionCatalog.niches
    .slice(0, 10)
    .map((item) => `<button type="button" data-suggest-field="genNiche" data-suggest-value="${item}">${item}</button>`)
    .join("");
  $("#audienceChips").innerHTML = suggestionCatalog.audiences
    .slice(0, 10)
    .map((item) => `<button type="button" data-suggest-field="genAudience" data-suggest-value="${item}">${item}</button>`)
    .join("");
}

function topByCount(items, field) {
  return Object.entries(items.reduce((counts, item) => {
    const key = item[field] || "Unknown";
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {})).sort((a, b) => b[1] - a[1])[0];
}

function topByEngagement(items, field) {
  return Object.entries(items.reduce((totals, item) => {
    const key = item[field] || "Unknown";
    totals[key] = (totals[key] || 0) + Number(item.engagement || 0);
    return totals;
  }, {})).sort((a, b) => b[1] - a[1])[0];
}

function buildDashboardInsights() {
  if (!ads.length) {
    return [
      "No ads loaded yet. Import ads or open demo mode to generate market insights.",
      "Once ads are available, this panel will highlight platforms, hooks, niches, and products.",
      "Use winning score and engagement together to avoid chasing weak signals.",
    ];
  }

  const topPlatform = topByEngagement(ads, "platform");
  const topNiche = topByEngagement(ads, "niche");
  const topHook = topByCount(ads, "hookType");
  const topProduct = activeProducts.length
    ? [...activeProducts].sort((a, b) => b.engagement - a.engagement)[0]
    : null;

  return [
    `${topPlatform?.[0] || "The top platform"} leads engagement with ${formatNumber(topPlatform?.[1] || 0)} total interactions.`,
    `${topHook?.[0] || "Hook"} hooks appear most often across the current ad set.`,
    `${topNiche?.[0] || "The leading niche"} is showing the strongest ad activity in this workspace.`,
    topProduct
      ? `${topProduct.name} is the strongest Product Finder signal with ${formatNumber(topProduct.engagement)} engagement.`
      : "Import products to connect ad signals with Product Finder opportunities.",
  ];
}

function renderDashboard() {
  const trending = ads.filter((ad) => ad.score >= 80);
  const hookTypes = new Set(ads.map((ad) => ad.hookType).filter(Boolean));
  const avgScore = ads.length
    ? Math.round(ads.reduce((sum, ad) => sum + Number(ad.score || 0), 0) / ads.length)
    : 0;
  const topNiche = activeProducts.length
    ? Object.entries(activeProducts.reduce((counts, product) => {
      counts[product.niche] = (counts[product.niche] || 0) + 1;
      return counts;
    }, {})).sort((a, b) => b[1] - a[1])[0]?.[0]
    : "No products";

  $("#metricTrendingAds").textContent = formatNumber(trending.length);
  $("#metricTrendingNote").textContent = `${formatNumber(ads.length)} total ads loaded`;
  $("#metricTopHooks").textContent = formatNumber(hookTypes.size);
  $("#metricHookNote").textContent = hookTypes.size ? "Hook types detected" : "No hooks yet";
  $("#metricTopProducts").textContent = formatNumber(activeProducts.length);
  $("#metricProductNote").textContent = topNiche;
  $("#metricAvgScore").textContent = avgScore;
  $("#metricScoreNote").textContent = avgScore >= 80 ? "Strong pipeline" : avgScore ? "Needs stronger winners" : "No ads yet";

  const featuredAds = trending.length
    ? trending.slice(0, 2)
    : [...ads].sort((a, b) => b.score - a.score).slice(0, 2);
  renderAds("#trendingAds", featuredAds);
  $("#insightList").innerHTML = buildDashboardInsights().map((item) => `<div class="insight-item">${escapeHtml(item)}</div>`).join("");
  renderSystemStatus();
  renderImportJobs();
}

function statusLevel(value) {
  if (["ready", "configured", "enabled"].includes(value)) return "";
  if (["not_configured", "model_missing", "disabled"].includes(value)) return " warning";
  return " danger";
}

function statusText(value) {
  return String(value || "unknown").replace(/_/g, " ");
}

function renderSystemStatus() {
  const target = $("#systemStatusList");
  if (!target) return;

  const health = state.systemHealth;
  if (!health) {
    target.innerHTML = "<p>System status not loaded yet.</p>";
    return;
  }

  const items = [
    {
      label: "AI",
      value: `${statusText(health.ai?.provider)} / ${statusText(health.ai?.ollama)}`,
      detail: `Model ${health.ai?.ollamaModel || "unknown"}`,
      level: statusLevel(health.ai?.ollama),
    },
    {
      label: "Supabase",
      value: statusText(health.supabase?.serviceRoleKey),
      detail: `Auth ${statusText(health.supabase?.anonKey)}`,
      level: statusLevel(health.supabase?.serviceRoleKey),
    },
    {
      label: "Daily AI Quota",
      value: `Demo ${health.aiDailyQuotas?.Demo || 0}`,
      detail: `Starter ${health.aiDailyQuotas?.Starter || 0}, Pro ${health.aiDailyQuotas?.Pro || 0}`,
      level: "",
    },
    {
      label: "Ingestion",
      value: statusText(health.ingestion),
      detail: "Ads and products import API",
      level: statusLevel(health.ingestion),
    },
    {
      label: "Payments",
      value: statusText(health.payments?.paypal),
      detail: `Stripe ${statusText(health.payments?.stripe)}`,
      level: " warning",
    },
    {
      label: "Demo AI",
      value: statusText(health.demoAi),
      detail: "Local testing access",
      level: statusLevel(health.demoAi),
    },
  ];

  target.innerHTML = items.map((item) => `
    <article class="status-item">
      <span>${escapeHtml(item.label)}</span>
      <strong>${escapeHtml(item.value)}</strong>
      <small>${escapeHtml(item.detail)}</small>
      <em class="status-pill${item.level}">${item.level.includes("danger") ? "Check" : item.level.includes("warning") ? "Review" : "Ready"}</em>
    </article>
  `).join("");
}

function setBackendBanner(isOffline) {
  const banner = $("#backendBanner");
  if (!banner) return;
  banner.classList.toggle("hidden", !isOffline);
}

async function loadSystemStatus() {
  const target = $("#systemStatusList");
  if (target) target.innerHTML = "<p>Checking backend status.</p>";
  try {
    const response = await fetch(`${aiServerUrl}/api/health`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Health check failed");
    state.systemHealth = data;
    setBackendBanner(false);
  } catch (error) {
    state.systemHealth = null;
    setBackendBanner(true);
    if (target) {
      target.innerHTML = `
        <article class="status-item">
          <span>Backend</span>
          <strong>Offline</strong>
          <small>Run npm.cmd run server, then refresh the page.</small>
          <em class="status-pill danger">Check</em>
        </article>
      `;
    }
    return;
  }
  renderSystemStatus();
}

function renderImportJobs() {
  const target = $("#importJobList");
  if (!target) return;

  if (!state.importJobs.length) {
    target.innerHTML = "<p>No import jobs yet. Imported ads will appear here after Supabase sign-in.</p>";
    return;
  }

  target.innerHTML = state.importJobs.map((job) => {
    const date = job.created_at
      ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(job.created_at))
      : "Unknown date";
    const status = job.status || "completed";
    const statusClass = status === "failed" ? " failed" : "";
    return `
      <article class="import-job-row">
        <div>
          <strong>${escapeHtml(job.source || "external")}</strong>
          <small>${escapeHtml(date)}</small>
        </div>
        <div>
          <span>${Number(job.records_inserted || 0)}/${Number(job.records_received || 0)}</span>
          <small>imported</small>
        </div>
        <span class="job-status${statusClass}">${escapeHtml(status)}</span>
      </article>
    `;
  }).join("");
}

async function loadImportJobs() {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    state.importJobs = [];
    renderImportJobs();
    return;
  }

  const { data, error } = await supabaseClient
    .from("import_jobs")
    .select("id, source, status, records_received, records_inserted, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) {
    showToast(`Import jobs load failed: ${error.message}`);
    state.importJobs = [];
  } else {
    state.importJobs = data || [];
  }

  renderImportJobs();
}

function renderSaved() {
  const saved = ads.filter((ad) => ad.saved);
  $("#savedAds").innerHTML = saved.length ? saved.map(adCard).join("") : "<p>No saved ads yet.</p>";
}

async function loadSavedAds() {
  const user = await currentSupabaseUser();
  if (!supabaseClient || !user) {
    renderSaved();
    return;
  }

  const { data, error } = await supabaseClient
    .from("saved_ads")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    showToast(`Saved ads load failed: ${error.message}`);
    renderSaved();
    return;
  }

  const savedAds = (data || []).map(savedAdRowToCard);
  $("#savedAds").innerHTML = savedAds.length ? savedAds.map(adCard).join("") : "<p>No saved ads yet.</p>";
}

function renderGenerator() {
  const product = $("#genProduct").value.trim();
  const niche = $("#genNiche").value.trim();
  const audience = $("#genAudience").value.trim();
  const hook = $("#genHook").value;
  const hookExamples = {
    Curiosity: `I tried ${product} for 7 days and did not expect this result.`,
    Problem: `Most ${audience.toLowerCase()} are making this ${niche.toLowerCase()} mistake every day.`,
    Emotional: `If ${niche.toLowerCase()} feels harder than it should, this is for you.`,
    Benefit: `Get the ${niche.toLowerCase()} result you want without adding another complicated routine.`,
    "Social proof": `${audience} are switching to ${product} for one simple reason.`,
    Urgency: `Before you buy another ${niche.toLowerCase()} product, watch this first.`,
  };
  const angleExamples = {
    Curiosity: "Creates an open loop that makes the viewer wait for the reveal.",
    Problem: "Names a specific pain and positions the product as the practical fix.",
    Emotional: "Builds identification first, then introduces relief.",
    Benefit: "Leads with the transformation instead of the product features.",
    "Social proof": "Uses adoption behavior to reduce buyer hesitation.",
    Urgency: "Gives the viewer a reason to act before delaying again.",
  };
  $("#generatedScript").innerHTML = `
    <h3>${hook} script</h3>
    <p><strong>Hook:</strong> ${hookExamples[hook]}</p>
    <p><strong>Script:</strong> Show the frustrating before state, introduce ${product}, demonstrate the result in under ten seconds, then compare the old routine with the new one.</p>
    <p><strong>Marketing angle:</strong> ${angleExamples[hook]}</p>
    <p><strong>CTA:</strong> Try ${product} today and make the easier routine your default.</p>
  `;
}

async function generateScriptWithAi() {
  if (!requirePaidAccess("AI Ad Generator")) return;

  const product = $("#genProduct").value.trim();
  const niche = $("#genNiche").value.trim();
  const audience = $("#genAudience").value.trim();
  const hook = $("#genHook").value;

  $("#generatedScript").innerHTML = "<h3>Generating with local AI...</h3><p>Please wait. Ollama can take a little longer on the first run.</p>";
  try {
    const headers = await aiRequestHeaders();
    const response = await fetch(`${aiServerUrl}/api/generate-script`, {
      method: "POST",
      headers,
      body: JSON.stringify({ product, niche, audience, hookType: hook }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "AI server error");
    const quotaBadge = quotaBadgeFromResponse(response);
    updateAiUsageFromResponse(response);
    $("#generatedScript").innerHTML = `
      <h3>${hook} script</h3>
      <small class="ai-provider-badge">${data.provider === "ollama" ? "Ollama local AI" : "OpenAI"}</small>
      ${quotaBadge}
      ${formatAiText(data.text)}
    `;
    showToast(data.provider === "ollama" ? "Generated with Ollama local AI" : "Generated with OpenAI");
    await saveGeneratedScript(data.text, {
      product,
      niche,
      audience,
      hookType: hook,
    });
  } catch (error) {
    renderGenerator();
    setBackendBanner(true);
    showToast(error.message === "Failed to fetch" ? "Backend offline: run npm.cmd run server" : `AI failed: ${error.message}`);
  }
}

async function aiRequestHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (!supabaseClient) {
    headers["x-demo-mode"] = "true";
    return headers;
  }

  const { data } = await supabaseClient.auth.getSession();
  if (data.session?.access_token) {
    headers.authorization = `Bearer ${data.session.access_token}`;
    return headers;
  }

  headers["x-demo-mode"] = "true";
  return headers;
}

function renderPlanAccess() {
  const summary = $("#checkoutSummary");
  if (!summary) return;

  const subscription = state.subscription || {};
  const isManualBeta = subscription.provider === "manual" && subscription.status === "active";
  const isActivePaid = ["paypal", "stripe"].includes(subscription.provider) && subscription.status === "active";
  const periodEnd = subscription.current_period_end
    ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(subscription.current_period_end))
    : null;

  if (isManualBeta) {
    summary.innerHTML = `
      <span>Beta access active</span>
      <strong>${escapeHtml(subscription.plan || "Starter")} plan</strong>
      <p>Manual beta access${periodEnd ? ` until ${escapeHtml(periodEnd)}` : ""}. Payment is not required for this tester.</p>
    `;
    return;
  }

  if (isActivePaid) {
    summary.innerHTML = `
      <span>Subscription active</span>
      <strong>${escapeHtml(subscription.plan || "Active")} plan</strong>
      <p>${escapeHtml(subscription.provider)} access${periodEnd ? ` until ${escapeHtml(periodEnd)}` : ""}.</p>
    `;
    return;
  }

  if (subscription.plan === "Demo") {
    summary.innerHTML = `
      <span>Demo-ready</span>
      <strong>Demo access active</strong>
      <p>Use demo mode to test the SaaS without checkout errors.</p>
    `;
    return;
  }

  summary.innerHTML = `
    <span>Launch access</span>
    <strong>Payment disabled</strong>
    <p>Ask the admin for beta access or connect payments later.</p>
  `;
}

async function startCheckout(plan, price, provider) {
  const providerName = provider === "paypal" ? "PayPal" : "Stripe";
  $("#checkoutSummary").innerHTML = `
    <span>${providerName} checkout</span>
    <strong>${plan} - $${price}/month</strong>
    <p>Preparing secure checkout...</p>
    <button class="ghost-btn" type="button" data-close-checkout>Cancel</button>
  `;
  try {
    const headers = await aiRequestHeaders();
    const endpoint = provider === "paypal"
      ? "/api/create-paypal-order"
      : "/api/create-stripe-checkout";
    const response = await fetch(`${aiServerUrl}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ plan }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Checkout failed");
    if (!data.url) throw new Error("Checkout URL missing");
    $("#checkoutSummary").innerHTML = `
      <span>${providerName} checkout ready</span>
      <strong>${plan} - $${price}/month</strong>
      <p>Redirecting to secure ${providerName} checkout.</p>
      <a class="primary-btn" href="${data.url}">Open checkout</a>
    `;
    window.location.href = data.url;
  } catch (error) {
    $("#checkoutSummary").innerHTML = `
      <span>${providerName} setup required</span>
      <strong>${plan} - $${price}/month</strong>
      <p>${error.message}</p>
    `;
    showToast(`${providerName} checkout not configured`);
  }
}

async function capturePaypalReturn() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("checkout") !== "paypal-success" || !params.get("token")) return;

  $("#checkoutSummary").innerHTML = `
    <span>PayPal confirmation</span>
    <strong>Finalizing access</strong>
    <p>Confirming your payment with PayPal.</p>
  `;
  openView("plans");

  try {
    const headers = await aiRequestHeaders();
    const response = await fetch(`${aiServerUrl}/api/capture-paypal-order`, {
      method: "POST",
      headers,
      body: JSON.stringify({ orderId: params.get("token") }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "PayPal capture failed");

    $("#checkoutSummary").innerHTML = `
      <span>PayPal confirmed</span>
      <strong>${escapeHtml(data.plan)} access active</strong>
      <p>Your workspace access has been activated.</p>
    `;
    await loadSubscription();
    showToast("PayPal payment confirmed");
    history.replaceState(null, "", `${window.location.pathname}#plans`);
  } catch (error) {
    $("#checkoutSummary").innerHTML = `
      <span>PayPal confirmation failed</span>
      <strong>Manual review required</strong>
      <p>${escapeHtml(error.message)}</p>
    `;
    showToast("PayPal confirmation failed");
  }
}

function bindEvents() {
  $("[data-open-auth='register']").addEventListener("click", () => openAuth("register"));
  $("[data-open-auth='forgot']").addEventListener("click", () => openAuth("forgot"));
  $$("[data-open-auth='login']").forEach((button) => button.addEventListener("click", () => openAuth("login")));
  $("[data-demo-login]").addEventListener("click", () => startDemoSession());

  $$("#loginForm, [data-auth-view='register']").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = form.querySelector("input[type='email']").value;
      const password = form.querySelector("input[type='password']").value;
      if (form.dataset.authView === "register") {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
    });
  });

  $("[data-auth-view='forgot']").addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = event.currentTarget.querySelector("input[type='email']").value;
    await resetPassword(email);
  });

  $("#signOutBtn").addEventListener("click", signOut);

  $$(".nav-item").forEach((item) => item.addEventListener("click", () => openView(item.dataset.view)));
  $$("[data-jump]").forEach((button) => button.addEventListener("click", () => openView(button.dataset.jump)));
  $$("#platformFilter, #nicheFilter, #adMarketFilter, #creativeFilter, #advertiserFilter, #engagementFilter").forEach((field) => {
    field.addEventListener("input", filterAds);
  });
  $$("#hookPlatform, #hookNiche, #hookAudience, #hookTypeFilter").forEach((field) => {
    field.addEventListener("input", renderHookFinder);
  });
  $$("#genProduct, #genNiche, #genAudience, #genHook").forEach((field) => {
    field.addEventListener("input", renderGenerator);
  });
  $("#findHooksBtn").addEventListener("click", renderHookFinder);
  $("#productSort").addEventListener("change", renderProducts);
  $$("#productNicheFilter, #productPlatformFilter, #productMarketFilter, #productEngagementFilter, #productPriceFilter").forEach((field) => {
    field.addEventListener("input", renderProducts);
  });
  $("#refreshScriptsBtn").addEventListener("click", loadSavedScripts);
  $("#refreshImportJobsBtn").addEventListener("click", loadImportJobs);
  $("#refreshSystemStatusBtn").addEventListener("click", loadSystemStatus);
  $("#refreshProductsBtn").addEventListener("click", loadProducts);
  $("#addAdForm").addEventListener("submit", addAdToSupabase);
  $("#betaFeedbackForm").addEventListener("submit", submitBetaFeedback);
  window.addEventListener("hashchange", openViewFromHash);

  document.body.addEventListener("click", (event) => {
    const openButton = event.target.closest("[data-open-ad]");
    const saveButton = event.target.closest("[data-save-ad]");
    const payButton = event.target.closest("[data-pay]");
    const closeCheckout = event.target.closest("[data-close-checkout]");
    const suggestionButton = event.target.closest("[data-suggest-field]");
    const useHookButton = event.target.closest("[data-use-hook]");
    const saveHookButton = event.target.closest("[data-save-hook]");
    const varyHookButton = event.target.closest("[data-vary-hook]");
    if (openButton) {
      const ad = ads.find((item) => item.id === openButton.dataset.openAd);
      renderBreakdown(ad);
    }
    if (saveButton) {
      const ad = ads.find((item) => item.id === saveButton.dataset.saveAd);
      toggleSavedAd(ad);
    }
    if (payButton) {
      startCheckout(payButton.dataset.plan, payButton.dataset.price, payButton.dataset.pay);
    }
    if (closeCheckout) {
      $("#checkoutSummary").innerHTML = "<span>No plan selected</span>";
      showToast("Checkout cancelled");
    }
    if (suggestionButton) {
      $(`#${suggestionButton.dataset.suggestField}`).value = suggestionButton.dataset.suggestValue;
      renderGenerator();
      renderHookFinder();
    }
    if (useHookButton) {
      const hook = hookIdeas.find((item) => item.id === useHookButton.dataset.useHook);
      $("#genHook").value = generatorHookType(hook.type);
      $("#genNiche").value = hook.niche;
      $("#genAudience").value = hook.audience;
      renderGenerator();
      openView("generator");
      showToast("Hook sent to generator");
    }
    if (saveHookButton) {
      const hook = hookIdeas.find((item) => item.id === saveHookButton.dataset.saveHook);
      saveHookToLibrary(hook);
    }
    if (varyHookButton) {
      const hook = hookIdeas.find((item) => item.id === varyHookButton.dataset.varyHook);
      renderHookVariations(hook);
    }
  });

  $("#generatorForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    await generateScriptWithAi();
  });
}

async function init() {
  bindEvents();
  renderDashboard();
  filterAds();
  loadHookLibrary();
  renderHookSuggestions();
  renderHookFinder();
  renderProducts();
  renderSuggestions();
  renderSaved();
  renderGenerator();
  renderAiUsage();
  loadSavedScripts();
  loadSavedAds();
  loadAds();
  loadProducts();
  loadImportJobs();
  loadSystemStatus();
  loadAiUsage();
  openViewFromHash();
  if (supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    applySession(data.session);
    supabaseClient.auth.onAuthStateChange((_event, session) => applySession(session));
    await capturePaypalReturn();
  } else {
    setAuthVisible(Boolean(state.userId));
    showToast("Supabase anon key missing: demo mode");
  }
}

init();
