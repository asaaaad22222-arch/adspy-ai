require("dotenv").config();

const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const OpenAI = require("openai");
const path = require("path");
const Stripe = require("stripe");

const app = express();
const port = process.env.PORT || 3001;
const appVersion = "2026-08-08.2";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "missing-key" });
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ingestionApiKey = process.env.INGESTION_API_KEY;
const adminApiKey = process.env.ADMIN_API_KEY;
const allowDemoAi = process.env.ALLOW_DEMO_AI !== "false";
const ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11434";
const ollamaModel = process.env.OLLAMA_MODEL || "llama3.2:1b";
const aiProvider = process.env.AI_PROVIDER || "ollama";
const appBaseUrl = process.env.APP_BASE_URL || "http://127.0.0.1:3001/index.html";
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const paypalBaseUrl = process.env.PAYPAL_ENV === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";
const allowedOrigins = (process.env.FRONTEND_ORIGINS || "http://127.0.0.1:3001,http://localhost:3001")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const rateLimitBuckets = new Map();
const aiUsageBuckets = new Map();
const publicFiles = new Set([
  "app.js",
  "config.js",
  "index.html",
  "styles.css",
  "winning-ads-examples.html",
]);

const hookInstructions = {
  Curiosity: "Open with an information gap, surprising claim, or unanswered question. Do not mention the full solution in the first line.",
  Problem: "Open by naming a painful, specific problem the audience recognizes immediately.",
  Emotional: "Open with a relatable emotional state, identity tension, or personal frustration.",
  Benefit: "Open with the clearest concrete outcome or transformation the buyer wants.",
  "Social proof": "Open with evidence that other people are using, switching to, or reacting to the product.",
  Urgency: "Open with scarcity, time pressure, missed opportunity, or a reason to act now.",
};

const planCatalog = {
  Starter: {
    name: "Starter",
    price: 39,
    stripePriceEnv: "STRIPE_PRICE_STARTER",
  },
  Pro: {
    name: "Pro",
    price: 79,
    stripePriceEnv: "STRIPE_PRICE_PRO",
  },
  Business: {
    name: "Business",
    price: 149,
    stripePriceEnv: "STRIPE_PRICE_BUSINESS",
  },
};

const aiDailyQuotas = {
  Demo: 30,
  Starter: 50,
  Pro: 250,
  Business: 1000,
};

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin not allowed by CORS"));
  },
}));

app.post("/api/stripe-webhook", express.raw({ type: "application/json" }), asyncHandler(async (req, res) => {
  if (!stripe) {
    res.status(500).json({ error: "STRIPE_SECRET_KEY is missing in .env" });
    return;
  }
  if (!stripeWebhookSecret) {
    res.status(500).json({ error: "STRIPE_WEBHOOK_SECRET is missing in .env" });
    return;
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.get("stripe-signature"), stripeWebhookSecret);
  } catch (error) {
    res.status(400).json({ error: `Webhook signature verification failed: ${error.message}` });
    return;
  }

  await handleStripeEvent(event);
  res.json({ received: true });
}));

app.use(express.json({ limit: "64kb" }));
app.use(express.static(__dirname));

function rateLimit({ key, windowMs, max }) {
  return (req, res, next) => {
    const now = Date.now();
    const clientKey = `${key}:${req.ip}`;
    const bucket = rateLimitBuckets.get(clientKey) || { count: 0, resetAt: now + windowMs };

    if (bucket.resetAt <= now) {
      bucket.count = 0;
      bucket.resetAt = now + windowMs;
    }

    bucket.count += 1;
    rateLimitBuckets.set(clientKey, bucket);

    if (bucket.count > max) {
      res.set("retry-after", String(Math.ceil((bucket.resetAt - now) / 1000)));
      res.status(429).json({ error: "Too many requests. Please wait and try again." });
      return;
    }

    next();
  };
}

const aiRateLimit = rateLimit({ key: "ai", windowMs: 60 * 1000, max: 12 });
const checkoutRateLimit = rateLimit({ key: "checkout", windowMs: 60 * 1000, max: 8 });
const ingestionRateLimit = rateLimit({ key: "ingestion", windowMs: 60 * 1000, max: 20 });
const adminRateLimit = rateLimit({ key: "admin", windowMs: 60 * 1000, max: 10 });

function requireAiProviderConfigured(_req, res, next) {
  if (aiProvider === "ollama") {
    next();
    return;
  }

  if (process.env.OPENAI_API_KEY) {
    next();
    return;
  }

  res.status(500).json({ error: "No AI provider configured. Set AI_PROVIDER=ollama or add OPENAI_API_KEY in .env" });
}

async function checkOllamaStatus() {
  try {
    const response = await fetch(`${ollamaUrl}/api/tags`);
    if (!response.ok) return "unavailable";
    const data = await response.json();
    const models = Array.isArray(data.models) ? data.models : [];
    return models.some((model) => model.name === ollamaModel || model.model === ollamaModel)
      ? "ready"
      : "model_missing";
  } catch (_error) {
    return "unavailable";
  }
}

