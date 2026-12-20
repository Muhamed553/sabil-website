#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || "a82e3faa3704c20e3ef42a5d4257f176";
const PROJECT = process.env.CLOUDFLARE_PAGES_PROJECT || "sabil-website";
const ROOT = path.join(__dirname, "website");
const API = "https://api.cloudflare.com/client/v4";

if (!TOKEN) {
  console.error("CLOUDFLARE_API_TOKEN env var is required.");
  process.exit(1);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

function walk(dir, base = "") {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = base + "/" + ent.name;
    if (ent.isDirectory()) out = out.concat(walk(full, rel));
    else out.push({ rel, full });
  }
  return out;
}

async function cf(endpoint, opts = {}) {
  const res = await fetch(API + endpoint, opts);
  const txt = await res.text();
  let json;
  try { json = JSON.parse(txt); } catch { throw new Error(`HTTP ${res.status}: ${txt.slice(0, 300)}`); }
  if (!res.ok || json.success === false) {
    throw new Error(`HTTP ${res.status} on ${endpoint}: ${JSON.stringify(json.errors || json).slice(0, 400)}`);
  }
  return json.result;
}

(async () => {
  const SPECIAL = new Set(["/_headers", "/_redirects"]);
  const files = walk(ROOT).filter((f) => !SPECIAL.has(f.rel));
  const manifest = {};
  const byHash = new Map();

  for (const f of files) {
    const buf = fs.readFileSync(f.full);
    const b64 = buf.toString("base64");
    const ext = path.extname(f.rel).toLowerCase();
    const key = crypto.createHash("sha256").update(b64 + ext.slice(1)).digest("hex").slice(0, 32);
    manifest[f.rel] = key;
    byHash.set(key, { key, value: b64, metadata: { contentType: MIME[ext] || "application/octet-stream" }, base64: true });
  }

  const tok = await cf(`/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT}/upload-token`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  const jwt = tok.jwt;
  const allHashes = [...byHash.keys()];
  const missing = await cf(`/pages/assets/check-missing`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
    body: JSON.stringify({ hashes: allHashes }),
  });

  let batch = [], batchSize = 0;
  const flush = async () => {
    if (!batch.length) return;
    await cf(`/pages/assets/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
      body: JSON.stringify(batch),
    });
    batch = [];
    batchSize = 0;
  };
  for (const h of missing) {
    const item = byHash.get(h);
    if (batch.length && batchSize + item.value.length > 1_500_000) await flush();
    batch.push(item);
    batchSize += item.value.length;
  }
  await flush();

  await cf(`/pages/assets/upsert-hashes`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
    body: JSON.stringify({ hashes: allHashes }),
  });

  const form = new FormData();
  form.append("manifest", JSON.stringify(manifest));
  form.append("branch", "main");
  for (const name of ["_headers", "_redirects"]) {
    const p = path.join(ROOT, name);
    if (fs.existsSync(p)) {
      form.append(name, new Blob([fs.readFileSync(p)], { type: "text/plain" }), name);
    }
  }
  const dep = await cf(`/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT}/deployments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: form,
  });
  console.log(`Uploaded ${missing.length} changed files; deployed ${dep.id} -> ${dep.url}`);
})().catch((e) => {
  console.error("DEPLOY FAILED:", e.message);
  process.exit(1);
});
