#!/usr/bin/env node
'use strict';

// ─────────────────────────────────────────────────────────────
// Blazed Outfitters — WooCommerce → Supabase Migration
// Einmalig ausfuehren: /usr/local/bin/node scripts/migrate-wc-to-supabase.cjs
// ─────────────────────────────────────────────────────────────

let pg;
try { pg = require('/tmp/pg-run/node_modules/pg'); } catch (_) { pg = require('pg'); }
const https = require('https');
const http  = require('http');

const VENTURE = 'blazed_outfitters';

// ── DB-Verbindung ──────────────────────────────────────────
const db = new pg.Client({
  host:     'aws-1-eu-west-1.pooler.supabase.com',
  port:     6543,
  database: 'postgres',
  user:     'postgres.bshuqljbanmphmjyicdc',
  password: 'Jlraxx3006?!',
  ssl:      { rejectUnauthorized: false },
});

// ── HTTP Helper ────────────────────────────────────────────
function fetchJson(url, auth) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const lib = u.protocol === 'https:' ? https : http;
    const req = lib.request({
      hostname: u.hostname,
      port:     u.port || (u.protocol === 'https:' ? 443 : 80),
      path:     u.pathname + u.search,
      method:   'GET',
      headers:  {
        Authorization: 'Basic ' + Buffer.from(auth).toString('base64'),
        Accept: 'application/json',
      },
    }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        if (res.statusCode >= 400) {
          return reject(new Error(`HTTP ${res.statusCode}: ${body.slice(0, 300)}`));
        }
        try { resolve({ data: JSON.parse(body), headers: res.headers }); }
        catch (e) { reject(new Error('JSON-Parse-Fehler: ' + body.slice(0, 200))); }
      });
    });
    req.on('error', reject);
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('Timeout')); });
    req.end();
  });
}

// ── WooCommerce: Alle Produkte paginiert ───────────────────
async function fetchAllProducts(shopUrl, auth) {
  const all = [];
  let page = 1;
  while (true) {
    const url = `${shopUrl}/wp-json/wc/v3/products?status=publish&per_page=100&page=${page}`;
    console.log(`  Seite ${page} abrufen...`);
    const { data, headers } = await fetchJson(url, auth);
    if (!Array.isArray(data) || data.length === 0) break;
    all.push(...data);
    const totalPages = parseInt(headers['x-wp-totalpages'] || '1', 10);
    if (page >= totalPages) break;
    page++;
  }
  return all;
}

// ── WooCommerce: Variationen eines Produkts ────────────────
async function fetchVariations(shopUrl, auth, wcProductId) {
  const all = [];
  let page = 1;
  while (true) {
    const url = `${shopUrl}/wp-json/wc/v3/products/${wcProductId}/variations?per_page=100&page=${page}`;
    const { data, headers } = await fetchJson(url, auth);
    if (!Array.isArray(data) || data.length === 0) break;
    all.push(...data);
    const totalPages = parseInt(headers['x-wp-totalpages'] || '1', 10);
    if (page >= totalPages) break;
    page++;
  }
  return all;
}