function configured(value) {
  return Boolean(String(value || "").trim());
}

function aiQuotaForPlan(plan) {
  return aiDailyQuotas[plan] || aiDailyQuotas.Starter;
}

function dailyResetAt() {
  const reset = new Date();
  reset.setUTCHours(24, 0, 0, 0);
  return reset.getTime();
}

function applyQuotaHeaders(res, quota) {
  res.set("x-ai-quota-limit", String(quota.limit));
  res.set("x-ai-quota-remaining", String(Math.max(quota.remaining, 0)));
  res.set("x-ai-quota-reset", quota.resetAt);
}

function currentMemoryAiQuota(req) {
  const plan = req.subscription?.plan || (req.user?.demo ? "Demo" : "Starter");
  const limit = aiQuotaForPlan(plan);
  const key = `${req.user?.id || req.ip}:${plan}`;
  const now = Date.now();
  const current = aiUsageBuckets.get(key) || { count: 0, resetAt: dailyResetAt() };

  if (current.resetAt <= now) {
    current.count = 0;
    current.resetAt = dailyResetAt();
    aiUsageBuckets.set(key, current);
  }

  return {
    plan,
    limit,
    used: current.count,
    remaining: Math.max(limit - current.count, 0),
    resetAt: new Date(current.resetAt).toISOString(),
    persisted: false,
  };
}

function consumeMemoryAiQuota(req, res) {
  const quota = currentMemoryAiQuota(req);
  const { plan, limit } = quota;
  const key = `${req.user?.id || req.ip}:${plan}`;
  const now = Date.now();
  const current = aiUsageBuckets.get(key) || { count: 0, resetAt: dailyResetAt() };

  if (current.resetAt <= now) {
    current.count = 0;
    current.resetAt = dailyResetAt();
  }

  if (current.count >= limit) {
    applyQuotaHeaders(res, {
      limit,
      remaining: 0,
      resetAt: new Date(current.resetAt).toISOString(),
    });
    res.status(429).json({ error: `Daily AI quota reached for ${plan} plan`, limit, remaining: 0 });
    return false;
  }

  current.count += 1;
  aiUsageBuckets.set(key, current);
  applyQuotaHeaders(res, {
    limit,
    remaining: Math.max(limit - current.count, 0),
    resetAt: new Date(current.resetAt).toISOString(),
  });
  return true;
}

async function currentPersistentAiQuota(req) {
  const plan = req.subscription?.plan || "Starter";
  const limit = aiQuotaForPlan(plan);
  const today = new Date().toISOString().slice(0, 10);
  const rows = await supabaseRest(
    `ai_usage_daily?user_id=eq.${req.user.id}&usage_date=eq.${today}&select=count,plan&limit=1`,
    { method: "GET" },
  );
  const used = Number(rows?.[0]?.count || 0);
  return {
    plan,
    limit,
    used,
    remaining: Math.max(limit - used, 0),
    resetAt: new Date(dailyResetAt()).toISOString(),
    persisted: true,
  };
}

async function consumePersistentAiQuota(req, res) {
  const plan = req.subscription?.plan || "Starter";
  const limit = aiQuotaForPlan(plan);
  const result = await supabaseRest("rpc/consume_ai_quota", {
    method: "POST",
    body: JSON.stringify({
      p_user_id: req.user.id,
      p_plan: plan,
      p_limit: limit,
    }),
  });
  const quota = Array.isArray(result) ? result[0] : result;
  const resetAt = quota.resetAt || quota.resetat || new Date(dailyResetAt()).toISOString();

  applyQuotaHeaders(res, {
    limit: quota.limit ?? limit,
    remaining: quota.remaining ?? 0,
    resetAt,
  });

  if (!quota.allowed) {
    res.status(429).json({
      error: `Daily AI quota reached for ${plan} plan`,
      limit: quota.limit ?? limit,
      remaining: 0,
    });
    return false;
  }

  return true;
}

async function consumeAiQuota(req, res) {
  if (req.user?.demo) return consumeMemoryAiQuota(req, res);

  try {
    return await consumePersistentAiQuota(req, res);
  } catch (error) {
    console.warn("Persistent AI quota failed, using memory quota:", error.message);
    return consumeMemoryAiQuota(req, res);
  }
}

async function healthPayload() {
  const ollama = await checkOllamaStatus();
  return {
    ok: true,
    service: "adspy-ai-server",
    version: appVersion,
    ai: {
      provider: aiProvider,
      ollama,
      ollamaModel,
      openai: configured(process.env.OPENAI_API_KEY) ? "configured" : "not_configured",
    },
    supabase: {
      url: configured(supabaseUrl) ? "configured" : "not_configured",
      anonKey: configured(supabaseAnonKey) ? "configured" : "not_configured",
      serviceRoleKey: configured(supabaseServiceRoleKey) ? "configured" : "not_configured",
    },
    payments: {
      paypal: configured(process.env.PAYPAL_CLIENT_ID) && configured(process.env.PAYPAL_CLIENT_SECRET)
        ? "configured"
        : "not_configured",
      paypalEnv: process.env.PAYPAL_ENV === "live" ? "live" : "sandbox",
      stripe: stripe ? "configured" : "not_configured",
    },
    ingestion: configured(ingestionApiKey) ? "configured" : "not_configured",
    admin: configured(adminApiKey) ? "configured" : "not_configured",
    demoAi: allowDemoAi ? "enabled" : "disabled",
    aiDailyQuotas,
  };
}

