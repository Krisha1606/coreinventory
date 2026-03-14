const db = require('../config/db');
const stockService = require('../services/stockService');

exports.getAllDeliveries = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT d.*, w.name as warehouse_name 
      FROM deliveries d
      JOIN warehouses w ON d.warehouse_id = w.id
      ORDER BY d.created_at DESC
    `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching deliveries' });
  }
};

exports.getDeliveryById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const delivery = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query(`
        SELECT d.*, w.name as warehouse_name 
        FROM deliveries d
        JOIN warehouses w ON d.warehouse_id = w.id
        WHERE d.id = @id
      `);
    
    if (delivery.recordset.length === 0) return res.status(404).json({ error: 'Delivery order not found' });

    const items = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query(`
        SELECT di.*, p.name as product_name, p.sku 
        FROM delivery_items di
        JOIN products p ON di.product_id = p.id
        WHERE di.delivery_id = @id
      `);

    res.json({ ...delivery.recordset[0], items: items.recordset });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching delivery order' });
  }
};

exports.createDelivery = async (req, res) => {
  const pool = await db.getPool();
  const transaction = new db.sql.Transaction(pool);
  
  try {
    const { customer_name, warehouse_id, reference_number, items } = req.body;
    
    if (!customer_name || !warehouse_id || !items || items.length === 0) {
      return res.status(400).json({ error: 'Customer, warehouse, and items are required' });
    }

    await transaction.begin();
    
    const deliveryRes = await transaction.request()
      .input('customer_name', db.sql.NVarChar, customer_name)
      .input('warehouse_id', db.sql.UniqueIdentifier, warehouse_id)
      .input('reference_number', db.sql.NVarChar, reference_number)
      .query(`
        INSERT INTO deliveries (customer_name, warehouse_id, reference_number, status) 
        OUTPUT inserted.*
        VALUES (@customer_name, @warehouse_id, @reference_number, 'draft')
      `);
      
    const deliveryId = deliveryRes.recordset[0].id;

    for (const item of items) {
      await transaction.request()
        .input('delivery_id', db.sql.UniqueIdentifier, deliveryId)
        .input('product_id', db.sql.UniqueIdentifier, item.product_id)
        .input('quantity', db.sql.Int, item.quantity)
        .query(`
          INSERT INTO delivery_items (delivery_id, product_id, quantity) 
          VALUES (@delivery_id, @product_id, @quantity)
        `);
    }

    await transaction.commit();
    res.status(201).json({ message: 'Delivery order created', delivery: deliveryRes.recordset[0] });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Error creating delivery order:', error);
    res.status(500).json({ error: 'Server error creating delivery order' });
  }
};

exports.validateDelivery = async (req, res) => {
  const pool = await db.getPool();
  const transaction = new db.sql.Transaction(pool);
  
  try {
    const { id } = req.params;
    const { source_location_id } = req.body; 

    if (!source_location_id) {
       return res.status(400).json({ error: 'Source location ID is required to validate delivery' });
    }

    await transaction.begin();
    
    const deliveryQuery = await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('SELECT status FROM deliveries WITH (UPDLOCK) WHERE id = @id');
      
    if (deliveryQuery.recordset.length === 0) throw new Error('Delivery order not found');
    if (deliveryQuery.recordset[0].status === 'done') throw new Error('Delivery order is already validated');

    const itemsQuery = await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('SELECT product_id, quantity FROM delivery_items WHERE delivery_id = @id');
    
    // Process stock transaction for each item
    for (const item of itemsQuery.recordset) {
      await stockService.processStockTransaction({
        transaction,
        productId: item.product_id,
        operationType: 'delivery',
        quantity: -item.quantity, 
        sourceLocationId: source_location_id,
        destinationLocationId: null,
        referenceId: id
      });
    }

    // Update delivery status
    await transaction.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query("UPDATE deliveries SET status = 'done' WHERE id = @id");

    await transaction.commit();
    res.json({ message: 'Delivery validated and stock reduced successfully' });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Error validating delivery:', error);
    res.status(400).json({ error: error.message || 'Server error validating delivery' });
  }
};
