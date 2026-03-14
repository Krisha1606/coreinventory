const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// In a real app, you would store OTPs in the DB or Redis. 
// For demo purposes, we will mock the OTP validation.
const MOCK_OTP = '123456'; 

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const role = req.body.role || 'staff';

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide all required fields.' });
    }

    if (!['manager', 'staff'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be manager or staff.' });
    }

    const pool = await db.getPool();

    // Check if user already exists
    const userExists = await pool.request()
      .input('email', db.sql.NVarChar, email)
      .query('SELECT * FROM users WHERE email = @email');
      
    if (userExists.recordset.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert user
    const newUser = await pool.request()
      .input('name', db.sql.NVarChar, name)
      .input('email', db.sql.NVarChar, email)
      .input('password_hash', db.sql.NVarChar, passwordHash)
      .input('role', db.sql.NVarChar, role)
      .query(`
        INSERT INTO users (name, email, password_hash, role) 
        OUTPUT inserted.id, inserted.name, inserted.email, inserted.role, inserted.created_at
        VALUES (@name, @email, @password_hash, @role)
      `);

    // Generate token
    const token = jwt.sign(
      { id: newUser.recordset[0].id, role: newUser.recordset[0].role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      user: newUser.recordset[0],
      token
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error during signup.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password.' });
    }

    const pool = await db.getPool();

    // Find user
    const result = await pool.request()
      .input('email', db.sql.NVarChar, email)
      .query('SELECT * FROM users WHERE email = @email');
      
    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = result.recordset[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login.' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const pool = await db.getPool();
    
    // Check if user exists
    const result = await pool.request()
      .input('email', db.sql.NVarChar, email)
      .query('SELECT id FROM users WHERE email = @email');
      
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Send mock OTP
    res.json({ message: 'OTP sent to email successfully. (Use 123456 for demo)' });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ error: 'Server error during password reset request.' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Please provide email, otp, and newPassword.' });
    }

    if (otp !== MOCK_OTP) {
      return res.status(400).json({ error: 'Invalid OTP.' });
    }

    // Update password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    const pool = await db.getPool();

    const result = await pool.request()
      .input('password_hash', db.sql.NVarChar, passwordHash)
      .input('email', db.sql.NVarChar, email)
      .query(`
        UPDATE users 
        SET password_hash = @password_hash 
        OUTPUT inserted.id
        WHERE email = @email
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: 'Password reset successful. You can now login with your new password.' });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'Server error during OTP verification.' });
  }
};