// ── Hilfsfunktionen ────────────────────────────────────────
function num(v) {
  if (v == null || v === '') return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

function ts(v) {
  if (!v || v === '') return null;
  try { return new Date(v).toISOString(); } catch (_) { return null; }
}

function wcMeta(metaData, key) {
  if (!Array.isArray(metaData)) return null;
  const m = metaData.find((e) => e.key === key);
  return m && m.value ? m.value : null;
}

// ────────────────────────────────────────────────────────────
// MAIN
// ────────────────────────────────────────────────────────────
async function main() {
  console.log('');
  console.log('='.repeat(60));
  console.log(' Blazed Outfitters  WooCommerce -> Supabase Migration');
  console.log('='.repeat(60));
  console.log('');

  await db.connect();
  console.log('[OK] Datenbankverbindung hergestellt');

  // ── 0. WooCommerce-Zugangsdaten ──────────────────────────
  // Prioritaet: Umgebungsvariablen > system_config
  let shopUrlRaw  = process.env.WOOCOMMERCE_URL;
  let wcKey       = process.env.WOOCOMMERCE_KEY;
  let wcSecret    = process.env.WOOCOMMERCE_SECRET;

  if (!shopUrlRaw || !wcKey || !wcSecret) {
    console.log('  Umgebungsvariablen nicht gefunden, pruefe system_config...');
    const cfgRes = await db.query(
      `SELECT key, value FROM system_config
       WHERE key IN ('shop_url','wc_consumer_key','wc_consumer_secret')`
    );
    for (const r of cfgRes.rows) {
      if (r.key === 'shop_url')           shopUrlRaw = r.value;
      if (r.key === 'wc_consumer_key')    wcKey      = r.value;
      if (r.key === 'wc_consumer_secret') wcSecret   = r.value;
    }
  }

  if (!shopUrlRaw || !wcKey || !wcSecret) {
    const missing = [
      !shopUrlRaw ? 'WOOCOMMERCE_URL'    : null,
      !wcKey      ? 'WOOCOMMERCE_KEY'    : null,
      !wcSecret   ? 'WOOCOMMERCE_SECRET' : null,
    ].filter(Boolean);
    throw new Error(
      `WooCommerce-Zugangsdaten fehlen.\n` +
      `Fehlende Umgebungsvariablen: ${missing.join(', ')}\n\n` +
      `Loesung — eine der folgenden Optionen:\n` +
      `1) In .env.local eintragen:\n` +
      `   WOOCOMMERCE_URL=https://dein-shop.de\n` +
      `   WOOCOMMERCE_KEY=ck_...\n` +
      `   WOOCOMMERCE_SECRET=cs_...\n\n` +
      `2) Als Inline-Umgebungsvariablen:\n` +
      `   WOOCOMMERCE_URL=... WOOCOMMERCE_KEY=... WOOCOMMERCE_SECRET=... node scripts/migrate-wc-to-supabase.cjs`
    );
  }
  const shopUrl = shopUrlRaw.replace(/\/+$/, '');
  const auth    = `${wcKey}:${wcSecret}`;
  console.log(`[OK] Shop-URL: ${shopUrl}`);

  // ── 1. Alle WC-Produkte abrufen ─────────────────────────
  console.log('\n--- Rufe WooCommerce-Produkte ab ---');
  const wcProducts = await fetchAllProducts(shopUrl, auth);
  console.log(`[OK] ${wcProducts.length} Produkte gefunden`);

  // ── 2. Variationen fuer variable Produkte ────────────────
  const variationsMap = {}; // wcProductId -> variations[]
  const variableProducts = wcProducts.filter((p) => p.type === 'variable');
  if (variableProducts.length > 0) {
    console.log(`\n--- Rufe Variationen fuer ${variableProducts.length} variable Produkte ab ---`);
    for (const p of variableProducts) {
      process.stdout.write(`  "${p.name}" (WC ${p.id})... `);
      variationsMap[p.id] = await fetchVariations(shopUrl, auth, p.id);
      console.log(`${variationsMap[p.id].length} Variationen`);
    }
  }

  // ── 3. Produkttypen pruefen / anlegen ────────────────────
  console.log('\n--- Produkttypen ---');
  const typesRes = await db.query(
    `SELECT id, name, has_variants FROM product_types WHERE venture = $1`,
    [VENTURE]
  );

  let simpleTypeId   = null;
  let variableTypeId = null;

  for (const row of typesRes.rows) {
    if (row.has_variants) variableTypeId = row.id;
    else simpleTypeId = row.id;
  }

  if (!variableTypeId) {
    const r = await db.query(
      `INSERT INTO product_types (name, venture, has_variants, has_inventory, has_weight)
       VALUES ('T-Shirt', $1, true, true, true) RETURNING id`,
      [VENTURE]
    );
    variableTypeId = r.rows[0].id;
    console.log('  + Produkttyp "T-Shirt" (variabel) angelegt');
  }
  if (!simpleTypeId) {
    const r = await db.query(
      `INSERT INTO product_types (name, venture, has_variants, has_inventory, has_weight)
       VALUES ('Zubehoer', $1, false, true, true) RETURNING id`,
      [VENTURE]
    );
    simpleTypeId = r.rows[0].id;
    console.log('  + Produkttyp "Zubehoer" (einfach) angelegt');
  }
  console.log('[OK] Produkttypen bereit');

  // ── 4. Kategorien upserten ───────────────────────────────
  console.log('\n--- Kategorien ---');
  const catMap = new Map(); // wc slug -> supabase uuid
  const seenCats = new Map();
  for (const p of wcProducts) {
    for (const c of (p.categories || [])) {
      if (!seenCats.has(c.slug)) seenCats.set(c.slug, c);
    }
  }
  for (const [slug, cat] of seenCats) {
    const r = await db.query(
      `INSERT INTO product_categories (name, slug, venture, parent_id)
       VALUES ($1, $2, $3, NULL)
       ON CONFLICT (slug, venture) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [cat.name, slug, VENTURE]
    );
    catMap.set(slug, r.rows[0].id);
  }
  console.log(`[OK] ${catMap.size} Kategorien upserted`);

  // ── 5. Tags upserten ────────────────────────────────────
  console.log('\n--- Tags ---');
  const tagMap = new Map(); // wc slug -> supabase uuid
  const seenTags = new Map();
  for (const p of wcProducts) {
    for (const t of (p.tags || [])) {
      if (!seenTags.has(t.slug)) seenTags.set(t.slug, t);
    }
  }
  for (const [slug, tag] of seenTags) {
    const r = await db.query(
      `INSERT INTO product_tags (name, slug, venture)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug, venture) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [tag.name, slug, VENTURE]
    );
    tagMap.set(slug, r.rows[0].id);
  }
  console.log(`[OK] ${tagMap.size} Tags upserted`);

  // ── 6. Produkte importieren ──────────────────────────────
  console.log('\n--- Produkte importieren ---');
  const stats = { inserted: 0, updated: 0, variants: 0, catLinks: 0, tagLinks: 0 };

  for (const p of wcProducts) {
    const isVariable = p.type === 'variable';
    const typeId     = isVariable ? variableTypeId : simpleTypeId;

    // Bilder als JSONB
    const images = (p.images || []).map((img, i) => ({
      url:          img.src,
      alt:          img.alt || p.name,
      sort_order:   i,
      storage_path: '',
    }));

    // Preise
    const regularPrice  = num(p.regular_price);
    const salePrice     = num(p.sale_price);
    const compareAtPrice = salePrice ? regularPrice : null;

    // Duplikat-Check
    const existing = await db.query(
      `SELECT id FROM products WHERE wc_product_id = $1 AND venture = $2`,
      [p.id, VENTURE]
    );

    let productId;
    const now = new Date().toISOString();

    if (existing.rows.length > 0) {
      // ── UPDATE ──
      productId = existing.rows[0].id;
      await db.query(
        `UPDATE products SET
           name = $1, slug = $2, sku = $3,
           description = $4, short_description = $5,
           price = $6, compare_at_price = $7, sale_price = $8,
           sale_from = $9, sale_until = $10,
           status = $11, is_featured = $12,
           track_inventory = $13, stock_quantity = $14, weight = $15,
           product_type_id = $16, brand_id = $17,
           meta_title = $18, meta_description = $19,
           images = $20,
           sync_status = 'synced', last_synced_at = $21
         WHERE id = $22`,
        [
          p.name, p.slug, p.sku || null,
          p.description || null, p.short_description || null,
          regularPrice, compareAtPrice, salePrice,
          ts(p.date_on_sale_from_gmt), ts(p.date_on_sale_to_gmt),
          p.status === 'publish' ? 'active' : 'draft',
          p.featured || false,
          p.manage_stock || false, p.stock_quantity ?? null, num(p.weight),
          typeId, null,
          wcMeta(p.meta_data, '_yoast_wpseo_title'),
          wcMeta(p.meta_data, '_yoast_wpseo_metadesc'),
          JSON.stringify(images),
          now,
          productId,
        ]
      );
      stats.updated++;
      console.log(`  ~ Aktualisiert: "${p.name}"`);
    } else {
      // ── INSERT ──
      const r = await db.query(
        `INSERT INTO products (
           name, slug, sku,
           description, short_description,
           price, compare_at_price, cost_price, sale_price,
           sale_from, sale_until,
           status, is_featured,
           track_inventory, stock_quantity, weight,
           venture, product_type_id, brand_id,
           meta_title, meta_description,
           images, wc_product_id,
           sync_status, last_synced_at, notes, created_at
         ) VALUES (
           $1,$2,$3,$4,$5,$6,$7,NULL,$8,$9,$10,
           $11,$12,$13,$14,$15,
           $16,$17,NULL,
           $18,$19,$20,$21,
           'synced',$22,NULL,$23
         ) RETURNING id`,
        [
          p.name, p.slug, p.sku || null,
          p.description || null, p.short_description || null,
          regularPrice, compareAtPrice, salePrice,
          ts(p.date_on_sale_from_gmt), ts(p.date_on_sale_to_gmt),
          p.status === 'publish' ? 'active' : 'draft',
          p.featured || false,
          p.manage_stock || false, p.stock_quantity ?? null, num(p.weight),
          VENTURE, typeId,
          wcMeta(p.meta_data, '_yoast_wpseo_title'),
          wcMeta(p.meta_data, '_yoast_wpseo_metadesc'),
          JSON.stringify(images), p.id,
          now,
          ts(p.date_created_gmt) || now,
        ]
      );
      productId = r.rows[0].id;
      stats.inserted++;
      console.log(`  + Importiert:   "${p.name}"`);
    }

    // ── Kategorie-Zuordnungen ──
    // Alte Zuordnungen entfernen und neu setzen (idempotent)
    await db.query(
      `DELETE FROM product_category_map WHERE product_id = $1`, [productId]
    );
    for (const cat of (p.categories || [])) {
      const catId = catMap.get(cat.slug);
      if (catId) {
        await db.query(
          `INSERT INTO product_category_map (product_id, category_id)
           VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [productId, catId]
        );
        stats.catLinks++;
      }
    }

    // ── Tag-Zuordnungen ──
    await db.query(
      `DELETE FROM product_tag_map WHERE product_id = $1`, [productId]
    );
    for (const tag of (p.tags || [])) {
      const tagId = tagMap.get(tag.slug);
      if (tagId) {
        await db.query(
          `INSERT INTO product_tag_map (product_id, tag_id)
           VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [productId, tagId]
        );
        stats.tagLinks++;
      }
    }

    // ── 7. Varianten-Optionen + Varianten ──
    if (isVariable && variationsMap[p.id]) {
      // Alte Varianten + Optionen entfernen (frischer Import)
      await db.query(`DELETE FROM product_variants WHERE product_id = $1`, [productId]);
      await db.query(`DELETE FROM product_variant_options WHERE product_id = $1`, [productId]);

      // Varianten-Optionen aus Attributen (variation=true)
      const varAttrs = (p.attributes || []).filter((a) => a.variation);
      for (let i = 0; i < varAttrs.length; i++) {
        const attr = varAttrs[i];
        await db.query(
          `INSERT INTO product_variant_options (product_id, name, values, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [productId, attr.name, JSON.stringify(attr.options || []), i]
        );
      }

      // Einzelne Varianten
      for (const v of variationsMap[p.id]) {
        const optionValues = {};
        for (const a of (v.attributes || [])) {
          optionValues[a.name] = a.option;
        }
        await db.query(
          `INSERT INTO product_variants (product_id, sku, price, stock_quantity, is_active, option_values)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            productId,
            v.sku || null,
            num(v.regular_price) || num(v.price),
            v.stock_quantity ?? null,
            v.status === 'publish',
            JSON.stringify(optionValues),
          ]
        );
        stats.variants++;
      }
    }
  }

  // ── 8. Zusammenfassung ───────────────────────────────────
  console.log('');
  console.log('='.repeat(60));
  console.log(' Migration abgeschlossen!');
  console.log('='.repeat(60));
  console.log(`  Neue Produkte:          ${stats.inserted}`);
  console.log(`  Aktualisierte Produkte: ${stats.updated}`);
  console.log(`  Varianten:              ${stats.variants}`);
  console.log(`  Kategorien:             ${catMap.size}`);
  console.log(`  Tags:                   ${tagMap.size}`);
  console.log(`  Kategorie-Zuordnungen:  ${stats.catLinks}`);
  console.log(`  Tag-Zuordnungen:        ${stats.tagLinks}`);
  console.log('='.repeat(60));
  console.log('');

  await db.end();
}

main().catch(async (err) => {
  console.error('\n[FEHLER] ' + err.message);
  if (err.detail) console.error('  Detail: ' + err.detail);
  if (err.hint)   console.error('  Hinweis: ' + err.hint);
  try { await db.end(); } catch (_) {}
  process.exit(1);
});
