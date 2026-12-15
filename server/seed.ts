import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getPlatformDb, type UserRole } from './db';
import {
  getFounderPreviewEmail,
  hashPassword,
  INTERNAL_STAFF_ACCOUNTS,
  resolveConfiguredFounderPassword,
  resolveConfiguredStaffEmail,
  resolveConfiguredStaffPassword,
  ROLE_DESTINATIONS,
  verifyPassword,
} from './security';

export interface ProvisionedStaffAccount {
  email: string;
  role: UserRole;
  fullName: string;
  destination: string;
  createdNow: boolean;
  temporaryPassword?: string;
}

const FLAGSHIP_PUBLIC_SELLERS: Array<{
  id: string;
  slug: string;
  displayName: string;
  tier: 'tier1' | 'tier2';
  location: string;
  categories: string;
}> = [
  {
    id: 'seller-optitech-flagship-studio',
    slug: 'optitech-flagship-studio',
    displayName: 'OptiTech Flagship Studio',
    tier: 'tier1',
    location: 'Kampala Road, Kampala',
    categories: 'Electronics, 3D Showrooms',
  },
  {
    id: 'seller-kijani-motors-ltd',
    slug: 'kijani-motors-ltd',
    displayName: 'Kijani Motors Ltd',
    tier: 'tier1',
    location: 'Kololo & Nakawa Bond, Kampala',
    categories: 'Automotive, Luxury SUVs',
  },
  {
    id: 'seller-crown-horizon-estates',
    slug: 'crown-horizon-estates',
    displayName: 'Crown Horizon Estates',
    tier: 'tier1',
    location: 'Acacia Avenue, Kololo, Kampala',
    categories: 'Real Estate, Luxury Villas',
  },
  {
    id: 'seller-savanna-craft-interiors',
    slug: 'savanna-craft-interiors',
    displayName: 'Savanna Craft Interiors',
    tier: 'tier1',
    location: 'Bugolobi Design District, Kampala',
    categories: 'Home & Living, Bespoke Furniture',
  },
  {
    id: 'seller-atelier-lumiere-kampala',
    slug: 'atelier-lumiere-kampala',
    displayName: 'Atelier Lumiere Kampala',
    tier: 'tier1',
    location: 'Nakasero, Kampala',
    categories: 'Fashion & Apparel, Couture',
  },
  {
    id: 'seller-entebbe-premier-bonds',
    slug: 'entebbe-premier-bonds',
    displayName: 'Entebbe Premier Auto Bonds',
    tier: 'tier2',
    location: 'Entebbe Road, Kampala',
    categories: 'Automotive, Executive Sedans',
  },
  {
    id: 'seller-pearl-horizon-hospitality',
    slug: 'pearl-horizon-hospitality',
    displayName: 'Pearl Horizon Resorts & Suites',
    tier: 'tier1',
    location: 'Entebbe & Zanzibar Coast',
    categories: 'Real Estate, Hospitality',
  },
  {
    id: 'seller-kampala-horology-vault',
    slug: 'kampala-horology-vault',
    displayName: 'Kampala Horology Vault',
    tier: 'tier2',
    location: 'Kololo, Kampala',
    categories: 'Fashion & Apparel, Luxury Timepieces',
  },
];


function extractSellersFromSeoManifest(rootDir: string): Array<{
  id: string;
  slug: string;
  displayName: string;
  tier: 'tier1' | 'tier2';
  location: string;
  categories: string;
}> {
  const manifestPath = path.resolve(rootDir, 'dist', 'seo-manifest.json');
  if (!fs.existsSync(manifestPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      routes?: Record<string, { path?: string; title?: string; description?: string; entityType?: string }>;
    };
    const routes = parsed.routes || {};
    const out: Array<{
      id: string;
      slug: string;
      displayName: string;
      tier: 'tier1' | 'tier2';
      location: string;
      categories: string;
    }> = [];
    for (const [routePath, meta] of Object.entries(routes)) {
      if (!routePath.startsWith('/seller/')) continue;
      const slug = routePath.slice('/seller/'.length).trim();
      if (!slug) continue;
      const rawTitle = String(meta?.title || slug);
      const displayName = rawTitle.split('—')[0]?.split('|')[0]?.trim() || slug;
      out.push({
        id: `seller-${slug}`,
        slug,
        displayName,
        tier: 'tier1',
        location: 'Kampala, Uganda',
        categories: 'Verified Flagship Storefront',
      });
    }
    return out;
  } catch {
    return [];
  }
}

