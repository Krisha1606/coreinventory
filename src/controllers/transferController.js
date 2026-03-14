const db = require('../config/db');
const stockService = require('../services/stockService');

exports.getAllTransfers = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT t.*, p.name as product_name, loc_src.name as source_location_name, loc_dest.name as destination_location_name
      FROM internal_transfers t
      JOIN products p ON t.product_id = p.id
      JOIN locations loc_src ON t.source_location_id = loc_src.id
      JOIN locations loc_dest ON t.destination_location_id = loc_dest.id
      ORDER BY t.created_at DESC
    `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching transfers' });
  }
};

exports.createTransfer = async (req, res) => {
  try {
    const { source_location_id, destination_location_id, product_id, quantity, reference_number } = req.body;
    
    if (!source_location_id || !destination_location_id || !product_id || !quantity) {
      return res.status(400).json({ error: 'Source, destination, product, and quantity are required' });
    }

    if (source_location_id === destination_location_id) {
       return res.status(400).json({ error: 'Source and destination locations must be different' });
    }

    const pool = await db.getPool();
    const result = await pool.request()
      .input('source_location_id', db.sql.UniqueIdentifier, source_location_id)
      .input('destination_location_id', db.sql.UniqueIdentifier, destination_location_id)
      .input('product_id', db.sql.UniqueIdentifier, product_id)
      .input('quantity', db.sql.Int, quantity)
      .input('reference_number', db.sql.NVarChar, reference_number)
      .query(`
        INSERT INTO internal_transfers 
        (source_location_id, destination_location_id, product_id, quantity, reference_number, status) 
        OUTPUT inserted.*
        VALUES (@source_location_id, @destination_location_id, @product_id, @quantity, @reference_number, 'draft')
      `);
    
    res.status(201).json({ message: 'Transfer created', transfer: result.recordset[0] });
  } catch (error) {
    console.error('Error creating transfer:', error);
    res.status(500).json({ error: 'Server error creating transfer' });
  }
};

exports.validateTransfer = async (req, res) => {
  const pool = await db.getPool();
  const transaction = new db.sql.Transaction(pool);
  
  try {
    const { id } = req.params;

    await transaction.begin();
    
    const transferQuery = await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('SELECT * FROM internal_transfers WITH (UPDLOCK) WHERE id = @id');
      
    if (transferQuery.recordset.length === 0) throw new Error('Transfer not found');
    
    const transfer = transferQuery.recordset[0];
    if (transfer.status === 'done') throw new Error('Transfer is already validated');

    // Process stock transaction
    await stockService.processStockTransaction({
      transaction,
      productId: transfer.product_id,
      operationType: 'transfer',
      quantity: transfer.quantity, 
      sourceLocationId: transfer.source_location_id,
      destinationLocationId: transfer.destination_location_id,
      referenceId: id
    });

    // Update status
    await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query("UPDATE internal_transfers SET status = 'done' WHERE id = @id");

    await transaction.commit();
    res.json({ message: 'Transfer validated and stock moved successfully' });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Error validating transfer:', error);
    res.status(400).json({ error: error.message || 'Server error validating transfer' });
  }
};
