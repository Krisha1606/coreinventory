const fs = require('fs');
const path = require('path');
const sql = require('mssql');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433', 10),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function setupDatabase() {
  const targetDbName = process.env.DB_NAME || 'inventory_db';
  try {
    const pool = await sql.connect(config);
    console.log(`Checking if database '${targetDbName}' exists...`);
    const res = await pool.request().query(`SELECT name FROM sys.databases WHERE name = '${targetDbName}'`);
    
    if (res.recordset.length === 0) {
      console.log(`Database '${targetDbName}' not found. Creating...`);
      await pool.request().query(`CREATE DATABASE [${targetDbName}]`);
      console.log('Database created successfully.');
    } else {
      console.log(`Database '${targetDbName}' already exists. Creating/updating schema...`);
    }

    await pool.close();

    // Connect to the target database to run the schema
    const targetConfig = {
      ...config,
      database: targetDbName
    };

    const targetPool = await sql.connect(targetConfig);
    
    // Split the schema file into batches because mssql node package 
    // doesn't like multiple batches in one query efficiently with GO
    const initSqlPath = path.join(__dirname, 'init.sql');
    let initSql = fs.readFileSync(initSqlPath, 'utf8');
    
    console.log('Running init.sql schema...');
    
    // Attempting to execute the entire script
    await targetPool.request().batch(initSql);
    
    console.log('Schema created/updated successfully.');
    
    await targetPool.close();
  } catch (err) {
    console.error('Error setting up database:', err);
  }
}

setupDatabase();
