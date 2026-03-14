const db = require('../config/db');

exports.getDashboardAnalytics = async (req, res) => {
  try {
    const pool = await db.getPool();

    // Total Products
    const productsResult = await pool.request().query('SELECT COUNT(*) as count FROM products');
    const totalProducts = parseInt(productsResult.recordset[0].count, 10);

    // Low Stock Items
    const lowStockResult = await pool.request().query(`
      SELECT COUNT(DISTINCT p.id) as count 
      FROM products p
      JOIN stock s ON p.id = s.product_id
      WHERE s.quantity <= p.reorder_level
    `);
    const lowStockItems = parseInt(lowStockResult.recordset[0].count, 10);

    // Pending Receipts (Draft or Ready)
    const pendingReceiptsResult = await pool.request().query(`
      SELECT COUNT(*) as count FROM receipts WHERE status IN ('draft', 'ready', 'waiting')
    `);
    const pendingReceipts = parseInt(pendingReceiptsResult.recordset[0].count, 10);

    // Pending Deliveries
    const pendingDeliveriesResult = await pool.request().query(`
      SELECT COUNT(*) as count FROM deliveries WHERE status IN ('draft', 'ready', 'waiting')
    `);
    const pendingDeliveries = parseInt(pendingDeliveriesResult.recordset[0].count, 10);
    
    // Scheduled Transfers
    const scheduledTransfersResult = await pool.request().query(`
      SELECT COUNT(*) as count FROM internal_transfers WHERE status IN ('draft', 'ready', 'waiting')
    `);
    const scheduledTransfers = parseInt(scheduledTransfersResult.recordset[0].count, 10);

    // Recent Operations
    const recentOpsResult = await pool.request().query(`
      SELECT TOP 5 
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

    res.json({
      total_products: totalProducts,
      low_stock_items: lowStockItems,
      pending_receipts: pendingReceipts,
      pending_deliveries: pendingDeliveries,
      scheduled_transfers: scheduledTransfers,
      recent_operations: recentOpsResult.recordset
    });
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
    res.status(500).json({ error: 'Server error fetching analytics' });
  }
};
