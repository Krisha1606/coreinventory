-- Core Tables for Inventory Management System (SQL Server)

-- 1. Authentication & Users
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
CREATE TABLE users (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) UNIQUE NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(50) NOT NULL CHECK (role IN ('manager', 'staff')),
    created_at DATETIME DEFAULT GETDATE()
);

-- 2. Products
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='products' AND xtype='U')
CREATE TABLE products (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    sku NVARCHAR(100) UNIQUE NOT NULL,
    category NVARCHAR(100),
    unit_of_measure NVARCHAR(50) NOT NULL,
    reorder_level INT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE()
);

-- 3. Warehouses
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='warehouses' AND xtype='U')
CREATE TABLE warehouses (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    address NVARCHAR(MAX),
    code NVARCHAR(50) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT GETDATE()
);

-- 4. Locations
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='locations' AND xtype='U')
CREATE TABLE locations (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    warehouse_id UNIQUEIDENTIFIER REFERENCES warehouses(id) ON DELETE CASCADE,
    name NVARCHAR(255) NOT NULL,
    code NVARCHAR(50) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT GETDATE()
);

-- 5. Stock Table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='stock' AND xtype='U')
BEGIN
CREATE TABLE stock (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    product_id UNIQUEIDENTIFIER REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id UNIQUEIDENTIFIER, -- we don't cascade both or SQL Server complains about multiple cascade paths
    location_id UNIQUEIDENTIFIER,
    quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    updated_at DATETIME DEFAULT GETDATE(),
    UNIQUE(product_id, location_id)
);
-- Add foreign keys manually without cascade to avoid multiple cascade paths for SQL server
ALTER TABLE stock ADD CONSTRAINT FK_stock_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(id);
ALTER TABLE stock ADD CONSTRAINT FK_stock_location FOREIGN KEY (location_id) REFERENCES locations(id);
END

-- 6. Receipts (Incoming)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='receipts' AND xtype='U')
CREATE TABLE receipts (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    supplier_name NVARCHAR(255) NOT NULL,
    warehouse_id UNIQUEIDENTIFIER REFERENCES warehouses(id) ON DELETE CASCADE,
    status NVARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'waiting', 'ready', 'done', 'cancelled')),
    reference_number NVARCHAR(100) UNIQUE,
    created_at DATETIME DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='receipt_items' AND xtype='U')
CREATE TABLE receipt_items (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    receipt_id UNIQUEIDENTIFIER REFERENCES receipts(id) ON DELETE CASCADE,
    product_id UNIQUEIDENTIFIER REFERENCES products(id) ON DELETE CASCADE,
    quantity INT NOT NULL CHECK (quantity > 0)
);

-- 7. Delivery Orders (Outgoing)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='deliveries' AND xtype='U')
CREATE TABLE deliveries (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    customer_name NVARCHAR(255) NOT NULL,
    warehouse_id UNIQUEIDENTIFIER REFERENCES warehouses(id) ON DELETE CASCADE,
    status NVARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'waiting', 'ready', 'done', 'cancelled')),
    reference_number NVARCHAR(100) UNIQUE,
    created_at DATETIME DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='delivery_items' AND xtype='U')
CREATE TABLE delivery_items (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    delivery_id UNIQUEIDENTIFIER REFERENCES deliveries(id) ON DELETE CASCADE,
    product_id UNIQUEIDENTIFIER REFERENCES products(id) ON DELETE CASCADE,
    quantity INT NOT NULL CHECK (quantity > 0)
);

-- 8. Internal Transfers
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='internal_transfers' AND xtype='U')
BEGIN
CREATE TABLE internal_transfers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    source_location_id UNIQUEIDENTIFIER,
    destination_location_id UNIQUEIDENTIFIER,
    product_id UNIQUEIDENTIFIER REFERENCES products(id) ON DELETE CASCADE,
    quantity INT NOT NULL CHECK (quantity > 0),
    status NVARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'waiting', 'ready', 'done', 'cancelled')),
    reference_number NVARCHAR(100) UNIQUE,
    created_at DATETIME DEFAULT GETDATE()
);
ALTER TABLE internal_transfers ADD CONSTRAINT FK_transfer_src FOREIGN KEY (source_location_id) REFERENCES locations(id);
ALTER TABLE internal_transfers ADD CONSTRAINT FK_transfer_dest FOREIGN KEY (destination_location_id) REFERENCES locations(id);
END

-- 9. Inventory Adjustments
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='inventory_adjustments' AND xtype='U')
BEGIN
CREATE TABLE inventory_adjustments (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    product_id UNIQUEIDENTIFIER REFERENCES products(id) ON DELETE CASCADE,
    location_id UNIQUEIDENTIFIER,
    recorded_quantity INT NOT NULL,
    counted_quantity INT NOT NULL,
    difference INT NOT NULL,
    reason NVARCHAR(MAX),
    reference_number NVARCHAR(100) UNIQUE,
    created_at DATETIME DEFAULT GETDATE()
);
ALTER TABLE inventory_adjustments ADD CONSTRAINT FK_adj_location FOREIGN KEY (location_id) REFERENCES locations(id);
END

-- 10. Stock Ledger (Immutable transaction log)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='stock_ledger' AND xtype='U')
BEGIN
CREATE TABLE stock_ledger (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    product_id UNIQUEIDENTIFIER REFERENCES products(id) ON DELETE CASCADE,
    operation_type NVARCHAR(50) NOT NULL CHECK (operation_type IN ('receipt', 'delivery', 'transfer', 'adjustment')),
    quantity INT NOT NULL,
    source_location_id UNIQUEIDENTIFIER,
    destination_location_id UNIQUEIDENTIFIER,
    reference_id UNIQUEIDENTIFIER,
    created_at DATETIME DEFAULT GETDATE()
);
ALTER TABLE stock_ledger ADD CONSTRAINT FK_ledger_src FOREIGN KEY (source_location_id) REFERENCES locations(id);
ALTER TABLE stock_ledger ADD CONSTRAINT FK_ledger_dest FOREIGN KEY (destination_location_id) REFERENCES locations(id);
END
