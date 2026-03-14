const db = require('../config/db');

exports.getAllMovements = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT 
        l.id, l.operation_type, l.quantity, l.created_at, l.reference_id,
        p.name as product_name, p.sku,
        sl.name as source_location_name,
        dl.name as destination_location_name,
        w.name as warehouse_name
      FROM stock_ledger l
      JOIN products p ON l.product_id = p.id
      LEFT JOIN locations sl ON l.source_location_id = sl.id
      LEFT JOIN locations dl ON l.destination_location_id = dl.id
      LEFT JOIN warehouses w ON (sl.warehouse_id = w.id OR dl.warehouse_id = w.id)
      ORDER BY l.created_at DESC
    `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Error fetching movements:', error);
    res.status(500).json({ error: 'Server error fetching movements' });
  }
};
