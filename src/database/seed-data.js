const sql = require('mssql');
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT || '1433', 10),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function seedRealWorldData() {
  let pool;
  try {
    pool = await sql.connect(config);
    console.log('✅ Connected to SQL Server for seeding...\n');

    // ──────────────────────────────────────────────────
    // 1. USERS
    // ──────────────────────────────────────────────────
    console.log('👤 Seeding users...');
    const passwordHash = await bcrypt.hash('Password@123', 10);
    const users = [
      { name: 'Rajesh Kumar',     email: 'rajesh.kumar@warehouse.in',     role: 'manager' },
      { name: 'Priya Sharma',     email: 'priya.sharma@warehouse.in',     role: 'manager' },
      { name: 'Amit Patel',       email: 'amit.patel@warehouse.in',       role: 'staff'   },
      { name: 'Sneha Reddy',      email: 'sneha.reddy@warehouse.in',      role: 'staff'   },
      { name: 'Vikram Singh',     email: 'vikram.singh@warehouse.in',     role: 'staff'   },
    ];

    for (const u of users) {
      await pool.request()
        .input('name', sql.NVarChar, u.name)
        .input('email', sql.NVarChar, u.email)
        .input('hash', sql.NVarChar, passwordHash)
        .input('role', sql.NVarChar, u.role)
        .query(`
          IF NOT EXISTS (SELECT 1 FROM users WHERE email = @email)
          INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @hash, @role)
        `);
    }
    console.log(`   ✓ ${users.length} users seeded`);

    // ──────────────────────────────────────────────────
    // 2. WAREHOUSES
    // ──────────────────────────────────────────────────
    console.log('🏭 Seeding warehouses...');
    const warehouses = [
      { name: 'Main Distribution Center',     code: 'W-MAIN',  address: '123 Logistics Way, Chicago, IL 60601' },
      { name: 'East Coast Fulfillment',        code: 'W-EAST',  address: '456 Port Rd, Newark, NJ 07102' },
      { name: 'West Coast Hub',                code: 'W-WEST',  address: '789 Runway Dr, Los Angeles, CA 90001' },
      { name: 'Southern Regional Warehouse',   code: 'W-SOUTH', address: '321 Commerce Blvd, Houston, TX 77001' },
      { name: 'Midwest Cold Storage',          code: 'W-COLD',  address: '555 Frozen Ave, Minneapolis, MN 55401' },
    ];

    for (const w of warehouses) {
      await pool.request()
        .input('name', sql.NVarChar, w.name)
        .input('code', sql.NVarChar, w.code)
        .input('address', sql.NVarChar, w.address)
        .query(`
          IF NOT EXISTS (SELECT 1 FROM warehouses WHERE code = @code)
          INSERT INTO warehouses (name, code, address) VALUES (@name, @code, @address)
        `);
    }
    console.log(`   ✓ ${warehouses.length} warehouses seeded`);

    // Build warehouse ID map
    const whResults = await pool.request().query('SELECT id, code FROM warehouses');
    const whMap = whResults.recordset.reduce((acc, w) => ({ ...acc, [w.code]: w.id }), {});

    // ──────────────────────────────────────────────────
    // 3. LOCATIONS
    // ──────────────────────────────────────────────────
    console.log('📍 Seeding locations...');
    const locations = [
      // Main warehouse
      { whCode: 'W-MAIN', name: 'Receiving Dock 1',      code: 'MAIN-REC-01' },
      { whCode: 'W-MAIN', name: 'Receiving Dock 2',      code: 'MAIN-REC-02' },
      { whCode: 'W-MAIN', name: 'Bulk Storage A1',       code: 'MAIN-BULK-A1' },
      { whCode: 'W-MAIN', name: 'Bulk Storage A2',       code: 'MAIN-BULK-A2' },
      { whCode: 'W-MAIN', name: 'Picking Zone B1',       code: 'MAIN-PICK-B1' },
      { whCode: 'W-MAIN', name: 'Picking Zone B2',       code: 'MAIN-PICK-B2' },
      { whCode: 'W-MAIN', name: 'Shipping Dock 1',       code: 'MAIN-SHIP-01' },
      // East warehouse
      { whCode: 'W-EAST', name: 'Inbound Dock',          code: 'EAST-IN-01' },
      { whCode: 'W-EAST', name: 'Inbound Dock 2',        code: 'EAST-IN-02' },
      { whCode: 'W-EAST', name: 'Pallet Rack R12',       code: 'EAST-RACK-R12' },
      { whCode: 'W-EAST', name: 'Pallet Rack R13',       code: 'EAST-RACK-R13' },
      { whCode: 'W-EAST', name: 'Outbound Staging',      code: 'EAST-OUT-01' },
      // West warehouse
      { whCode: 'W-WEST', name: 'General Storage',       code: 'WEST-GEN-01' },
      { whCode: 'W-WEST', name: 'High-Value Cage',       code: 'WEST-HV-01' },
      { whCode: 'W-WEST', name: 'Returns Processing',    code: 'WEST-RET-01' },
      // South warehouse
      { whCode: 'W-SOUTH', name: 'Bay A - Electronics',  code: 'SOUTH-BAY-A' },
      { whCode: 'W-SOUTH', name: 'Bay B - Furniture',    code: 'SOUTH-BAY-B' },
      { whCode: 'W-SOUTH', name: 'Bay C - Office Supplies', code: 'SOUTH-BAY-C' },
      // Cold storage
      { whCode: 'W-COLD', name: 'Cold Zone 1 (-18°C)',   code: 'COLD-Z1' },
      { whCode: 'W-COLD', name: 'Cool Zone 2 (4°C)',     code: 'COLD-Z2' },
    ];

    for (const l of locations) {
      await pool.request()
        .input('whId', sql.UniqueIdentifier, whMap[l.whCode])
        .input('name', sql.NVarChar, l.name)
        .input('code', sql.NVarChar, l.code)
        .query(`
          IF NOT EXISTS (SELECT 1 FROM locations WHERE code = @code)
          INSERT INTO locations (warehouse_id, name, code) VALUES (@whId, @name, @code)
        `);
    }
    console.log(`   ✓ ${locations.length} locations seeded`);

    // Build location ID map
    const locResults = await pool.request().query('SELECT id, code FROM locations');
    const locMap = locResults.recordset.reduce((acc, l) => ({ ...acc, [l.code]: l.id }), {});

    // ──────────────────────────────────────────────────
    // 4. PRODUCTS (Real-world items from popular retailers)
    // ──────────────────────────────────────────────────
    console.log('📦 Seeding products...');
    const products = [
      // Electronics
      { name: 'Apple MacBook Air M3 15"',           sku: 'ELEC-APL-MBA15',  category: 'Electronics',       uom: 'units', reorder: 8 },
      { name: 'Samsung Galaxy S24 Ultra 256GB',     sku: 'ELEC-SAM-S24U',   category: 'Electronics',       uom: 'units', reorder: 15 },
      { name: 'Sony WH-1000XM5 Headphones',         sku: 'ELEC-SNY-WH5',    category: 'Electronics',       uom: 'units', reorder: 20 },
      { name: 'Dell UltraSharp U2723QE 27" 4K',     sku: 'ELEC-DEL-U27',    category: 'Electronics',       uom: 'units', reorder: 10 },
      { name: 'Logitech MX Master 3S Mouse',        sku: 'ELEC-LOG-MX3S',   category: 'Electronics',       uom: 'units', reorder: 30 },
      { name: 'Anker 737 Power Bank 24000mAh',      sku: 'ELEC-ANK-737',    category: 'Electronics',       uom: 'units', reorder: 25 },
      // Furniture
      { name: 'Herman Miller Aeron Chair',           sku: 'FURN-HM-AERON',   category: 'Furniture',         uom: 'units', reorder: 5 },
      { name: 'IKEA BEKANT Standing Desk 160x80',   sku: 'FURN-IKE-BEKANT', category: 'Furniture',         uom: 'units', reorder: 8 },
      { name: 'Ergonomic Office Chair',              sku: 'FUR-CHA-001',     category: 'Furniture',         uom: 'units', reorder: 10 },
      { name: 'Heavy Duty Steel Table',              sku: 'FUR-TAB-020',     category: 'Furniture',         uom: 'units', reorder: 5 },
      { name: 'Steel Filing Cabinet 4-Drawer',      sku: 'FURN-SFC-4D',     category: 'Furniture',         uom: 'units', reorder: 12 },
      // Office Supplies
      { name: 'HP LaserJet Pro MFP M428fdw',        sku: 'OFF-HP-M428',     category: 'Office Equipment',  uom: 'units', reorder: 3 },
      { name: 'Canon PIXMA TR8620a Printer',        sku: 'OFF-CAN-TR86',    category: 'Office Equipment',  uom: 'units', reorder: 5 },
      { name: 'Epson EcoTank ET-2850 Printer',      sku: 'OFF-EPS-ET28',    category: 'Office Equipment',  uom: 'units', reorder: 5 },
      { name: 'A4 Copy Paper (5000 Sheets)',         sku: 'SUP-PAP-A4-5K',  category: 'Office Supplies',   uom: 'box',   reorder: 50 },
      { name: 'Pilot G2 Gel Pens (12-Pack)',         sku: 'SUP-PEN-G2-12',  category: 'Office Supplies',   uom: 'pack',  reorder: 40 },
      { name: 'Post-it Super Sticky Notes 3x3',     sku: 'SUP-3M-SSN-3',   category: 'Office Supplies',   uom: 'pack',  reorder: 60 },
      // Home & Kitchen
      { name: 'Wireless Mechanical Keyboard',        sku: 'TEC-KEY-042',     category: 'Electronics',       uom: 'PCS',   reorder: 15 },
      { name: '4K Ultra-Wide Monitor',               sku: 'TEC-MON-500',     category: 'Electronics',       uom: 'units', reorder: 5 },
      { name: 'LED Desk Lamp',                       sku: 'HOM-LMP-015',     category: 'Home Office',       uom: 'units', reorder: 20 },
      { name: 'USB-C Universal Dock',                sku: 'TEC-ACC-099',     category: 'Electronics',       uom: 'PCS',   reorder: 25 },
      // Packaging
      { name: 'Corrugated Shipping Box 18x14x12',   sku: 'PKG-BOX-181412',  category: 'Packaging',         uom: 'units', reorder: 200 },
      { name: 'Bubble Wrap Roll 300mm x 100m',      sku: 'PKG-BUB-30100',   category: 'Packaging',         uom: 'roll',  reorder: 15 },
      { name: 'Packing Tape 48mm x 100m (6-Pack)',   sku: 'PKG-TAPE-48',     category: 'Packaging',         uom: 'pack',  reorder: 30 },
      { name: 'Air Pillow Void Fill Bags (500)',     sku: 'PKG-AIR-500',     category: 'Packaging',         uom: 'bag',   reorder: 20 },
    ];

    for (const p of products) {
      await pool.request()
        .input('name', sql.NVarChar, p.name)
        .input('sku', sql.NVarChar, p.sku)
        .input('category', sql.NVarChar, p.category)
        .input('uom', sql.NVarChar, p.uom)
        .input('reorder', sql.Int, p.reorder)
        .query(`
          IF NOT EXISTS (SELECT 1 FROM products WHERE sku = @sku)
          INSERT INTO products (name, sku, category, unit_of_measure, reorder_level) 
          VALUES (@name, @sku, @category, @uom, @reorder)
        `);
    }
    console.log(`   ✓ ${products.length} products seeded`);

    // Build product ID map
    const prodResults = await pool.request().query('SELECT id, sku FROM products');
    const prodMap = prodResults.recordset.reduce((acc, p) => ({ ...acc, [p.sku]: p.id }), {});

    // ──────────────────────────────────────────────────
    // 5. STOCK (Inventory levels at various locations)
    // ──────────────────────────────────────────────────
    console.log('📊 Seeding stock levels...');
    const stockEntries = [
      // Main warehouse stock
      { sku: 'ELEC-APL-MBA15',  locCode: 'MAIN-BULK-A1',  qty: 45 },
      { sku: 'ELEC-SAM-S24U',   locCode: 'MAIN-BULK-A1',  qty: 120 },
      { sku: 'ELEC-SNY-WH5',    locCode: 'MAIN-BULK-A2',  qty: 80 },
      { sku: 'ELEC-DEL-U27',    locCode: 'MAIN-BULK-A2',  qty: 35 },
      { sku: 'ELEC-LOG-MX3S',   locCode: 'MAIN-PICK-B1',  qty: 200 },
      { sku: 'ELEC-ANK-737',    locCode: 'MAIN-PICK-B1',  qty: 150 },
      { sku: 'FURN-HM-AERON',   locCode: 'MAIN-BULK-A1',  qty: 18 },
      { sku: 'FURN-IKE-BEKANT', locCode: 'MAIN-BULK-A2',  qty: 25 },
      { sku: 'FUR-CHA-001',     locCode: 'MAIN-PICK-B2',  qty: 40 },
      { sku: 'FUR-TAB-020',     locCode: 'MAIN-PICK-B2',  qty: 15 },
      { sku: 'SUP-PAP-A4-5K',   locCode: 'MAIN-PICK-B1',  qty: 300 },
      { sku: 'SUP-PEN-G2-12',   locCode: 'MAIN-PICK-B1',  qty: 180 },
      { sku: 'PKG-BOX-181412',  locCode: 'MAIN-SHIP-01',  qty: 500 },
      { sku: 'PKG-BUB-30100',   locCode: 'MAIN-SHIP-01',  qty: 40 },
      { sku: 'PKG-TAPE-48',     locCode: 'MAIN-SHIP-01',  qty: 75 },
      // East warehouse stock
      { sku: 'ELEC-APL-MBA15',  locCode: 'EAST-RACK-R12', qty: 30 },
      { sku: 'ELEC-SAM-S24U',   locCode: 'EAST-RACK-R12', qty: 65 },
      { sku: 'ELEC-SNY-WH5',    locCode: 'EAST-RACK-R13', qty: 50 },
      { sku: 'ELEC-LOG-MX3S',   locCode: 'EAST-RACK-R13', qty: 90 },
      { sku: 'OFF-HP-M428',     locCode: 'EAST-RACK-R12', qty: 12 },
      { sku: 'OFF-CAN-TR86',    locCode: 'EAST-RACK-R13', qty: 8 },
      { sku: 'SUP-PAP-A4-5K',   locCode: 'EAST-RACK-R13', qty: 150 },
      // West warehouse stock
      { sku: 'ELEC-APL-MBA15',  locCode: 'WEST-HV-01',    qty: 20 },
      { sku: 'ELEC-DEL-U27',    locCode: 'WEST-GEN-01',   qty: 22 },
      { sku: 'FURN-HM-AERON',   locCode: 'WEST-GEN-01',   qty: 10 },
      { sku: 'FURN-SFC-4D',     locCode: 'WEST-GEN-01',   qty: 35 },
      { sku: 'TEC-KEY-042',     locCode: 'WEST-GEN-01',   qty: 60 },
      { sku: 'TEC-MON-500',     locCode: 'WEST-HV-01',    qty: 15 },
      { sku: 'HOM-LMP-015',     locCode: 'WEST-GEN-01',   qty: 75 },
      { sku: 'TEC-ACC-099',     locCode: 'WEST-GEN-01',   qty: 55 },
      // South warehouse stock
      { sku: 'ELEC-SAM-S24U',   locCode: 'SOUTH-BAY-A',   qty: 85 },
      { sku: 'ELEC-ANK-737',    locCode: 'SOUTH-BAY-A',   qty: 100 },
      { sku: 'FURN-IKE-BEKANT', locCode: 'SOUTH-BAY-B',   qty: 14 },
      { sku: 'FUR-CHA-001',     locCode: 'SOUTH-BAY-B',   qty: 22 },
      { sku: 'SUP-3M-SSN-3',    locCode: 'SOUTH-BAY-C',   qty: 200 },
      { sku: 'OFF-EPS-ET28',    locCode: 'SOUTH-BAY-A',   qty: 6 },
      { sku: 'PKG-AIR-500',     locCode: 'SOUTH-BAY-C',   qty: 45 },
    ];

    // Find the warehouse_id for each location
    const locWhResults = await pool.request().query('SELECT id, code, warehouse_id FROM locations');
    const locWhMap = locWhResults.recordset.reduce((acc, l) => ({ ...acc, [l.code]: { id: l.id, whId: l.warehouse_id } }), {});

    for (const s of stockEntries) {
      const locInfo = locWhMap[s.locCode];
      if (!locInfo || !prodMap[s.sku]) continue;
      await pool.request()
        .input('prodId', sql.UniqueIdentifier, prodMap[s.sku])
        .input('whId', sql.UniqueIdentifier, locInfo.whId)
        .input('locId', sql.UniqueIdentifier, locInfo.id)
        .input('qty', sql.Int, s.qty)
        .query(`
          IF NOT EXISTS (SELECT 1 FROM stock WHERE product_id = @prodId AND location_id = @locId)
          INSERT INTO stock (product_id, warehouse_id, location_id, quantity) VALUES (@prodId, @whId, @locId, @qty)
        `);
    }
    console.log(`   ✓ ${stockEntries.length} stock entries seeded`);

    // ──────────────────────────────────────────────────
    // 6. RECEIPTS (Goods received from real suppliers)
    // ──────────────────────────────────────────────────
    console.log('📥 Seeding receipts...');
    const receipts = [
      { supplier: 'Apple Inc.',                   whCode: 'W-MAIN',  ref: 'REC-2026-001', status: 'done',    items: [{ sku: 'ELEC-APL-MBA15', qty: 50 }] },
      { supplier: 'Samsung Electronics',          whCode: 'W-EAST',  ref: 'REC-2026-002', status: 'done',    items: [{ sku: 'ELEC-SAM-S24U', qty: 100 }] },
      { supplier: 'Sony Corporation',             whCode: 'W-MAIN',  ref: 'REC-2026-003', status: 'done',    items: [{ sku: 'ELEC-SNY-WH5', qty: 75 }] },
      { supplier: 'Dell Technologies',            whCode: 'W-WEST',  ref: 'REC-2026-004', status: 'done',    items: [{ sku: 'ELEC-DEL-U27', qty: 30 }, { sku: 'OFF-HP-M428', qty: 10 }] },
      { supplier: 'Logitech International',       whCode: 'W-MAIN',  ref: 'REC-2026-005', status: 'ready',   items: [{ sku: 'ELEC-LOG-MX3S', qty: 200 }, { sku: 'TEC-KEY-042', qty: 80 }] },
      { supplier: 'Anker Innovations',            whCode: 'W-SOUTH', ref: 'REC-2026-006', status: 'done',    items: [{ sku: 'ELEC-ANK-737', qty: 120 }] },
      { supplier: 'Herman Miller (MillerKnoll)',  whCode: 'W-MAIN',  ref: 'REC-2026-007', status: 'done',    items: [{ sku: 'FURN-HM-AERON', qty: 20 }] },
      { supplier: 'IKEA Supply AG',               whCode: 'W-SOUTH', ref: 'REC-2026-008', status: 'waiting', items: [{ sku: 'FURN-IKE-BEKANT', qty: 15 }, { sku: 'FURN-SFC-4D', qty: 40 }] },
      { supplier: 'HP Inc.',                       whCode: 'W-EAST',  ref: 'REC-2026-009', status: 'done',    items: [{ sku: 'OFF-HP-M428', qty: 8 }, { sku: 'SUP-PAP-A4-5K', qty: 200 }] },
      { supplier: 'Canon Inc.',                    whCode: 'W-WEST',  ref: 'REC-2026-010', status: 'draft',   items: [{ sku: 'OFF-CAN-TR86', qty: 12 }] },
      { supplier: 'Epson America Inc.',            whCode: 'W-SOUTH', ref: 'REC-2026-011', status: 'done',    items: [{ sku: 'OFF-EPS-ET28', qty: 10 }] },
      { supplier: '3M Company',                    whCode: 'W-MAIN',  ref: 'REC-2026-012', status: 'done',    items: [{ sku: 'SUP-3M-SSN-3', qty: 300 }, { sku: 'PKG-TAPE-48', qty: 100 }] },
      { supplier: 'Uline Shipping Supplies',       whCode: 'W-MAIN',  ref: 'REC-2026-013', status: 'ready',   items: [{ sku: 'PKG-BOX-181412', qty: 600 }, { sku: 'PKG-BUB-30100', qty: 50 }, { sku: 'PKG-AIR-500', qty: 60 }] },
      { supplier: 'Pilot Corporation',             whCode: 'W-SOUTH', ref: 'REC-2026-014', status: 'done',    items: [{ sku: 'SUP-PEN-G2-12', qty: 100 }] },
      { supplier: 'Samsung Electronics',           whCode: 'W-SOUTH', ref: 'REC-2026-015', status: 'waiting', items: [{ sku: 'ELEC-SAM-S24U', qty: 75 }] },
    ];

    for (const r of receipts) {
      // Check if receipt already exists
      const existing = await pool.request()
        .input('ref', sql.NVarChar, r.ref)
        .query('SELECT id FROM receipts WHERE reference_number = @ref');
      
      if (existing.recordset.length > 0) continue;

      const result = await pool.request()
        .input('supplier', sql.NVarChar, r.supplier)
        .input('whId', sql.UniqueIdentifier, whMap[r.whCode])
        .input('status', sql.NVarChar, r.status)
        .input('ref', sql.NVarChar, r.ref)
        .query(`
          INSERT INTO receipts (supplier_name, warehouse_id, status, reference_number)
          OUTPUT INSERTED.id
          VALUES (@supplier, @whId, @status, @ref)
        `);
      
      const receiptId = result.recordset[0].id;
      for (const item of r.items) {
        if (!prodMap[item.sku]) continue;
        await pool.request()
          .input('receiptId', sql.UniqueIdentifier, receiptId)
          .input('prodId', sql.UniqueIdentifier, prodMap[item.sku])
          .input('qty', sql.Int, item.qty)
          .query('INSERT INTO receipt_items (receipt_id, product_id, quantity) VALUES (@receiptId, @prodId, @qty)');
      }
    }
    console.log(`   ✓ ${receipts.length} receipts seeded`);

    // ──────────────────────────────────────────────────
    // 7. DELIVERY ORDERS (Outgoing to real companies)
    // ──────────────────────────────────────────────────
    console.log('🚚 Seeding delivery orders...');
    const deliveries = [
      { customer: 'Tata Consultancy Services',     whCode: 'W-MAIN',  ref: 'DEL-2026-001', status: 'done',      items: [{ sku: 'ELEC-APL-MBA15', qty: 10 }, { sku: 'ELEC-LOG-MX3S', qty: 10 }] },
      { customer: 'Infosys Ltd.',                   whCode: 'W-MAIN',  ref: 'DEL-2026-002', status: 'done',      items: [{ sku: 'FURN-HM-AERON', qty: 5 }, { sku: 'FURN-IKE-BEKANT', qty: 5 }] },
      { customer: 'Wipro Technologies',             whCode: 'W-EAST',  ref: 'DEL-2026-003', status: 'ready',     items: [{ sku: 'ELEC-SAM-S24U', qty: 25 }] },
      { customer: 'Reliance Industries',            whCode: 'W-WEST',  ref: 'DEL-2026-004', status: 'done',      items: [{ sku: 'ELEC-DEL-U27', qty: 8 }, { sku: 'TEC-MON-500', qty: 5 }] },
      { customer: 'HCL Technologies',               whCode: 'W-MAIN',  ref: 'DEL-2026-005', status: 'waiting',   items: [{ sku: 'ELEC-APL-MBA15', qty: 15 }, { sku: 'ELEC-SNY-WH5', qty: 20 }] },
      { customer: 'Tech Mahindra',                   whCode: 'W-SOUTH', ref: 'DEL-2026-006', status: 'done',      items: [{ sku: 'ELEC-SAM-S24U', qty: 30 }, { sku: 'ELEC-ANK-737', qty: 50 }] },
      { customer: 'Bharti Airtel',                   whCode: 'W-EAST',  ref: 'DEL-2026-007', status: 'draft',     items: [{ sku: 'OFF-HP-M428', qty: 5 }] },
      { customer: 'Larsen & Toubro',                whCode: 'W-MAIN',  ref: 'DEL-2026-008', status: 'done',      items: [{ sku: 'FUR-CHA-001', qty: 20 }, { sku: 'FUR-TAB-020', qty: 10 }] },
      { customer: 'Mahindra Group',                  whCode: 'W-WEST',  ref: 'DEL-2026-009', status: 'ready',     items: [{ sku: 'HOM-LMP-015', qty: 30 }, { sku: 'TEC-ACC-099', qty: 20 }] },
      { customer: 'Godrej Industries',               whCode: 'W-SOUTH', ref: 'DEL-2026-010', status: 'done',      items: [{ sku: 'SUP-PAP-A4-5K', qty: 50 }, { sku: 'SUP-PEN-G2-12', qty: 30 }, { sku: 'SUP-3M-SSN-3', qty: 80 }] },
      { customer: 'HDFC Bank Limited',               whCode: 'W-MAIN',  ref: 'DEL-2026-011', status: 'waiting',   items: [{ sku: 'PKG-BOX-181412', qty: 100 }, { sku: 'PKG-TAPE-48', qty: 20 }] },
      { customer: 'ICICI Bank',                      whCode: 'W-EAST',  ref: 'DEL-2026-012', status: 'done',      items: [{ sku: 'ELEC-LOG-MX3S', qty: 40 }, { sku: 'TEC-KEY-042', qty: 25 }] },
    ];

    for (const d of deliveries) {
      const existing = await pool.request()
        .input('ref', sql.NVarChar, d.ref)
        .query('SELECT id FROM deliveries WHERE reference_number = @ref');
      
      if (existing.recordset.length > 0) continue;

      const result = await pool.request()
        .input('customer', sql.NVarChar, d.customer)
        .input('whId', sql.UniqueIdentifier, whMap[d.whCode])
        .input('status', sql.NVarChar, d.status)
        .input('ref', sql.NVarChar, d.ref)
        .query(`
          INSERT INTO deliveries (customer_name, warehouse_id, status, reference_number)
          OUTPUT INSERTED.id
          VALUES (@customer, @whId, @status, @ref)
        `);
      
      const deliveryId = result.recordset[0].id;
      for (const item of d.items) {
        if (!prodMap[item.sku]) continue;
        await pool.request()
          .input('deliveryId', sql.UniqueIdentifier, deliveryId)
          .input('prodId', sql.UniqueIdentifier, prodMap[item.sku])
          .input('qty', sql.Int, item.qty)
          .query('INSERT INTO delivery_items (delivery_id, product_id, quantity) VALUES (@deliveryId, @prodId, @qty)');
      }
    }
    console.log(`   ✓ ${deliveries.length} delivery orders seeded`);

    // ──────────────────────────────────────────────────
    // 8. INTERNAL TRANSFERS
    // ──────────────────────────────────────────────────
    console.log('🔄 Seeding internal transfers...');
    const transfers = [
      { srcLoc: 'MAIN-BULK-A1',  destLoc: 'MAIN-PICK-B1',  sku: 'ELEC-SAM-S24U',   qty: 20, ref: 'TRN-2026-001', status: 'done' },
      { srcLoc: 'MAIN-BULK-A2',  destLoc: 'MAIN-PICK-B2',  sku: 'ELEC-SNY-WH5',    qty: 15, ref: 'TRN-2026-002', status: 'done' },
      { srcLoc: 'EAST-RACK-R12', destLoc: 'EAST-OUT-01',   sku: 'ELEC-APL-MBA15',  qty: 10, ref: 'TRN-2026-003', status: 'ready' },
      { srcLoc: 'WEST-GEN-01',   destLoc: 'WEST-HV-01',    sku: 'ELEC-DEL-U27',    qty: 5,  ref: 'TRN-2026-004', status: 'done' },
      { srcLoc: 'MAIN-REC-01',   destLoc: 'MAIN-BULK-A1',  sku: 'FURN-HM-AERON',   qty: 8,  ref: 'TRN-2026-005', status: 'done' },
      { srcLoc: 'SOUTH-BAY-A',   destLoc: 'SOUTH-BAY-C',   sku: 'ELEC-ANK-737',    qty: 25, ref: 'TRN-2026-006', status: 'waiting' },
      { srcLoc: 'MAIN-PICK-B1',  destLoc: 'MAIN-SHIP-01',  sku: 'SUP-PAP-A4-5K',   qty: 50, ref: 'TRN-2026-007', status: 'done' },
      { srcLoc: 'EAST-RACK-R13', destLoc: 'EAST-OUT-01',   sku: 'ELEC-LOG-MX3S',   qty: 30, ref: 'TRN-2026-008', status: 'draft' },
    ];

    for (const t of transfers) {
      const existing = await pool.request()
        .input('ref', sql.NVarChar, t.ref)
        .query('SELECT id FROM internal_transfers WHERE reference_number = @ref');
      
      if (existing.recordset.length > 0) continue;
      if (!locMap[t.srcLoc] || !locMap[t.destLoc] || !prodMap[t.sku]) continue;

      await pool.request()
        .input('srcLoc', sql.UniqueIdentifier, locMap[t.srcLoc])
        .input('destLoc', sql.UniqueIdentifier, locMap[t.destLoc])
        .input('prodId', sql.UniqueIdentifier, prodMap[t.sku])
        .input('qty', sql.Int, t.qty)
        .input('status', sql.NVarChar, t.status)
        .input('ref', sql.NVarChar, t.ref)
        .query(`
          INSERT INTO internal_transfers (source_location_id, destination_location_id, product_id, quantity, status, reference_number)
          VALUES (@srcLoc, @destLoc, @prodId, @qty, @status, @ref)
        `);
    }
    console.log(`   ✓ ${transfers.length} internal transfers seeded`);

    // ──────────────────────────────────────────────────
    // 9. INVENTORY ADJUSTMENTS
    // ──────────────────────────────────────────────────
    console.log('📋 Seeding inventory adjustments...');
    const adjustments = [
      { sku: 'ELEC-LOG-MX3S',  locCode: 'MAIN-PICK-B1',  recorded: 210, counted: 200, reason: 'Damaged units found during cycle count',        ref: 'ADJ-2026-001' },
      { sku: 'SUP-PAP-A4-5K',  locCode: 'EAST-RACK-R13', recorded: 145, counted: 150, reason: 'Miscounted during last receipt - corrected',   ref: 'ADJ-2026-002' },
      { sku: 'FURN-SFC-4D',    locCode: 'WEST-GEN-01',   recorded: 38,  counted: 35,  reason: '3 units had bent drawer rails, scrapped',      ref: 'ADJ-2026-003' },
      { sku: 'PKG-BOX-181412', locCode: 'MAIN-SHIP-01',  recorded: 520, counted: 500, reason: 'Water damage from roof leak, 20 boxes ruined', ref: 'ADJ-2026-004' },
      { sku: 'ELEC-APL-MBA15', locCode: 'WEST-HV-01',    recorded: 18,  counted: 20,  reason: 'Found 2 extra units behind shelf, added',      ref: 'ADJ-2026-005' },
      { sku: 'HOM-LMP-015',    locCode: 'WEST-GEN-01',   recorded: 80,  counted: 75,  reason: 'Breakage during shelf reorganization',         ref: 'ADJ-2026-006' },
    ];

    for (const a of adjustments) {
      const existing = await pool.request()
        .input('ref', sql.NVarChar, a.ref)
        .query('SELECT id FROM inventory_adjustments WHERE reference_number = @ref');
      
      if (existing.recordset.length > 0) continue;
      if (!prodMap[a.sku] || !locMap[a.locCode]) continue;

      await pool.request()
        .input('prodId', sql.UniqueIdentifier, prodMap[a.sku])
        .input('locId', sql.UniqueIdentifier, locMap[a.locCode])
        .input('recorded', sql.Int, a.recorded)
        .input('counted', sql.Int, a.counted)
        .input('diff', sql.Int, a.counted - a.recorded)
        .input('reason', sql.NVarChar, a.reason)
        .input('ref', sql.NVarChar, a.ref)
        .query(`
          INSERT INTO inventory_adjustments (product_id, location_id, recorded_quantity, counted_quantity, difference, reason, reference_number)
          VALUES (@prodId, @locId, @recorded, @counted, @diff, @reason, @ref)
        `);
    }
    console.log(`   ✓ ${adjustments.length} inventory adjustments seeded`);

    // ──────────────────────────────────────────────────
    // 10. STOCK LEDGER ENTRIES (Transaction log)
    // ──────────────────────────────────────────────────
    console.log('📝 Seeding stock ledger entries...');
    const ledgerEntries = [
      { sku: 'ELEC-APL-MBA15', opType: 'receipt',    qty: 50,  destLoc: 'MAIN-BULK-A1' },
      { sku: 'ELEC-SAM-S24U',  opType: 'receipt',    qty: 100, destLoc: 'EAST-RACK-R12' },
      { sku: 'ELEC-SNY-WH5',   opType: 'receipt',    qty: 75,  destLoc: 'MAIN-BULK-A2' },
      { sku: 'ELEC-SAM-S24U',  opType: 'transfer',   qty: 20,  srcLoc: 'MAIN-BULK-A1',  destLoc: 'MAIN-PICK-B1' },
      { sku: 'ELEC-APL-MBA15', opType: 'delivery',   qty: -10, srcLoc: 'MAIN-BULK-A1' },
      { sku: 'FURN-HM-AERON',  opType: 'receipt',    qty: 20,  destLoc: 'MAIN-REC-01' },
      { sku: 'FURN-HM-AERON',  opType: 'transfer',   qty: 8,   srcLoc: 'MAIN-REC-01',   destLoc: 'MAIN-BULK-A1' },
      { sku: 'ELEC-LOG-MX3S',  opType: 'adjustment', qty: -10, srcLoc: 'MAIN-PICK-B1' },
      { sku: 'ELEC-SAM-S24U',  opType: 'delivery',   qty: -25, srcLoc: 'EAST-RACK-R12' },
      { sku: 'ELEC-SAM-S24U',  opType: 'delivery',   qty: -30, srcLoc: 'SOUTH-BAY-A' },
      { sku: 'FUR-CHA-001',    opType: 'delivery',   qty: -20, srcLoc: 'MAIN-PICK-B2' },
      { sku: 'ELEC-ANK-737',   opType: 'receipt',    qty: 120, destLoc: 'SOUTH-BAY-A' },
      { sku: 'SUP-PAP-A4-5K',  opType: 'receipt',    qty: 200, destLoc: 'EAST-RACK-R13' },
      { sku: 'PKG-BOX-181412', opType: 'adjustment', qty: -20, srcLoc: 'MAIN-SHIP-01' },
      { sku: 'SUP-PAP-A4-5K',  opType: 'transfer',   qty: 50,  srcLoc: 'MAIN-PICK-B1',  destLoc: 'MAIN-SHIP-01' },
    ];

    for (const le of ledgerEntries) {
      if (!prodMap[le.sku]) continue;
      await pool.request()
        .input('prodId', sql.UniqueIdentifier, prodMap[le.sku])
        .input('opType', sql.NVarChar, le.opType)
        .input('qty', sql.Int, le.qty)
        .input('srcLoc', sql.UniqueIdentifier, le.srcLoc ? locMap[le.srcLoc] : null)
        .input('destLoc', sql.UniqueIdentifier, le.destLoc ? locMap[le.destLoc] : null)
        .query(`
          INSERT INTO stock_ledger (product_id, operation_type, quantity, source_location_id, destination_location_id)
          VALUES (@prodId, @opType, @qty, @srcLoc, @destLoc)
        `);
    }
    console.log(`   ✓ ${ledgerEntries.length} stock ledger entries seeded`);

    // ──────────────────────────────────────────────────
    console.log('\n🎉 All real-world data seeded successfully!');
    console.log('─────────────────────────────────────────');
    console.log('Summary:');
    console.log(`  • Users:          ${users.length}`);
    console.log(`  • Warehouses:     ${warehouses.length}`);
    console.log(`  • Locations:      ${locations.length}`);
    console.log(`  • Products:       ${products.length}`);
    console.log(`  • Stock entries:  ${stockEntries.length}`);
    console.log(`  • Receipts:       ${receipts.length}`);
    console.log(`  • Deliveries:     ${deliveries.length}`);
    console.log(`  • Transfers:      ${transfers.length}`);
    console.log(`  • Adjustments:    ${adjustments.length}`);
    console.log(`  • Ledger entries: ${ledgerEntries.length}`);
    console.log('─────────────────────────────────────────');

    await pool.close();
  } catch (err) {
    console.error('❌ Seeding error:', err);
    if (pool) await pool.close();
    process.exit(1);
  }
}

seedRealWorldData();
