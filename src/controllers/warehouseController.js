const db = require('../config/db');

exports.getAllWarehouses = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query('SELECT * FROM warehouses ORDER BY name ASC');
    res.json(result.recordset);
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    res.status(500).json({ error: 'Server error fetching warehouses' });
  }
};

exports.createWarehouse = async (req, res) => {
  try {
    const { name, address, code } = req.body;
    
    if (!name || !code) {
      return res.status(400).json({ error: 'Name and Code are required' });
    }

    const pool = await db.getPool();
    const existing = await pool.request()
      .input('code', db.sql.NVarChar, code)
      .query('SELECT id FROM warehouses WHERE code = @code');
      
    if (existing.recordset.length > 0) {
      return res.status(400).json({ error: 'Warehouse with this code already exists' });
    }

    const result = await pool.request()
      .input('name', db.sql.NVarChar, name)
      .input('address', db.sql.NVarChar, address)
      .input('code', db.sql.NVarChar, code)
      .query(`
        INSERT INTO warehouses (name, address, code) 
        OUTPUT inserted.*
        VALUES (@name, @address, @code)
      `);
    
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    console.error('Error creating warehouse:', error);
    res.status(500).json({ error: 'Server error creating warehouse' });
  }
};

exports.updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, code } = req.body;
    const pool = await db.getPool();

    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .input('name', db.sql.NVarChar, name)
      .input('address', db.sql.NVarChar, address)
      .input('code', db.sql.NVarChar, code)
      .query(`
        UPDATE warehouses 
        SET name = ISNULL(@name, name), 
            address = ISNULL(@address, address), 
            code = ISNULL(@code, code)
        OUTPUT inserted.*
        WHERE id = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Error updating warehouse:', error);
    res.status(500).json({ error: 'Server error updating warehouse' });
  }
};

exports.deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('DELETE FROM warehouses OUTPUT deleted.id WHERE id = @id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }
    
    res.json({ message: 'Warehouse deleted successfully', id: result.recordset[0].id });
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    res.status(500).json({ error: 'Server error deleting warehouse. It may contain locations or stock.' });
  }
};
