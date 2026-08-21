const mongoose = require('mongoose');

// 1. Define the User Schema with a role field
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  // The role field that defaults to 'customer'
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer' // Every new signup is treated as a regular customer
  }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// 2. Demonstration Logic
async function run() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/bookstore_roles');
    console.log('Connected to MongoDB...\n');

    // Clear previous data
    await User.deleteMany({});

    // Create a new user WITHOUT specifying a role (should default to 'customer')
    const newUser = new User({
      username: 'johndoe',
      email: 'john@example.com',
      password: 'hashedpassword123'
    });

    console.log('--- 1. Creating a Regular Signup (No role specified) ---');
    const savedUser = await newUser.save();
    console.log(`Saved User Role: '${savedUser.role}'`); // Expected: 'customer'
    console.log({
      username: savedUser.username,
      email: savedUser.email,
      role: savedUser.role
    });

    // Create a new user WITH an explicitly specified 'admin' role
    const newAdmin = new User({
      username: 'adminjane',
      email: 'jane@bookstore.com',
      password: 'hashedpassword456',
      role: 'admin' // Explicit promotion to admin
    });

    console.log('\n--- 2. Creating an Admin User (Explicitly specified) ---');
    const savedAdmin = await newAdmin.save();
    console.log(`Saved User Role: '${savedAdmin.role}'`); // Expected: 'admin'
    console.log({
      username: savedAdmin.username,
      email: savedAdmin.email,
      role: savedAdmin.role
    });

    console.log('\nDemonstration complete!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

// Execute
run();