async function requireUser(req, res, next) {
  if (allowDemoAi && req.get("x-demo-mode") === "true") {
    req.user = { id: "demo-user", email: "demo@adspy.ai", demo: true };
    next();
    return;
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    res.status(500).json({ error: "Supabase auth config is missing in .env" });
    return;
  }

  const authHeader = req.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseAnonKey,
        authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      res.status(401).json({ error: "Invalid or expired session" });
      return;
    }
    req.user = await response.json();
    next();
  } catch (_error) {
    res.status(503).json({ error: "Could not verify Supabase session" });
  }
}

async function requireRealUser(req, res, next) {
  await requireUser(req, res, () => {
    if (req.user?.demo) {
      res.status(401).json({ error: "Sign in with Supabase before checkout" });
      return;
    }
    next();
  });
}

async function requireActiveSubscription(req, res, next) {
  await requireUser(req, res, async () => {
    if (req.user?.demo) {
      req.subscription = { plan: "Demo", status: "active" };
      next();
      return;
    }
    if (!supabaseServiceRoleKey) {
      res.status(500).json({ error: "SUPABASE_SERVICE_ROLE_KEY is missing in .env" });
      return;
    }

    const rows = await supabaseRest(
      `subscriptions?user_id=eq.${req.user.id}&status=eq.active&select=id,plan,status,current_period_end&limit=1`,
      { method: "GET" },
    );
    const subscription = rows?.[0];
    const isCurrent = subscription?.current_period_end
      ? new Date(subscription.current_period_end).getTime() > Date.now()
      : Boolean(subscription);

    if (!isCurrent) {
      res.status(402).json({ error: "Active subscription required" });
      return;
    }

    req.subscription = {
      plan: subscription.plan || "Starter",
      status: subscription.status || "active",
    };
    next();
  });
}

function cleanText(value, fallback = "") {
  return String(value || fallback).trim().slice(0, 500);
}

function cleanUrl(value) {
  return String(value || "").trim().slice(0, 1200);
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ""));
}

function intValue(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : fallback;
}

function requireFields(fields, body) {
  return fields.filter((field) => !cleanText(body[field]));
}

function planFromBody(body) {
  const plan = cleanText(body.plan);
  return planCatalog[plan] || null;
}

function asyncHandler(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      next(error);
    }
  };
}

function exposeUpstreamError(error, fallbackMessage = "Upstream service request failed") {
  const exposed = new Error(error?.message || fallbackMessage);
  exposed.statusCode = error?.status || error?.statusCode || 502;
  exposed.details = {
    type: error?.type,
    code: error?.code,
    status: error?.status,
  };
  return exposed;
}

