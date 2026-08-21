const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const JWT_SECRET = 'super_secret_bookstore_key_123';

// Mock User Database for testing
const mockUser = {
  id: 1,
  email: 'customer@bookstore.com',
  password: 'Password123' // In a real app, this would be verified against hashed DB password
};

// 1. Generate JWT Token on Successful Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  // Verify credentials
  if (email === mockUser.email && password === mockUser.password) {
    
    // Create JWT Payload
    const payload = {
      userId: mockUser.id,
      email: mockUser.email
    };

    // Sign and Issue the JWT Token (expires in 1 hour)
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

    res.json({
      message: 'Login successful!',
      token: token
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// 2. Middleware to Verify JWT Token
const verifyToken = (req, res, next) => {
  // Get auth header value
  const authHeader = req.headers['authorization'];
  
  // Check if bearer is undefined
  if (typeof authHeader !== 'undefined') {
    // Split at the space
    const bearer = authHeader.split(' ');
    // Get token from array
    const token = bearer[1];
    
    // Verify the token
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: 'Invalid or expired token' });
      }
      // Token is valid, save decoded info for use in other routes
      req.user = decoded;
      next(); // Proceed to the protected route
    });
  } else {
    // Forbidden if no token is provided
    res.status(403).json({ error: 'No token provided, authorization denied' });
  }
};

// 3. Protected Routes using the verifyToken middleware

// View Order History
app.get('/api/orders', verifyToken, (req, res) => {
  res.json({
    message: `Order history for user ${req.user.email}`,
    orders: [
      { orderId: 101, book: 'The Great Gatsby', status: 'Shipped' },
      { orderId: 102, book: '1984', status: 'Delivered' }
    ]
  });
});

// Place a new Order
app.post('/api/orders', verifyToken, (req, res) => {
  const { book } = req.body;
  res.json({
    message: `Successfully placed order for '${book}' by user ${req.user.email}`
  });
});

// Start Server (If you want to run it normally)
if (require.main === module) {
  const PORT = 3001;
  const server = app.listen(PORT, () => {
    console.log(`\n--- Bookstore API Started on port ${PORT} ---\n`);
    runTests(server);
  });
}

// 4. Automated Testing Logic (to demonstrate the solution immediately)
async function runTests(server) {
  try {
    console.log('--- 1. Testing Successful Login (Generating Token) ---');
    
    const loginResponse = await fetch('http://localhost:3001/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@bookstore.com', password: 'Password123' })
    });
    const loginData = await loginResponse.json();
    console.log('Login Response:', loginData);

    const token = loginData.token;

    console.log('\n--- 2. Testing Protected Route (View Orders) WITH Token ---');
    const orderResponse = await fetch('http://localhost:3001/api/orders', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const orderData = await orderResponse.json();
    console.log('View Orders Response:', orderData);

    console.log('\n--- 3. Testing Protected Route (Place Order) WITHOUT Token ---');
    const failResponse = await fetch('http://localhost:3001/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, // No Authorization header
      body: JSON.stringify({ book: 'Brave New World' })
    });
    const failData = await failResponse.json();
    console.log('Place Order (No Token) Response:', failData);
    
    console.log('\nTests completed successfully! Shutting down server...');
  } catch (err) {
    console.error('Error during tests:', err);
  } finally {
    server.close();
  }
}
