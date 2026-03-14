const db = require('../config/db');

exports.getAllProducts = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Server error fetching products' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('SELECT * FROM products WHERE id = @id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Server error fetching product' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, sku, category, unit_of_measure, reorder_level } = req.body;
    
    if (!name || !sku || !unit_of_measure) {
      return res.status(400).json({ error: 'Name, SKU, and Unit of Measure are required' });
    }

    const pool = await db.getPool();

    // Check SKU uniqueness
    const existing = await pool.request()
      .input('sku', db.sql.NVarChar, sku)
      .query('SELECT id FROM products WHERE sku = @sku');
      
    if (existing.recordset.length > 0) {
      return res.status(400).json({ error: 'Product with this SKU already exists' });
    }

    const result = await pool.request()
      .input('name', db.sql.NVarChar, name)
      .input('sku', db.sql.NVarChar, sku)
      .input('category', db.sql.NVarChar, category)
      .input('unit_of_measure', db.sql.NVarChar, unit_of_measure)
      .input('reorder_level', db.sql.Int, reorder_level || 0)
      .query(`
        INSERT INTO products (name, sku, category, unit_of_measure, reorder_level) 
        OUTPUT inserted.*
        VALUES (@name, @sku, @category, @unit_of_measure, @reorder_level)
      `);
    
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Server error creating product' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, category, unit_of_measure, reorder_level } = req.body;
    const pool = await db.getPool();

    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .input('name', db.sql.NVarChar, name)
      .input('sku', db.sql.NVarChar, sku)
      .input('category', db.sql.NVarChar, category)
      .input('unit_of_measure', db.sql.NVarChar, unit_of_measure)
      .input('reorder_level', db.sql.Int, reorder_level)
      .query(`
        UPDATE products 
        SET name = ISNULL(@name, name), 
            sku = ISNULL(@sku, sku), 
            category = ISNULL(@category, category), 
            unit_of_measure = ISNULL(@unit_of_measure, unit_of_measure), 
            reorder_level = ISNULL(@reorder_level, reorder_level)
        OUTPUT inserted.*
        WHERE id = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Server error updating product' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('DELETE FROM products OUTPUT deleted.id WHERE id = @id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ message: 'Product deleted successfully', id: result.recordset[0].id });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Server error deleting product. It may be referenced in stock.' });
  }
};
exports.getStockLevels = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT 
        p.id as product_id, p.name as product_name, p.sku, p.category, p.unit_of_measure, p.reorder_level,
        w.name as warehouse_name, w.id as warehouse_id,
        SUM(s.quantity) as on_hand,
        (SUM(s.quantity) - ISNULL(SUM(di.quantity), 0)) as free_to_use
      FROM products p
      LEFT JOIN stock s ON p.id = s.product_id
      LEFT JOIN locations l ON s.location_id = l.id
      LEFT JOIN warehouses w ON l.warehouse_id = w.id
      LEFT JOIN delivery_items di ON (p.id = di.product_id AND EXISTS (SELECT 1 FROM deliveries d WHERE d.id = di.delivery_id AND d.status IN ('ready', 'waiting')))
      GROUP BY p.id, p.name, p.sku, p.category, p.unit_of_measure, p.reorder_level, w.name, w.id
      ORDER BY p.name ASC
    `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Error fetching stock levels:', error);
    res.status(500).json({ error: 'Server error fetching stock levels' });
  }
};