async function generateWithOllama(prompt) {
  const response = await fetch(`${ollamaUrl}/api/generate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: ollamaModel,
      prompt,
      stream: false,
      options: {
        num_predict: 220,
        temperature: 0.75,
      },
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || "Ollama generation failed");
  }
  return data.response || "";
}

async function generateAiText(openAiInput, ollamaPrompt) {
  if (aiProvider === "ollama") {
    try {
      const text = await generateWithOllama(ollamaPrompt);
      return { text, provider: "ollama" };
    } catch (error) {
      console.warn("Ollama failed, trying OpenAI:", error.message);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await openai.responses.create({
        model: "gpt-5.2",
        input: openAiInput,
      });
      return { text: response.output_text, provider: "openai" };
    } catch (error) {
      console.warn("OpenAI failed, trying Ollama:", error.message);
    }
  }

  if (aiProvider !== "ollama") {
    try {
      const text = await generateWithOllama(ollamaPrompt);
      return { text, provider: "ollama" };
    } catch (error) {
      throw exposeUpstreamError(error, "AI generation failed");
    }
  }

  try {
    const text = await generateWithOllama(ollamaPrompt);
    return { text, provider: "ollama" };
  } catch (error) {
    throw exposeUpstreamError(error, "AI generation failed");
  }
}

function normalizePlatform(value) {
  const normalized = String(value || "").toLowerCase().replace(/[\s-]+/g, "_");
  const map = {
    facebook_ads: "facebook",
    meta: "facebook",
    tiktok_ads: "tiktok",
    instagram_reels: "instagram",
    youtube: "youtube_shorts",
    youtube_shorts: "youtube_shorts",
  };
  const platform = map[normalized] || normalized;
  return ["facebook", "tiktok", "instagram", "youtube_shorts"].includes(platform)
    ? platform
    : null;
}

function normalizeProductSource(value) {
  const platform = normalizePlatform(value);
  if (platform) return platform;
  const normalized = String(value || "").toLowerCase().replace(/[\s-]+/g, "_");
  return normalized === "shopify" ? "shopify" : null;
}

function normalizeCreativeType(value) {
  const normalized = String(value || "").toLowerCase();
  return ["video", "image", "carousel"].includes(normalized) ? normalized : "video";
}

function normalizeHookType(value) {
  const normalized = String(value || "curiosity").toLowerCase();
  const allowed = new Set([
    "curiosity",
    "problem",
    "fear",
    "emotional",
    "benefit",
    "social proof",
    "urgency",
    "desire",
    "contrarian",
    "before/after",
    "mistake",
  ]);
  return allowed.has(normalized) ? normalized : "curiosity";
}

function requireIngestionKey(req, res, next) {
  if (!ingestionApiKey) {
    res.status(500).json({ error: "INGESTION_API_KEY is missing in .env" });
    return;
  }
  if (!supabaseServiceRoleKey) {
    res.status(500).json({ error: "SUPABASE_SERVICE_ROLE_KEY is missing in .env" });
    return;
  }
  if (req.get("x-ingestion-key") !== ingestionApiKey) {
    res.status(401).json({ error: "Invalid ingestion key" });
    return;
  }
  next();
}

function requireAdminKey(req, res, next) {
  if (!adminApiKey) {
    res.status(500).json({ error: "ADMIN_API_KEY is missing in .env" });
    return;
  }
  if (!supabaseServiceRoleKey) {
    res.status(500).json({ error: "SUPABASE_SERVICE_ROLE_KEY is missing in .env" });
    return;
  }
  if (req.get("x-admin-key") !== adminApiKey) {
    res.status(401).json({ error: "Invalid admin key" });
    return;
  }
  next();
}

async function supabaseRest(path, options = {}) {
  if (!supabaseUrl) {
    throw new Error("SUPABASE_URL is missing in .env");
  }
  if (!supabaseServiceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing in .env");
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: supabaseServiceRoleKey,
      authorization: `Bearer ${supabaseServiceRoleKey}`,
      "content-type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (_error) {
      data = { message: text };
    }
  }
  if (!response.ok) {
    const error = new Error(data?.message || data?.error || "Supabase REST request failed");
    error.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502;
    error.details = data;
    throw error;
  }
  return data;
}

function subscriptionPayloadFromStripe(subscription, fallback = {}) {
  const metadata = {
    ...(subscription.metadata || {}),
    ...(fallback.metadata || {}),
  };
  return {
    user_id: metadata.user_id,
    provider: "stripe",
    plan: metadata.plan || fallback.plan || "Unknown",
    status: subscription.status || "inactive",
    stripe_customer_id: typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id,
    stripe_subscription_id: subscription.id,
    current_period_end: subscription.current_period_end
      ? new Date(subscription.current_period_end * 1000).toISOString()
      : null,
    updated_at: new Date().toISOString(),
  };
}

async function upsertStripeSubscription(subscription, fallback = {}) {
  const payload = subscriptionPayloadFromStripe(subscription, fallback);
  if (!isUuid(payload.user_id) || !payload.stripe_subscription_id) return;

  await supabaseRest("subscriptions?on_conflict=user_id,provider", {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(payload),
  });
}

async function upsertManualSubscription({ userId, plan, days }) {
  const activeUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  await supabaseRest("subscriptions?on_conflict=user_id,provider", {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      user_id: userId,
      provider: "manual",
      plan,
      status: "active",
      current_period_end: activeUntil,
      updated_at: new Date().toISOString(),
    }),
  });
  return activeUntil;
}

async function upsertPaypalSubscription({ userId, plan, orderId, captureId, status }) {
  const activeUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  await supabaseRest("subscriptions?on_conflict=user_id,provider", {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      user_id: userId,
      provider: "paypal",
      plan,
      status,
      paypal_order_id: orderId,
      paypal_capture_id: captureId,
      current_period_end: status === "active" ? activeUntil : null,
      updated_at: new Date().toISOString(),
    }),
  });
}

async function handleStripeEvent(event) {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.mode !== "subscription" || !session.subscription) return;

    const subscription = await stripe.subscriptions.retrieve(session.subscription);
    await upsertStripeSubscription(subscription, {
      metadata: {
        user_id: session.metadata?.user_id || session.client_reference_id,
        plan: session.metadata?.plan,
      },
    });
    return;
  }

  if (["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) {
    await upsertStripeSubscription(event.data.object);
  }
}

app.get("/api/health", asyncHandler(async (_req, res) => {
  res.json(await healthPayload());
}));

app.get("/api/me/subscription", requireRealUser, asyncHandler(async (req, res) => {
  if (!supabaseServiceRoleKey) {
    res.status(500).json({ error: "SUPABASE_SERVICE_ROLE_KEY is missing in .env" });
    return;
  }

  const subscription = await supabaseRest(`subscriptions?user_id=eq.${req.user.id}&select=plan,status,current_period_end,provider&limit=1`, {
    method: "GET",
  });

  res.json({
    subscription: subscription?.[0] || {
      plan: "Free",
      status: "inactive",
      provider: null,
      current_period_end: null,
    },
  });
}));

app.get("/api/me/ai-usage", requireActiveSubscription, asyncHandler(async (req, res) => {
  if (req.user?.demo) {
    res.json({ usage: currentMemoryAiQuota(req) });
    return;
  }

  try {
    res.json({ usage: await currentPersistentAiQuota(req) });
  } catch (error) {
    console.warn("Persistent AI usage read failed, using memory quota:", error.message);
    res.json({ usage: currentMemoryAiQuota(req) });
  }
}));

app.post("/api/admin/grant-subscription", adminRateLimit, requireAdminKey, asyncHandler(async (req, res) => {
  const userId = cleanText(req.body.user_id);
  const plan = planFromBody(req.body);
  const days = Math.min(Math.max(intValue(req.body.days || 30), 1), 365);

  if (!isUuid(userId)) {
    res.status(400).json({ error: "user_id must be a valid Supabase user UUID" });
    return;
  }
  if (!plan) {
    res.status(400).json({ error: "Unknown subscription plan" });
    return;
  }

  const currentPeriodEnd = await upsertManualSubscription({
    userId,
    plan: plan.name,
    days,
  });

  res.json({
    ok: true,
    user_id: userId,
    plan: plan.name,
    status: "active",
    provider: "manual",
    current_period_end: currentPeriodEnd,
  });
}));

app.get("/api/admin/beta-summary", adminRateLimit, requireAdminKey, asyncHandler(async (_req, res) => {
  const rows = await supabaseRest(
    "subscriptions?provider=eq.manual&status=eq.active&select=plan,current_period_end",
    { method: "GET" },
  );
  const activeRows = (rows || []).filter((row) => {
    return row.current_period_end ? new Date(row.current_period_end).getTime() > Date.now() : true;
  });
  const byPlan = activeRows.reduce((counts, row) => {
    const plan = row.plan || "Unknown";
    counts[plan] = (counts[plan] || 0) + 1;
    return counts;
  }, {});

  res.json({
    ok: true,
    active_beta_users: activeRows.length,
    by_plan: byPlan,
  });
}));

app.get("/api/admin/users", adminRateLimit, requireAdminKey, asyncHandler(async (_req, res) => {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    res.status(500).json({ error: "Supabase admin config is missing in .env" });
    return;
  }

  const users = (await supabaseAdminUsers()).map((user) => ({
    id: user.id,
    email: user.email,
    created_at: user.created_at,
    last_sign_in_at: user.last_sign_in_at,
  }));

  res.json({ ok: true, users });
}));

async function supabaseAdminUsers() {
  const response = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=100`, {
    headers: {
      apikey: supabaseServiceRoleKey,
      authorization: `Bearer ${supabaseServiceRoleKey}`,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Supabase admin users request failed");
  }
  return data.users || [];
}

async function supabaseCreateAdminUser({ email, password }) {
  const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: supabaseServiceRoleKey,
      authorization: `Bearer ${supabaseServiceRoleKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        source: "adspy_beta_admin",
      },
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Supabase admin user create request failed");
  }
  return data;
}

app.post("/api/admin/create-tester", adminRateLimit, requireAdminKey, asyncHandler(async (req, res) => {
  const email = cleanText(req.body.email).toLowerCase();
  const password = cleanText(req.body.password);

  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "A valid email is required" });
    return;
  }

  if (!password || password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }

  const existingUser = (await supabaseAdminUsers())
    .find((user) => String(user.email || "").toLowerCase() === email);
  if (existingUser) {
    res.status(409).json({
      error: "Tester already exists",
      email: existingUser.email,
      user_id: existingUser.id,
      next_action: "Grant access with beta-invite -Grant.",
    });
    return;
  }

  const user = await supabaseCreateAdminUser({ email, password });
  res.json({
    ok: true,
    email: user.email,
    user_id: user.id,
    email_confirmed: Boolean(user.email_confirmed_at),
    next_action: "Grant access with beta-invite -Grant.",
  });
}));

app.get("/api/admin/subscriptions", adminRateLimit, requireAdminKey, asyncHandler(async (_req, res) => {
  const [subscriptions, users] = await Promise.all([
    supabaseRest("subscriptions?select=user_id,provider,plan,status,current_period_end,updated_at&order=updated_at.desc", { method: "GET" }),
    supabaseAdminUsers(),
  ]);
  const emailById = new Map(users.map((user) => [user.id, user.email]));
  const rows = (subscriptions || []).map((subscription) => ({
    ...subscription,
    email: emailById.get(subscription.user_id) || null,
  }));

  res.json({ ok: true, subscriptions: rows });
}));

app.get("/api/admin/tester-status", adminRateLimit, requireAdminKey, asyncHandler(async (req, res) => {
  const email = cleanText(req.query.email).toLowerCase();
  if (!email) {
    res.status(400).json({ error: "email query parameter is required" });
    return;
  }

  const users = await supabaseAdminUsers();
  const user = users.find((item) => String(item.email || "").toLowerCase() === email);
  if (!user) {
    res.json({
      ok: true,
      email,
      user_status: "not_found",
      next_action: "Ask the tester to create an account, then rerun beta-invite with -Grant.",
    });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const [subscriptions, usageRows, feedbackRows] = await Promise.all([
    supabaseRest(`subscriptions?user_id=eq.${user.id}&select=provider,plan,status,current_period_end,updated_at&order=updated_at.desc`, { method: "GET" }),
    supabaseRest(`ai_usage_daily?user_id=eq.${user.id}&usage_date=eq.${today}&select=plan,count,usage_date,updated_at&limit=1`, { method: "GET" }).catch(() => []),
    supabaseRest(`beta_feedback?user_id=eq.${user.id}&select=category,rating,message,created_at&order=created_at.desc&limit=5`, { method: "GET" }).catch(() => []),
  ]);
  const subscription = subscriptions?.[0] || {
    provider: null,
    plan: "Free",
    status: "inactive",
    current_period_end: null,
    updated_at: null,
  };
  const isExpired = subscription.current_period_end
    ? new Date(subscription.current_period_end).getTime() <= Date.now()
    : false;
  const plan = subscription.status === "active" && !isExpired ? subscription.plan : "Free";
  const quotaLimit = aiQuotaForPlan(plan === "Free" ? "Starter" : plan);
  const quotaUsed = Number(usageRows?.[0]?.count || 0);

  res.json({
    ok: true,
    email: user.email,
    user_status: "found",
    user_id: user.id,
    created_at: user.created_at,
    last_sign_in_at: user.last_sign_in_at,
    subscription: {
      ...subscription,
      expired: isExpired,
      active_access: subscription.status === "active" && !isExpired,
    },
    ai_usage_today: {
      plan,
      limit: quotaLimit,
      used: quotaUsed,
      remaining: Math.max(quotaLimit - quotaUsed, 0),
      persisted: Boolean(usageRows?.[0]),
    },
    feedback_count_recent: feedbackRows?.length || 0,
    latest_feedback: feedbackRows?.[0] || null,
    next_action: subscription.status === "active" && !isExpired
      ? "Tester is ready. Ask them to open the app and submit feedback from Beta Guide."
      : "Grant access with beta-invite -Grant or grant-plan.ps1.",
  });
}));

app.get("/api/admin/beta-feedback", adminRateLimit, requireAdminKey, asyncHandler(async (_req, res) => {
  const [feedback, users] = await Promise.all([
    supabaseRest("beta_feedback?select=user_id,category,rating,message,created_at&order=created_at.desc&limit=100", { method: "GET" }),
    supabaseAdminUsers(),
  ]);
  const emailById = new Map(users.map((user) => [user.id, user.email]));
  const rows = (feedback || []).map((item) => ({
    ...item,
    email: emailById.get(item.user_id) || null,
  }));

  res.json({ ok: true, feedback: rows });
}));

app.post("/api/admin/revoke-subscription", adminRateLimit, requireAdminKey, asyncHandler(async (req, res) => {
  const userId = cleanText(req.body.user_id);
  if (!isUuid(userId)) {
    res.status(400).json({ error: "user_id must be a valid Supabase user UUID" });
    return;
  }

  await supabaseRest(`subscriptions?user_id=eq.${userId}&provider=eq.manual`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      status: "inactive",
      current_period_end: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }),
  });

  res.json({
    ok: true,
    user_id: userId,
    provider: "manual",
    status: "inactive",
  });
}));

app.post("/api/import-ads", ingestionRateLimit, requireIngestionKey, asyncHandler(async (req, res) => {
  const userId = cleanText(req.body.user_id);
  const source = cleanText(req.body.source, "external");
  const records = Array.isArray(req.body.ads) ? req.body.ads.slice(0, 100) : [];
  if (!isUuid(userId)) {
    res.status(400).json({ error: "user_id must be a valid Supabase user UUID" });
    return;
  }
  if (!records.length) {
    res.status(400).json({ error: "ads must be a non-empty array" });
    return;
  }

  const rows = records.map((ad, index) => {
    const engagement = intValue(ad.engagement);
    const platform = normalizePlatform(ad.platform);
    const sourceAdId = cleanText(ad.source_ad_id || ad.id);
    if (!platform) {
      const error = new Error(`Invalid platform at ads[${index}]. Use facebook, tiktok, instagram, or youtube_shorts.`);
      error.statusCode = 400;
      throw error;
    }
    if (!sourceAdId) {
      const error = new Error(`source_ad_id is required at ads[${index}] so imports can be deduplicated.`);
      error.statusCode = 400;
      throw error;
    }

    return {
      user_id: userId,
      source,
      source_ad_id: sourceAdId,
      platform,
      ad_url: cleanUrl(ad.ad_url || ad.url || "https://example.com/ad"),
      creative_type: normalizeCreativeType(ad.creative_type || ad.creativeType),
      advertiser: cleanText(ad.advertiser, "Unknown advertiser"),
      niche: cleanText(ad.niche, "Uncategorized"),
      market: cleanText(ad.market || ad.country, "US"),
      engagement,
      likes: intValue(ad.likes),
      comments: intValue(ad.comments),
      shares: intValue(ad.shares),
      views: intValue(ad.views, engagement * 4),
      winning_score: Math.max(0, Math.min(100, intValue(ad.winning_score || ad.score))),
      hook_text: cleanText(ad.hook_text || ad.hook),
      hook_type: normalizeHookType(ad.hook_type || ad.hookType),
      target_audience: cleanText(ad.target_audience || ad.audience),
      marketing_angle: cleanText(ad.marketing_angle || ad.angle),
      emotion_type: cleanText(ad.emotion_type || ad.emotion),
      product_name: cleanText(ad.product_name || ad.product),
      preview_url: cleanUrl(ad.preview_url),
      discovered_at: ad.discovered_at || new Date().toISOString(),
      raw_payload: ad,
    };
  });

  await supabaseRest("ads?on_conflict=user_id,source,source_ad_id", {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });

  await supabaseRest("import_jobs", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      user_id: userId,
      source,
      status: "completed",
      records_received: records.length,
      records_inserted: rows.length,
    }),
  });

  res.json({ ok: true, received: records.length, imported: rows.length });
}));

app.post("/api/import-products", ingestionRateLimit, requireIngestionKey, asyncHandler(async (req, res) => {
  const userId = cleanText(req.body.user_id);
  const source = cleanText(req.body.source, "external_products");
  const records = Array.isArray(req.body.products) ? req.body.products.slice(0, 100) : [];
  if (!isUuid(userId)) {
    res.status(400).json({ error: "user_id must be a valid Supabase user UUID" });
    return;
  }
  if (!records.length) {
    res.status(400).json({ error: "products must be a non-empty array" });
    return;
  }

  const rows = records.map((product, index) => {
    const platformSource = normalizeProductSource(product.platform_source || product.platform || product.source);
    const storeUrl = cleanUrl(product.store_url || product.url);
    if (!platformSource) {
      const error = new Error(`Invalid platform_source at products[${index}]. Use facebook, tiktok, instagram, shopify, or youtube_shorts.`);
      error.statusCode = 400;
      throw error;
    }
    if (!storeUrl || !/^https?:\/\//i.test(storeUrl)) {
      const error = new Error(`store_url must be a valid http(s) URL at products[${index}] so products can be deduplicated.`);
      error.statusCode = 400;
      throw error;
    }

    return {
      user_id: userId,
      product_name: cleanText(product.product_name || product.name, "Unknown product"),
      store_url: storeUrl,
      price: Math.max(0, Number(product.price || 0)),
      niche: cleanText(product.niche, "Uncategorized"),
      platform_source: platformSource,
      market: cleanText(product.market || product.country, "US"),
      target_audience: cleanText(product.target_audience || product.audience),
      engagement: intValue(product.engagement),
      trend_velocity: intValue(product.trend_velocity || product.trend),
      newest_ads_count: intValue(product.newest_ads_count || product.newest),
      description: cleanText(product.description),
      image_url: cleanUrl(product.image_url),
    };
  });

  await supabaseRest("products?on_conflict=user_id,store_url", {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });

  await supabaseRest("import_jobs", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      user_id: userId,
      source,
      status: "completed",
      records_received: records.length,
      records_inserted: rows.length,
    }),
  });

  res.json({ ok: true, received: records.length, imported: rows.length });
}));

app.post("/api/generate-script", aiRateLimit, requireAiProviderConfigured, requireActiveSubscription, asyncHandler(async (req, res) => {
  const missing = requireFields(["product", "niche", "audience", "hookType"], req.body);
  if (missing.length) {
    res.status(400).json({ error: `Missing required field(s): ${missing.join(", ")}` });
    return;
  }
  if (!(await consumeAiQuota(req, res))) return;

  const product = cleanText(req.body.product);
  const niche = cleanText(req.body.niche);
  const audience = cleanText(req.body.audience);
  const hookType = cleanText(req.body.hookType);

  const userPrompt = `Generate an ad script for:
Product: ${product}
Niche: ${niche}
Target audience: ${audience}
Hook type: ${hookType}
Hook type rule: ${hookInstructions[hookType] || "Follow the selected hook type clearly."}

Return exactly these sections:
Selected hook type: ${hookType}
Hook:
Script:
Marketing angle:
CTA:

Important:
- The Hook must visibly match the selected hook type.
- If hook type changes, the Hook and first sentence must change meaningfully.
- Keep it short-form video style for TikTok/Reels/Shorts.`;
  const localPrompt = `Write a concise short-form ad script.
Product: ${product}
Niche: ${niche}
Audience: ${audience}
Hook type: ${hookType}

Return only:
Selected hook type: ${hookType}
Hook:
Script:
Marketing angle:
CTA:

Keep it under 120 words. No intro.`;

  const result = await generateAiText(
    [
        {
          role: "system",
          content:
            "You are an expert direct-response ad strategist. Write concise, practical ad creative for short-form ecommerce ads.",
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    localPrompt,
  );

  res.json({ text: result.text, provider: result.provider });
}));

app.post("/api/generate-hook-variations", aiRateLimit, requireAiProviderConfigured, requireActiveSubscription, asyncHandler(async (req, res) => {
  const missing = requireFields(["hook", "niche", "audience", "platform"], req.body);
  if (missing.length) {
    res.status(400).json({ error: `Missing required field(s): ${missing.join(", ")}` });
    return;
  }
  if (!(await consumeAiQuota(req, res))) return;

  const hook = cleanText(req.body.hook);
  const niche = cleanText(req.body.niche);
  const audience = cleanText(req.body.audience);
  const platform = cleanText(req.body.platform);

  const prompt = `Create 5 short-form ad hook variations.
Original hook: ${hook}
Platform: ${platform}
Niche: ${niche}
Target audience: ${audience}

Make the hooks punchy, specific, and suitable for TikTok/Reels/Shorts. Return a numbered list only. Keep each line under 14 words.`;
  const result = await generateAiText(prompt, prompt);

  res.json({ text: result.text, provider: result.provider });
}));

app.post("/api/create-stripe-checkout", checkoutRateLimit, requireRealUser, asyncHandler(async (req, res) => {
  const plan = planFromBody(req.body);
  if (!plan) {
    res.status(400).json({ error: "Unknown subscription plan" });
    return;
  }
  if (!stripe) {
    res.status(500).json({ error: "STRIPE_SECRET_KEY is missing in .env" });
    return;
  }

  const priceId = process.env[plan.stripePriceEnv];
  if (!priceId) {
    res.status(500).json({ error: `${plan.stripePriceEnv} is missing in .env` });
    return;
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appBaseUrl}#plans?checkout=stripe-success`,
    cancel_url: `${appBaseUrl}#plans?checkout=stripe-cancel`,
    client_reference_id: req.user.id,
    customer_email: req.user.email,
    metadata: {
      user_id: req.user.id,
      plan: plan.name,
    },
    subscription_data: {
      metadata: {
        user_id: req.user.id,
        plan: plan.name,
      },
    },
  });

  res.json({ url: session.url });
}));

