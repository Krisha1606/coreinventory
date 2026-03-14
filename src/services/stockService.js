const db = require('../config/db');

exports.processStockTransaction = async ({
  transaction, // In mssql, we pass the active transaction object
  productId,
  operationType, 
  quantity,      
  sourceLocationId = null,
  destinationLocationId = null,
  referenceId = null,
}) => {

  if (!productId || !operationType || quantity === 0) {
    throw new Error('Invalid stock transaction parameters');
  }
  
  if (operationType === 'transfer') {
    if (!sourceLocationId || !destinationLocationId) throw new Error('Transfer requires source and destination');
    
    // Decrease from source
    await updateStockQuantity(transaction, productId, sourceLocationId, -Math.abs(quantity));
    
    // Increase in destination
    await updateStockQuantity(transaction, productId, destinationLocationId, Math.abs(quantity));

  } else {
    const targetLocationId = quantity > 0 ? destinationLocationId : sourceLocationId;
    if (!targetLocationId) throw new Error('Target location is required');
    
    // Update stock at target location
    await updateStockQuantity(transaction, productId, targetLocationId, quantity);
  }

  // 3. Record in stock ledger
  await transaction.request()
    .input('product_id', db.sql.UniqueIdentifier, productId)
    .input('operation_type', db.sql.NVarChar, operationType)
    .input('quantity', db.sql.Int, quantity)
    .input('source_location_id', db.sql.UniqueIdentifier, sourceLocationId)
    .input('destination_location_id', db.sql.UniqueIdentifier, destinationLocationId)
    .input('reference_id', db.sql.UniqueIdentifier, referenceId)
    .query(`
      INSERT INTO stock_ledger 
      (product_id, operation_type, quantity, source_location_id, destination_location_id, reference_id) 
      VALUES (@product_id, @operation_type, @quantity, @source_location_id, @destination_location_id, @reference_id)
    `);
};

// Helper function to update the stock table
async function updateStockQuantity(transaction, productId, locationId, quantityDelta) {
  // First, check if the record exists (Use UPDLOCK for row-level locking)
  const existing = await transaction.request()
    .input('product_id', db.sql.UniqueIdentifier, productId)
    .input('location_id', db.sql.UniqueIdentifier, locationId)
    .query('SELECT id, quantity, warehouse_id FROM stock WITH (UPDLOCK) WHERE product_id = @product_id AND location_id = @location_id');

  if (existing.recordset.length > 0) {
    const newQuantity = existing.recordset[0].quantity + quantityDelta;
    if (newQuantity < 0) {
      throw new Error(`Insufficient stock. Cannot go negative for product ${productId} at location ${locationId}.`);
    }

    await transaction.request()
      .input('newQuantity', db.sql.Int, newQuantity)
      .input('id', db.sql.UniqueIdentifier, existing.recordset[0].id)
      .query('UPDATE stock SET quantity = @newQuantity, updated_at = GETDATE() WHERE id = @id');
  } else {
    if (quantityDelta < 0) {
       throw new Error(`Insufficient stock. Cannot reduce stock when none exists for product ${productId} at location ${locationId}.`);
    }
    
    const locRes = await transaction.request()
      .input('location_id', db.sql.UniqueIdentifier, locationId)
      .query('SELECT warehouse_id FROM locations WHERE id = @location_id');
      
    if (locRes.recordset.length === 0) throw new Error(`Location not found: ${locationId}`);
    
    await transaction.request()
      .input('product_id', db.sql.UniqueIdentifier, productId)
      .input('warehouse_id', db.sql.UniqueIdentifier, locRes.recordset[0].warehouse_id)
      .input('location_id', db.sql.UniqueIdentifier, locationId)
      .input('quantityDelta', db.sql.Int, quantityDelta)
      .query(`
        INSERT INTO stock (product_id, warehouse_id, location_id, quantity) 
        VALUES (@product_id, @warehouse_id, @location_id, @quantityDelta)
      `);
  }
}
