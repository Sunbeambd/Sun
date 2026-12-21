import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { seedCMSData } from './src/data/seedData.ts';
import { generateWordPressZip } from './server/wordpressGenerator.ts';
import type { CMSData, CollectionKey, InquiryItem } from './src/types/cms.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'cms-store.json');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(seedCMSData, null, 2), 'utf-8');
  }
}

function readStore(): CMSData {
  ensureStorage();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    return JSON.parse(raw) as CMSData;
  } catch {
    fs.writeFileSync(STORE_PATH, JSON.stringify(seedCMSData, null, 2), 'utf-8');
    return structuredClone(seedCMSData);
  }
}

function writeStore(data: CMSData): CMSData {
  ensureStorage();
  data.updatedAt = new Date().toISOString();
  const tmp = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, STORE_PATH);
  return data;
}

const VALID_COLLECTIONS: CollectionKey[] = [
  'banners',
  'menus',
  'categories',
  'products',
  'services',
  'brands',
  'clients',
  'projects',
  'news',
];

function isValidCollection(val: string): val is CollectionKey {
  return VALID_COLLECTIONS.includes(val as CollectionKey);
}

function makeSlug(input: string): string {
  return (
    String(input || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

function escXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function startServer() {
  ensureStorage();
  const app = express();

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '10mb' }));
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Public + Admin CMS Read
  app.get('/api/cms', (_req, res) => {
    res.json(readStore());
  });

  // Update Site Settings, Contact Info, Footer, SEO, Analytics
  app.put('/api/cms/settings', (req, res) => {
    const store = readStore();
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ error: 'Invalid settings payload' });
      return;
    }
    store.settings = {
      ...store.settings,
      ...req.body,
      socialLinks: {
        ...store.settings.socialLinks,
        ...(req.body.socialLinks || {}),
      },
    };
    res.json(writeStore(store));
  });

  // Replace entire ordered array for banners/menus/etc.
  app.put('/api/cms/:collection/replace', (req, res) => {
    const { collection } = req.params;
    if (!isValidCollection(collection)) {
      res.status(404).json({ error: 'Unknown collection' });
      return;
    }
    if (!Array.isArray(req.body)) {
      res.status(400).json({ error: 'Expected array payload' });
      return;
    }
    const store = readStore();
    (store as unknown as Record<string, unknown>)[collection] = req.body;
    res.json(writeStore(store));
  });

  // Create item in collection
  app.post('/api/cms/:collection', (req, res) => {
    const { collection } = req.params;
    if (!isValidCollection(collection)) {
      res.status(404).json({ error: 'Unknown collection' });
      return;
    }
    const store = readStore();
    const list = store[collection] as unknown as Array<Record<string, unknown>>;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const id = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : `${collection.slice(0, 4)}-${crypto.randomBytes(4).toString('hex')}`;
    const item: Record<string, unknown> = { ...body, id };
    if (['categories', 'products', 'services', 'news'].includes(collection) && !item.slug) {
      item.slug = makeSlug(String(item.name || item.title || id));
    }
    if (collection === 'products') {
      item.updatedAt = new Date().toISOString().slice(0, 10);
    }
    list.push(item);
    res.status(201).json({ item, store: writeStore(store) });
  });

  // Update item in collection
  app.put('/api/cms/:collection/:id', (req, res) => {
    const { collection, id } = req.params;
    if (!isValidCollection(collection)) {
      res.status(404).json({ error: 'Unknown collection' });
      return;
    }
    const store = readStore();
    const list = store[collection] as unknown as Array<Record<string, unknown>>;
    const idx = list.findIndex((x) => x.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    const updated: Record<string, unknown> = {
      ...list[idx],
      ...(req.body && typeof req.body === 'object' ? req.body : {}),
      id,
    };
    if (collection === 'products') {
      updated.updatedAt = new Date().toISOString().slice(0, 10);
    }
    list[idx] = updated;
    res.json({ item: updated, store: writeStore(store) });
  });

  // Delete item in collection
  app.delete('/api/cms/:collection/:id', (req, res) => {
    const { collection, id } = req.params;
    if (!isValidCollection(collection)) {
      res.status(404).json({ error: 'Unknown collection' });
      return;
    }
    const store = readStore();
    const list = store[collection] as unknown as Array<Record<string, unknown>>;
    const filtered = list.filter((x) => x.id !== id);
    if (filtered.length === list.length) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    (store as unknown as Record<string, unknown>)[collection] = filtered;
    res.json({ store: writeStore(store) });
  });

  // Public Inquiry Form Submission with Honeypot Spam Protection
  app.post('/api/inquiries', (req, res) => {
    const body = req.body || {};
    if (body.website_hp) {
      res.status(201).json({ ok: true });
      return;
    }
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const organization = String(body.organization || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const inquiry: InquiryItem = {
      id: `inq-${crypto.randomBytes(4).toString('hex')}`,
      type: ['general', 'quotation', 'service', 'product'].includes(body.type) ? body.type : 'general',
      productId: body.productId ? String(body.productId).slice(0, 120) : undefined,
      productName: body.productName ? String(body.productName).slice(0, 200) : undefined,
      serviceName: body.serviceName ? String(body.serviceName).slice(0, 200) : undefined,
      name: name.slice(0, 120),
      organization: organization.slice(0, 160),
      phone: phone.slice(0, 60),
      email: email.slice(0, 160),
      message: message.slice(0, 3000),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.inquiries.unshift(inquiry);
    writeStore(store);
    res.status(201).json({ ok: true, inquiry });
  });

  app.patch('/api/inquiries/:id', (req, res) => {
    const store = readStore();
    const idx = store.inquiries.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    const status = req.body?.status;
    if (!['new', 'reviewed', 'quoted', 'closed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    store.inquiries[idx].status = status;
    res.json({ store: writeStore(store) });
  });

  app.delete('/api/inquiries/:id', (req, res) => {
    const store = readStore();
    store.inquiries = store.inquiries.filter((i) => i.id !== req.params.id);
    res.json({ store: writeStore(store) });
  });

  // Safe image upload (base64 PNG/JPEG/WEBP)
  app.post('/api/upload', (req, res) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, and WEBP image uploads are permitted.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
      return;
    }
    const filename = `media-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // WordPress Theme + Custom Plugin + WXR XML + cPanel Guide ZIP export
  app.get('/api/export/wordpress-zip', async (_req, res) => {
    try {
      const store = readStore();
      const buffer = await generateWordPressZip(store);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="medcore-wordpress-package.zip"');
      res.send(buffer);
    } catch (err) {
      console.error('WordPress export failed:', err);
      res.status(500).json({ error: 'Could not generate WordPress package.' });
    }
  });

  // JSON Backup Export / Import
  app.get('/api/export/json', (_req, res) => {
    const store = readStore();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="medcore-cms-backup.json"');
    res.send(JSON.stringify(store, null, 2));
  });

  app.post('/api/import/json', (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || !body.settings || !Array.isArray(body.products)) {
      res.status(400).json({ error: 'Invalid CMS backup JSON structure.' });
      return;
    }
    res.json(writeStore(body as CMSData));
  });

  app.post('/api/cms/reset', (_req, res) => {
    res.json(writeStore(structuredClone(seedCMSData)));
  });

  // Dynamic XML Sitemap & robots.txt
  app.get('/sitemap.xml', (req, res) => {
    const store = readStore();
    const base = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const urls = [
      '/',
      '/about',
      '/products',
      '/services',
      '/brands',
      '/clients',
      '/projects',
      '/news',
      '/contact',
      ...store.categories.map((c) => `/categories/${c.slug}`),
      ...store.products.filter((p) => p.status === 'published').map((p) => `/products/${p.slug}`),
      ...store.services.map((s) => `/services/${s.slug}`),
      ...store.news.map((n) => `/news/${n.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escXml(base + u)}</loc></url>`).join('\n')}
</urlset>`;
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const base = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.setHeader('Content-Type', 'text/plain');
    res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${base}/sitemap.xml\n`);
  });

  // Vite dev middleware vs production static dist
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Medivantage Bangladesh server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