async function getPaypalAccessToken() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error("PayPal credentials are missing in .env");
  }

  const basic = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
  const response = await fetch(`${paypalBaseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      authorization: `Basic ${basic}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error_description || "PayPal authentication failed");
  }
  return data.access_token;
}

app.post("/api/create-paypal-order", checkoutRateLimit, requireRealUser, asyncHandler(async (req, res) => {
  const plan = planFromBody(req.body);
  if (!plan) {
    res.status(400).json({ error: "Unknown subscription plan" });
    return;
  }

  const token = await getPaypalAccessToken();
  const response = await fetch(`${paypalBaseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        custom_id: `${req.user.id}:${plan.name}`,
        description: `AdSpy AI ${plan.name} plan`,
        amount: {
          currency_code: "USD",
          value: plan.price.toFixed(2),
        },
      }],
      application_context: {
        brand_name: "AdSpy AI",
        user_action: "PAY_NOW",
        return_url: `${appBaseUrl}?checkout=paypal-success`,
        cancel_url: `${appBaseUrl}?checkout=paypal-cancel`,
      },
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "PayPal order creation failed");
  }

  const approve = data.links?.find((link) => link.rel === "approve");
  res.json({ url: approve?.href, id: data.id });
}));

app.post("/api/capture-paypal-order", checkoutRateLimit, requireRealUser, asyncHandler(async (req, res) => {
  const orderId = cleanText(req.body.orderId || req.body.token);
  if (!orderId) {
    res.status(400).json({ error: "PayPal order id is required" });
    return;
  }

  const token = await getPaypalAccessToken();
  const response = await fetch(`${paypalBaseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "PayPal capture failed");
  }

  const purchaseUnit = data.purchase_units?.[0];
  const [userId, plan = "Unknown"] = String(purchaseUnit?.custom_id || "").split(":");
  if (userId !== req.user.id) {
    res.status(403).json({ error: "PayPal order does not belong to this user" });
    return;
  }

  const capture = purchaseUnit?.payments?.captures?.[0];
  const isCompleted = data.status === "COMPLETED" || capture?.status === "COMPLETED";
  await upsertPaypalSubscription({
    userId: req.user.id,
    plan,
    orderId: data.id || orderId,
    captureId: capture?.id || null,
    status: isCompleted ? "active" : "inactive",
  });

  res.json({
    ok: true,
    status: isCompleted ? "active" : "inactive",
    plan,
  });
}));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/:file", (req, res, next) => {
  const file = req.params.file;
  if (!publicFiles.has(file)) {
    next();
    return;
  }

  res.sendFile(path.join(__dirname, file));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.statusCode || 500).json({
    error: error.statusCode ? error.message : "Server request failed",
    details: error.details || undefined,
  });
});

app.listen(port, () => {
  console.log(`AI server running on http://127.0.0.1:${port}`);
});