export function bootstrapPlatformDatabase(rootDir?: string): ProvisionedStaffAccount[] {
  const baseDir = rootDir || process.cwd();
  const db = getPlatformDb(baseDir);
  const nowIso = new Date().toISOString();
  const provisioned: ProvisionedStaffAccount[] = [];

  for (const staff of INTERNAL_STAFF_ACCOUNTS) {
    const staffEmail = resolveConfiguredStaffEmail(staff);
    const configuredPass = resolveConfiguredStaffPassword(staff.role);

    const existing = db
      .prepare(
        `SELECT id, email, role, password_hash, password_salt, must_change_password, password_claimed, last_login_at
         FROM users
         WHERE LOWER(email) = LOWER(?) OR LOWER(email) = LOWER(?)
         LIMIT 1`
      )
      .get(staffEmail, staff.defaultEmail) as
      | {
          id: string;
          email: string;
          role: UserRole;
          password_hash: string;
          password_salt: string;
          must_change_password: number;
          password_claimed?: number;
          last_login_at: string | null;
        }
      | undefined;

    if (existing) {
      // Keep staff email synced if a custom env email override is set
      if (existing.email.toLowerCase() !== staffEmail.toLowerCase()) {
        db.prepare(`UPDATE users SET email = ?, updated_at = ? WHERE id = ?`).run(
          staffEmail,
          nowIso,
          existing.id
        );
      }

      if (configuredPass) {
        // Configured server env secret is always authoritative — sync hash so adding/updating secrets on behoglobal.com takes effect immediately
        const alreadyMatches = verifyPassword(
          configuredPass,
          existing.password_hash,
          existing.password_salt
        );
        if (!alreadyMatches || existing.must_change_password === 1 || existing.password_claimed === 0) {
          const { hash, salt } = hashPassword(configuredPass);
          db.prepare(
            `UPDATE users
             SET password_hash = ?, password_salt = ?, password_claimed = 1, must_change_password = 0,
                 signup_method = 'system_seed', priority_status = 'staff', updated_at = ?
             WHERE id = ?`
          ).run(hash, salt, nowIso, existing.id);
        }
      } else if (existing.must_change_password === 1 && !existing.last_login_at) {
        // Heal any previously random-seeded unreachable staff account so the owner can claim it cleanly
        db.prepare(
          `UPDATE users
           SET password_hash = '', password_salt = '', password_claimed = 0, must_change_password = 0, updated_at = ?
           WHERE id = ?`
        ).run(nowIso, existing.id);
      }

      provisioned.push({
        email: staffEmail,
        role: existing.role,
        fullName: staff.fullName,
        destination: ROLE_DESTINATIONS[existing.role],
        createdNow: false,
      });
      continue;
    }

    if (configuredPass) {
      const { hash, salt } = hashPassword(configuredPass);
      db.prepare(
        `INSERT INTO users (id, email, full_name, role, status, password_hash, password_salt, must_change_password, password_claimed, city, country, signup_method, priority_status, login_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'active', ?, ?, 0, 1, ?, ?, 'system_seed', 'staff', 1, ?, ?)`
      ).run(
        crypto.randomUUID(),
        staffEmail,
        staff.fullName,
        staff.role,
        hash,
        salt,
        staff.city,
        staff.country,
        nowIso,
        nowIso
      );
    } else {
      // Never seed unreachable random passwords — mark unclaimed so first-run activation form lets the owner set it once
      db.prepare(
        `INSERT INTO users (id, email, full_name, role, status, password_hash, password_salt, must_change_password, password_claimed, city, country, signup_method, priority_status, login_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'active', '', '', 0, 0, ?, ?, 'system_seed', 'staff', 1, ?, ?)`
      ).run(
        crypto.randomUUID(),
        staffEmail,
        staff.fullName,
        staff.role,
        staff.city,
        staff.country,
        nowIso,
        nowIso
      );
    }

    provisioned.push({
      email: staffEmail,
      role: staff.role,
      fullName: staff.fullName,
      destination: ROLE_DESTINATIONS[staff.role],
      createdNow: true,
    });
  }

  // Provision founder marketplace access account non-destructively (hashed with scrypt)
  const founderEmail = getFounderPreviewEmail();
  const explicitFounderPassword = resolveConfiguredFounderPassword();
  const existingFounder = db
    .prepare(`SELECT id, password_hash, password_salt FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`)
    .get(founderEmail) as { id?: string; password_hash?: string; password_salt?: string } | undefined;
  if (!existingFounder?.id) {
    const founderPassword = explicitFounderPassword || '123';
    const { hash, salt } = hashPassword(founderPassword);
    db.prepare(
      `INSERT INTO users (id, email, full_name, role, status, password_hash, password_salt, must_change_password, password_claimed, city, country, signup_method, priority_status, login_count, created_at, updated_at)
       VALUES (?, ?, ?, 'CUSTOMER', 'active', ?, ?, 0, 1, 'Kampala', 'Uganda', 'system_seed', 'founder_preview', 1, ?, ?)`
    ).run(crypto.randomUUID(), founderEmail, 'BEHO Founder', hash, salt, nowIso, nowIso);
  } else if (
    explicitFounderPassword &&
    !verifyPassword(
      explicitFounderPassword,
      existingFounder.password_hash || '',
      existingFounder.password_salt || ''
    )
  ) {
    const { hash, salt } = hashPassword(explicitFounderPassword);
    db.prepare(
      `UPDATE users SET password_hash = ?, password_salt = ?, password_claimed = 1, updated_at = ? WHERE id = ?`
    ).run(hash, salt, nowIso, existingFounder.id);
  }

  // Sync canonical Tier 1 sellers from dist/seo-manifest.json plus flagship baseline (non-destructive)
  const manifestSellers = extractSellersFromSeoManifest(baseDir);
  const mergedBySlug = new Map<string, (typeof FLAGSHIP_PUBLIC_SELLERS)[number]>();
  for (const s of FLAGSHIP_PUBLIC_SELLERS) mergedBySlug.set(s.slug, s);
  for (const s of manifestSellers) {
    if (!mergedBySlug.has(s.slug)) mergedBySlug.set(s.slug, s);
  }

  const upsertSeller = db.prepare(
    `INSERT OR IGNORE INTO seller_verifications
      (seller_id, seller_slug, display_name, tier, location, categories, verification_status, notes, updated_by, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const seller of mergedBySlug.values()) {
    upsertSeller.run(
      seller.id,
      seller.slug,
      seller.displayName,
      seller.tier,
      seller.location,
      seller.categories,
      seller.tier === 'tier1' ? 'verified' : 'pending',
      seller.tier === 'tier1'
        ? 'Verified flagship partner on BEHO Global catalog.'
        : 'Tier 2 partner queued for full storefront verification.',
      'system',
      nowIso
    );
  }

  // Seed baseline listing moderation records if empty
  const listingCount = (db.prepare(`SELECT COUNT(*) AS c FROM listing_moderations`).get() as { c: number }).c;
  if (listingCount === 0) {
    const insertListing = db.prepare(
      `INSERT INTO listing_moderations
        (id, listing_type, listing_ref, title, seller_name, category, price_label, moderation_status, flag_reason, updated_by, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const seedListings = [
      ['product', 'elec-1', 'Samsung Galaxy S24 Ultra 5G (512GB)', 'OptiTech Flagship Studio', 'Electronics', 'UGX 3,900,000', 'approved', null],
      ['product', 'elec-2', 'Apple MacBook Pro 16" M3 Max', 'OptiTech Flagship Studio', 'Electronics', 'UGX 12,400,000', 'approved', null],
      ['vehicle', 'veh-mer-g63', '2024 Mercedes-AMG G63 Obsidian Edition', 'Kijani Motors Ltd', 'Automotive', 'UGX 980,000,000', 'approved', null],
      ['vehicle', 'veh-lc300', '2024 Toyota Land Cruiser 300 ZX', 'Kijani Motors Ltd', 'Automotive', 'UGX 465,000,000', 'pending_review', 'Awaiting customs logbook scan verification'],
      ['product', 're-1', 'Kololo Summit 6-Bedroom Architectural Villa', 'Crown Horizon Estates', 'Real Estate', 'UGX 4,850,000,000', 'approved', null],
      ['showroom', 's24-ultra', 'Samsung Galaxy S24 Ultra 3D Studio', 'OptiTech Flagship Studio', '3D Showroom', 'Interactive 3D', 'approved', null],
      ['product', 'fash-1', 'Kampala Savile Row Bespoke Wool Tuxedo', 'Atelier Lumiere Kampala', 'Fashion & Apparel', 'UGX 1,850,000', 'flagged', 'Confirm high-resolution gallery aspect ratio'],
    ] as const;

    for (const row of seedListings) {
      insertListing.run(
        crypto.randomUUID(),
        row[0],
        row[1],
        row[2],
        row[3],
        row[4],
        row[5],
        row[6],
        row[7],
        'system',
        nowIso
      );
    }
  }

  // Seed baseline orders if empty
  const orderCount = (db.prepare(`SELECT COUNT(*) AS c FROM orders`).get() as { c: number }).c;
  if (orderCount === 0) {
    const insertOrder = db.prepare(
      `INSERT INTO orders
        (id, order_number, customer_email, customer_name, seller_name, item_title, amount_ugx, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const seedOrders = [
      ['BEHO-2026-9041', 'procurement@acaciaholdings.ug', 'Acacia Holdings Procurement', 'OptiTech Flagship Studio', 'Samsung Galaxy S24 Ultra 5G', 3900000, 'in_transit'],
      ['BEHO-2026-9038', 'fleet@lakeviewgroup.co.ug', 'Lakeview Group Fleet', 'Kijani Motors Ltd', '2024 Toyota Land Cruiser 300 ZX Deposit', 45000000, 'escrow_funded'],
      ['BEHO-2026-9029', 'interiors@kololoresidences.ug', 'Kololo Residences Studio', 'Savanna Craft Interiors', 'Luxury L-Shaped Italian Linen Sofa', 3500000, 'delivered'],
      ['BEHO-2026-9014', 'buyer@eastafricaventures.com', 'East Africa Ventures', 'Crown Horizon Estates', 'Kololo Penthouse Reservation Escrow', 18000000, 'pending'],
    ] as const;
    for (const ord of seedOrders) {
      insertOrder.run(
        crypto.randomUUID(),
        ord[0],
        ord[1],
        ord[2],
        ord[3],
        ord[4],
        ord[5],
        ord[6],
        nowIso,
        nowIso
      );
    }
  }

  // Seed baseline QA issues if empty
  const qaCount = (db.prepare(`SELECT COUNT(*) AS c FROM qa_issues`).get() as { c: number }).c;
  if (qaCount === 0) {
    const insertQa = db.prepare(
      `INSERT INTO qa_issues
        (id, title, category, severity, status, entity_ref, summary, assigned_to, resolution_notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const seedIssues = [
      ['Verify customs clearance certificate on Land Cruiser 300 ZX', 'listing_quality', 'high', 'open', '/vehicle/veh-lc300', 'Dealer uploaded exterior gallery; logbook and URA clearance attachment pending QA sign-off.', 'qa@behoglobal.com', null],
      ['Tier 2 merchant onboarding batch audit (12 partners)', 'seller_verification', 'medium', 'in_review', '/seller/directory', 'Validate business registration records before promoting eligible Tier 2 sellers to Tier 1.', 'qa@behoglobal.com', null],
      ['Verify gallery aspect ratio on Savile Row Tuxedo listing', 'media_audit', 'low', 'open', '/product/fash-1', 'Secondary thumbnail crop slightly trims collar detail on mobile viewport.', 'qa@behoglobal.com', null],
      ['Confirm canonical URL parity across 29 Tier 1 sellers', 'link_integrity', 'medium', 'resolved', '/sitemap.xml', 'All 29 Tier 1 seller URLs verified HTTP 200 with matching canonical links and JSON-LD.', 'qa@behoglobal.com', 'Verified across sitemap.xml and server route injector.'],
    ] as const;
    for (const iss of seedIssues) {
      insertQa.run(
        crypto.randomUUID(),
        iss[0],
        iss[1],
        iss[2],
        iss[3],
        iss[4],
        iss[5],
        iss[6],
        iss[7],
        nowIso,
        nowIso
      );
    }
  }

  // Seed default platform settings
  const defaultSettings: Array<[string, string]> = [
    ['maintenance_mode', 'false'],
    ['customer_registration_enabled', 'true'],
    ['strict_seller_verification', 'true'],
    ['escrow_protection_enabled', 'true'],
    ['seo_indexing_enabled', 'true'],
  ];
  const upsertSetting = db.prepare(
    `INSERT OR IGNORE INTO platform_settings (key, value, updated_by, updated_at) VALUES (?, ?, 'system', ?)`
  );
  for (const [k, v] of defaultSettings) {
    upsertSetting.run(k, v, nowIso);
  }

  return provisioned;
}
