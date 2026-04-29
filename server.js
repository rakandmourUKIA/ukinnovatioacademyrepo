const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const { seed } = require("./seed");

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-only-secret-change-me";
const ROOT = __dirname;

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ────────────────────── Auth ──────────────────────
function requireAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: "missing token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "invalid token" });
  }
}

app.post("/api/admin/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email and password required" });
  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "invalid credentials" });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, email: user.email });
});

app.get("/api/admin/me", requireAuth, async (req, res) => {
  res.json({ email: req.user.email });
});

// ────────────────────── Helpers ──────────────────────
function crud(modelName, options = {}) {
  const r = express.Router();
  const orderBy = options.orderBy || { order: "asc" };

  r.get("/", async (_req, res) => {
    const items = await prisma[modelName].findMany({ orderBy });
    res.json(items);
  });

  r.get("/:id", async (req, res) => {
    const item = await prisma[modelName].findUnique({ where: { id: Number(req.params.id) } });
    if (!item) return res.status(404).json({ error: "not found" });
    res.json(item);
  });

  r.post("/", requireAuth, async (req, res) => {
    try {
      const item = await prisma[modelName].create({ data: req.body });
      res.status(201).json(item);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  r.put("/:id", requireAuth, async (req, res) => {
    try {
      const data = { ...req.body };
      delete data.id;
      delete data.createdAt;
      delete data.updatedAt;
      const item = await prisma[modelName].update({ where: { id: Number(req.params.id) }, data });
      res.json(item);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  r.delete("/:id", requireAuth, async (req, res) => {
    try {
      await prisma[modelName].delete({ where: { id: Number(req.params.id) } });
      res.json({ ok: true });
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  return r;
}

// ────────────────────── Public + Admin CRUD ──────────────────────
app.use("/api/courses", crud("course"));
app.use("/api/categories", crud("category"));
app.use("/api/modules", crud("module"));
app.use("/api/posts", crud("post"));
app.use("/api/faqs", crud("faq"));
app.use("/api/plans", crud("plan"));

// ────────────────────── Site content (singletons) ──────────────────────
app.get("/api/content", async (_req, res) => {
  const all = await prisma.siteContent.findMany();
  const out = {};
  for (const r of all) {
    try { out[r.key] = JSON.parse(r.data); } catch { out[r.key] = r.data; }
  }
  res.json(out);
});

app.get("/api/content/:key", async (req, res) => {
  const r = await prisma.siteContent.findUnique({ where: { key: req.params.key } });
  if (!r) return res.status(404).json({ error: "not found" });
  try { res.json(JSON.parse(r.data)); } catch { res.json(r.data); }
});

app.put("/api/content/:key", requireAuth, async (req, res) => {
  const data = JSON.stringify(req.body);
  const r = await prisma.siteContent.upsert({
    where: { key: req.params.key },
    update: { data },
    create: { key: req.params.key, data },
  });
  try { res.json(JSON.parse(r.data)); } catch { res.json(r.data); }
});

// ────────────────────── Contact ──────────────────────
app.post("/api/contact", async (req, res) => {
  const { name, email, message, source } = req.body || {};
  if (!email) return res.status(400).json({ error: "email required" });
  const sub = await prisma.contactSubmission.create({ data: { name, email, message, source } });
  res.status(201).json({ id: sub.id, ok: true });
});

app.get("/api/contact-submissions", requireAuth, async (_req, res) => {
  const items = await prisma.contactSubmission.findMany({ orderBy: { createdAt: "desc" } });
  res.json(items);
});

app.delete("/api/contact-submissions/:id", requireAuth, async (req, res) => {
  await prisma.contactSubmission.delete({ where: { id: Number(req.params.id) } });
  res.json({ ok: true });
});

// ────────────────────── Admin SPA (Angular) ──────────────────────
const fs = require("fs");
const ADMIN_DIST = path.join(ROOT, "admin", "dist", "admin", "browser");
const adminBuilt = fs.existsSync(path.join(ADMIN_DIST, "index.html"));

if (adminBuilt) {
  app.use("/admin", express.static(ADMIN_DIST, { index: false }));
  app.get("/admin", (_req, res) => res.sendFile(path.join(ADMIN_DIST, "index.html")));
  app.get("/admin/*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(ADMIN_DIST, "index.html"));
  });
  console.log("Admin UI mounted at /admin");
} else {
  console.warn("Admin build not found at " + ADMIN_DIST + " — /admin will 404. Run `npm run build`.");
}

// ────────────────────── Static files ──────────────────────
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jsx": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

app.use(express.static(ROOT, {
  index: "index.html",
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    if (MIME[ext]) res.setHeader("Content-Type", MIME[ext]);
    res.setHeader("Cache-Control", "public, max-age=300");
  },
}));

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(ROOT, "index.html"));
});

// ────────────────────── Boot ──────────────────────
app.listen(PORT, "0.0.0.0", () => console.log(`Listening on ${PORT}`));

(async function () {
  if (!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL not set — running without database. API routes will error.");
    return;
  }
  try {
    await seed(prisma);
  } catch (e) {
    console.error("Seed failed:", e.message);
  }
})();
