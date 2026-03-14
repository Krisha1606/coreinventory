const sql = require('mssql');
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

async function seed() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to MSSQL for seeding...');

    // 1. Seed Warehouses
    console.log('Seeding warehouses...');
    const warehouses = [
      { name: 'Main Distribution Center', code: 'W-MAIN', address: '123 Logistics Way, Chicago, IL' },
      { name: 'East Coast Fulfillment', code: 'W-EAST', address: '456 Port Rd, Newark, NJ' },
      { name: 'West Coast Hub', code: 'W-WEST', address: '789 Runway Dr, Los Angeles, CA' }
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

    // 2. Seed Locations
    console.log('Seeding locations...');
    const warehouseResults = await pool.request().query('SELECT id, code FROM warehouses');
    const whMap = warehouseResults.recordset.reduce((acc, w) => ({ ...acc, [w.code]: w.id }), {});

    const locations = [
      { whCode: 'W-MAIN', name: 'Receiving Dock 1', code: 'MAIN-REC-01' },
      { whCode: 'W-MAIN', name: 'Bulk Storage A1', code: 'MAIN-BULK-A1' },
      { whCode: 'W-MAIN', name: 'Picking Zone B1', code: 'MAIN-PICK-B1' },
      { whCode: 'W-EAST', name: 'Inbound Dock', code: 'EAST-IN-01' },
      { whCode: 'W-EAST', name: 'Pallet Rack R12', code: 'EAST-RACK-R12' },
      { whCode: 'W-WEST', name: 'General Storage', code: 'WEST-GEN-01' }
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

    // 3. Seed Products
    console.log('Seeding products...');
    const products = [
      { name: 'Ergonomic Office Chair', sku: 'FUR-CHA-001', category: 'Furniture', uom: 'units', reorder: 10 },
      { name: 'Wireless Mechanical Keyboard', sku: 'TEC-KEY-042', category: 'Electronics', uom: 'PCS', reorder: 15 },
      { name: '4K Ultra-Wide Monitor', sku: 'TEC-MON-500', category: 'Electronics', uom: 'units', reorder: 5 },
      { name: 'Heavy Duty Steel Table', sku: 'FUR-TAB-020', category: 'Furniture', uom: 'units', reorder: 5 },
      { name: 'LED Desk Lamp', sku: 'HOM-LMP-015', category: 'Home Office', uom: 'units', reorder: 20 },
      { name: 'USB-C Universal Dock', sku: 'TEC-ACC-099', category: 'Electronics', uom: 'PCS', reorder: 25 }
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

    console.log('Database seeded successfully!');
    await pool.close();
  } catch (err) {
    console.error('Seeding error:', err);
  }
}

seed();
