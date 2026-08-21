const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const JWT_SECRET = 'super_secret_bookstore_key_123';

// Mock Users Database
const users = [
  { id: 1, email: 'customer@bookstore.com', role: 'customer' },
  { id: 2, email: 'admin@bookstore.com', role: 'admin' }
];

// Helper route to simulate login and retrieve token
app.post('/api/login', (req, res) => {
  const { email } = req.body;
  const user = users.find(u => u.email === email);
  
  if (user) {
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, role: user.role });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Middleware to Verify JWT Token (from Problem 3)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (typeof authHeader !== 'undefined') {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) return res.status(403).json({ error: 'Invalid token' });
      req.user = decoded; // Store decoded user info, which includes the 'role'
      next();
    });
  } else {
    res.status(403).json({ error: 'No token provided' });
  }
};

// --- Middleware for Problem 5: Check if user is Admin ---
const isAdmin = (req, res, next) => {
  // We assume req.user is already populated by the verifyToken middleware
  if (req.user && req.user.role === 'admin') {
    next(); // User is an admin, proceed to the route handler
  } else {
    res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
};

// Problem 5 Target Route: Admin Inventory Dashboard
app.get('/api/admin/inventory', verifyToken, isAdmin, (req, res) => {
  res.json({
    message: 'Welcome to the Admin Inventory Dashboard',
    inventory: [
      { bookId: 101, title: 'The Great Gatsby', stock: 15, sales: 42 },
      { bookId: 102, title: '1984', stock: 8, sales: 110 }
    ]
  });
});

if (require.main === module) {
  const PORT = 3002; // Use port 3002 to avoid conflicts with other problems
  const server = app.listen(PORT, () => {
    console.log(`\n--- Bookstore API Started on port ${PORT} ---\n`);
    runTests(server);
  });
}

// Automated Testing Logic
async function runTests(server) {
  try {
    // 1. Get tokens for both a regular customer and an admin
    const customerRes = await fetch('http://localhost:3002/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@bookstore.com' })
    });
    const customerToken = (await customerRes.json()).token;

    const adminRes = await fetch('http://localhost:3002/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@bookstore.com' })
    });
    const adminToken = (await adminRes.json()).token;

    console.log('--- 1. Testing Customer Access to Inventory (Should fail with 403) ---');
    const customerAttempt = await fetch('http://localhost:3002/api/admin/inventory', {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    console.log(`Status Code: ${customerAttempt.status}`);
    console.log('Response:', await customerAttempt.json());

    console.log('\n--- 2. Testing Admin Access to Inventory (Should succeed with 200) ---');
    const adminAttempt = await fetch('http://localhost:3002/api/admin/inventory', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    console.log(`Status Code: ${adminAttempt.status}`);
    console.log('Response:', await adminAttempt.json());
    
    console.log('\nTests completed successfully! Shutting down server...');
  } catch (err) {
    console.error('Error during tests:', err);
  } finally {
    server.close();
  }
}
