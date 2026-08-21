const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const JWT_SECRET = 'super_secret_bookstore_key_123';

// Mock Databases
const users = [
  { id: 1, email: 'customer1@bookstore.com', role: 'customer' },
  { id: 2, email: 'customer2@bookstore.com', role: 'customer' },
  { id: 3, email: 'admin@bookstore.com', role: 'admin' }
];

let orders = [
  { orderId: 101, customerId: 1, book: 'The Great Gatsby', status: 'Processing' },
  { orderId: 102, customerId: 2, book: '1984', status: 'Processing' }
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

// Middleware to Verify JWT Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (typeof authHeader !== 'undefined') {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) return res.status(403).json({ error: 'Invalid token' });
      req.user = decoded;
      next();
    });
  } else {
    res.status(403).json({ error: 'No token provided' });
  }
};

// --- Problem 6 Target Route: Cancelling an Order ---
app.delete('/api/orders/:id', verifyToken, (req, res) => {
  const orderIdToCancel = parseInt(req.params.id, 10);
  
  // Find the order
  const orderIndex = orders.findIndex(o => o.orderId === orderIdToCancel);
  
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  const order = orders[orderIndex];

  // Authorization Check:
  // Is the logged-in user the customer who placed the order? OR Is the user an admin?
  const isOwner = order.customerId === req.user.userId;
  const isAdmin = req.user.role === 'admin';

  if (isOwner || isAdmin) {
    // Proceed to cancel order
    orders.splice(orderIndex, 1); // Remove from DB array
    return res.status(200).json({ message: `Order ${orderIdToCancel} has been successfully cancelled.` });
  } else {
    // Neither the owner nor an admin
    return res.status(403).json({ error: 'Forbidden: You do not have permission to cancel this order.' });
  }
});

// Start Server
if (require.main === module) {
  const PORT = 3003; // Port 3003
  const server = app.listen(PORT, () => {
    console.log(`\n--- Bookstore API Started on port ${PORT} ---\n`);
    runTests(server);
  });
}

// Automated Testing Logic
async function runTests(server) {
  try {
    // 1. Get tokens
    const c1Res = await fetch('http://localhost:3003/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer1@bookstore.com' })
    });
    const customer1Token = (await c1Res.json()).token;

    const c2Res = await fetch('http://localhost:3003/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer2@bookstore.com' })
    });
    const customer2Token = (await c2Res.json()).token;

    const adminRes = await fetch('http://localhost:3003/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@bookstore.com' })
    });
    const adminToken = (await adminRes.json()).token;

    console.log('--- 1. Customer 1 tries to cancel Customer 2\'s order (Order 102) ---');
    const attempt1 = await fetch('http://localhost:3003/api/orders/102', {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${customer1Token}` }
    });
    console.log(`Status Code: ${attempt1.status} (Expected 403)`);
    console.log('Response:', await attempt1.json());

    console.log('\n--- 2. Customer 2 tries to cancel their OWN order (Order 102) ---');
    const attempt2 = await fetch('http://localhost:3003/api/orders/102', {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${customer2Token}` }
    });
    console.log(`Status Code: ${attempt2.status} (Expected 200)`);
    console.log('Response:', await attempt2.json());

    console.log('\n--- 3. Admin tries to cancel Customer 1\'s order (Order 101) ---');
    const attempt3 = await fetch('http://localhost:3003/api/orders/101', {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    console.log(`Status Code: ${attempt3.status} (Expected 200)`);
    console.log('Response:', await attempt3.json());
    
    console.log('\nTests completed successfully! Shutting down server...');
  } catch (err) {
    console.error('Error during tests:', err);
  } finally {
    server.close();
  }
}
