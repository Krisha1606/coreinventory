const db = require('../config/db');
const stockService = require('../services/stockService');

exports.getAllAdjustments = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT a.*, p.name as product_name, l.name as location_name
      FROM inventory_adjustments a
      JOIN products p ON a.product_id = p.id
      JOIN locations l ON a.location_id = l.id
      ORDER BY a.created_at DESC
    `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching adjustments' });
  }
};

exports.createAdjustment = async (req, res) => {
  const pool = await db.getPool();
  const transaction = new db.sql.Transaction(pool);
  
  try {
    const { product_id, location_id, counted_quantity, reason, reference_number } = req.body;
    
    if (!product_id || !location_id || counted_quantity === undefined) {
      return res.status(400).json({ error: 'Product, location, and counted quantity are required' });
    }

    if (counted_quantity < 0) {
      return res.status(400).json({ error: 'Counted quantity cannot be negative' });
    }

    await transaction.begin();
    
    // Get current recorded quantity
    const stockQuery = await transaction.request()
      .input('product_id', db.sql.UniqueIdentifier, product_id)
      .input('location_id', db.sql.UniqueIdentifier, location_id)
      .query(`
        SELECT quantity FROM stock WITH (UPDLOCK) 
        WHERE product_id = @product_id AND location_id = @location_id
      `);

    const recorded_quantity = stockQuery.recordset.length > 0 ? stockQuery.recordset[0].quantity : 0;
    const difference = counted_quantity - recorded_quantity;

    if (difference === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Counted quantity is same as recorded quantity. No adjustment needed.' });
    }

    const adjRes = await transaction.request()
      .input('product_id', db.sql.UniqueIdentifier, product_id)
      .input('location_id', db.sql.UniqueIdentifier, location_id)
      .input('recorded_quantity', db.sql.Int, recorded_quantity)
      .input('counted_quantity', db.sql.Int, counted_quantity)
      .input('difference', db.sql.Int, difference)
      .input('reason', db.sql.NVarChar, reason)
      .input('reference_number', db.sql.NVarChar, reference_number)
      .query(`
        INSERT INTO inventory_adjustments 
        (product_id, location_id, recorded_quantity, counted_quantity, difference, reason, reference_number) 
        OUTPUT inserted.*
        VALUES (@product_id, @location_id, @recorded_quantity, @counted_quantity, @difference, @reason, @reference_number)
      `);
      
    const adjustmentId = adjRes.recordset[0].id;

    // Process stock transaction
    await stockService.processStockTransaction({
      transaction,
      productId: product_id,
      operationType: 'adjustment',
      quantity: difference, 
      sourceLocationId: difference < 0 ? location_id : null,
      destinationLocationId: difference > 0 ? location_id : null,
      referenceId: adjustmentId
    });

    await transaction.commit();
    res.status(201).json({ message: 'Adjustment processed and stock updated', adjustment: adjRes.recordset[0] });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Error processing adjustment:', error);
    res.status(500).json({ error: error.message || 'Server error processing adjustment' });
  }
};
