const db = require('../config/db');
const stockService = require('../services/stockService');

exports.getAllReceipts = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT r.*, w.name as warehouse_name 
      FROM receipts r
      JOIN warehouses w ON r.warehouse_id = w.id
      ORDER BY r.created_at DESC
    `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching receipts' });
  }
};

exports.getReceiptById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const receipt = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query(`
        SELECT r.*, w.name as warehouse_name 
        FROM receipts r
        JOIN warehouses w ON r.warehouse_id = w.id
        WHERE r.id = @id
      `);
    
    if (receipt.recordset.length === 0) return res.status(404).json({ error: 'Receipt not found' });

    const items = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query(`
        SELECT ri.*, p.name as product_name, p.sku 
        FROM receipt_items ri
        JOIN products p ON ri.product_id = p.id
        WHERE ri.receipt_id = @id
      `);

    res.json({ ...receipt.recordset[0], items: items.recordset });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching receipt' });
  }
};

exports.createReceipt = async (req, res) => {
  const pool = await db.getPool();
  const transaction = new db.sql.Transaction(pool);
  
  try {
    const { supplier_name, warehouse_id, reference_number, items } = req.body;
    
    if (!supplier_name || !warehouse_id || !items || items.length === 0) {
      return res.status(400).json({ error: 'Supplier, warehouse, and items are required' });
    }

    await transaction.begin();
    
    const receiptRes = await transaction.request()
      .input('supplier_name', db.sql.NVarChar, supplier_name)
      .input('warehouse_id', db.sql.UniqueIdentifier, warehouse_id)
      .input('reference_number', db.sql.NVarChar, reference_number)
      .query(`
        INSERT INTO receipts (supplier_name, warehouse_id, reference_number, status) 
        OUTPUT inserted.*
        VALUES (@supplier_name, @warehouse_id, @reference_number, 'draft')
      `);
      
    const receiptId = receiptRes.recordset[0].id;

    for (const item of items) {
      await transaction.request()
        .input('receipt_id', db.sql.UniqueIdentifier, receiptId)
        .input('product_id', db.sql.UniqueIdentifier, item.product_id)
        .input('quantity', db.sql.Int, item.quantity)
        .query(`
          INSERT INTO receipt_items (receipt_id, product_id, quantity) 
          VALUES (@receipt_id, @product_id, @quantity)
        `);
    }

    await transaction.commit();
    res.status(201).json({ message: 'Receipt created', receipt: receiptRes.recordset[0] });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Error creating receipt:', error);
    res.status(500).json({ error: 'Server error creating receipt' });
  }
};

exports.validateReceipt = async (req, res) => {
  const pool = await db.getPool();
  const transaction = new db.sql.Transaction(pool);
  
  try {
    const { id } = req.params;
    const { destination_location_id } = req.body; 

    if (!destination_location_id) {
       return res.status(400).json({ error: 'Destination location ID is required to validate receipt' });
    }

    await transaction.begin();
    
    const receiptQuery = await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('SELECT status FROM receipts WITH (UPDLOCK) WHERE id = @id');
      
    if (receiptQuery.recordset.length === 0) throw new Error('Receipt not found');
    if (receiptQuery.recordset[0].status === 'done') throw new Error('Receipt is already validated');

    const itemsQuery = await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('SELECT product_id, quantity FROM receipt_items WHERE receipt_id = @id');
    
    // Process stock transaction for each item
    for (const item of itemsQuery.recordset) {
      await stockService.processStockTransaction({
        transaction,
        productId: item.product_id,
        operationType: 'receipt',
        quantity: item.quantity,
        sourceLocationId: null,
        destinationLocationId: destination_location_id,
        referenceId: id
      });
    }

    // Update receipt status
    await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query("UPDATE receipts SET status = 'done' WHERE id = @id");

    await transaction.commit();
    res.json({ message: 'Receipt validated and stock updated successfully' });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Error validating receipt:', error);
    res.status(400).json({ error: error.message || 'Server error validating receipt' });
  }
};
