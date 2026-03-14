const db = require('../config/db');

exports.getAllLocations = async (req, res) => {
  try {
    const { warehouse_id } = req.query;
    const pool = await db.getPool();
    let request = pool.request();
    
    let query = `
      SELECT l.*, w.name as warehouse_name 
      FROM locations l 
      JOIN warehouses w ON l.warehouse_id = w.id
    `;
    
    if (warehouse_id) {
      query += ` WHERE l.warehouse_id = @warehouse_id`;
      request.input('warehouse_id', db.sql.UniqueIdentifier, warehouse_id);
    }
    
    query += ` ORDER BY w.name ASC, l.name ASC`;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ error: 'Server error fetching locations' });
  }
};

exports.getLocationById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query(`
        SELECT l.*, w.name as warehouse_name 
        FROM locations l 
        JOIN warehouses w ON l.warehouse_id = w.id 
        WHERE l.id = @id
      `);
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Error fetching location:', error);
    res.status(500).json({ error: 'Server error fetching location' });
  }
};

exports.createLocation = async (req, res) => {
  try {
    const { warehouse_id, name, code } = req.body;
    
    if (!warehouse_id || !name || !code) {
      return res.status(400).json({ error: 'Warehouse ID, Name, and Code are required' });
    }

    const pool = await db.getPool();
    const existing = await pool.request()
      .input('code', db.sql.NVarChar, code)
      .query('SELECT id FROM locations WHERE code = @code');
      
    if (existing.recordset.length > 0) {
      return res.status(400).json({ error: 'Location with this code already exists' });
    }

    // Verify warehouse exists
    const warehouse = await pool.request()
      .input('warehouse_id', db.sql.UniqueIdentifier, warehouse_id)
      .query('SELECT id FROM warehouses WHERE id = @warehouse_id');
      
    if (warehouse.recordset.length === 0) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    const result = await pool.request()
      .input('warehouse_id', db.sql.UniqueIdentifier, warehouse_id)
      .input('name', db.sql.NVarChar, name)
      .input('code', db.sql.NVarChar, code)
      .query(`
        INSERT INTO locations (warehouse_id, name, code) 
        OUTPUT inserted.*
        VALUES (@warehouse_id, @name, @code)
      `);
    
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    console.error('Error creating location:', error);
    res.status(500).json({ error: 'Server error creating location' });
  }
};

exports.deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await db.getPool();
    const result = await pool.request()
      .input('id', db.sql.UniqueIdentifier, id)
      .query('DELETE FROM locations OUTPUT deleted.id WHERE id = @id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    
    res.json({ message: 'Location deleted successfully', id: result.recordset[0].id });
  } catch (error) {
    console.error('Error deleting location:', error);
    res.status(500).json({ error: 'Server error deleting location. It may contain stock.' });
  }
};
