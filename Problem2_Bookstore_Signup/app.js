const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// 1. Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/bookstore')
.then(() => console.log('Connected to MongoDB...'))
.catch(err => console.error('Could not connect to MongoDB...', err));

// 2. Define the Customer Schema
const customerSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

// Pre-save hook to hash password before saving to the database
customerSchema.pre('save', async function() {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return;

  // Generate a salt
  const salt = await bcrypt.genSalt(10);
  // Hash the password along with our new salt
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to verify password for a specific customer instance
customerSchema.methods.verifyPassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error(error);
  }
};

const Customer = mongoose.model('Customer', customerSchema);

// 3. Write Logic to test signup and login
async function run() {
  try {
    // Clear previous test data to ensure clean run
    await Customer.deleteMany({ email: 'customer@bookstore.com' });

    console.log('\n--- 1. Testing Secure Signup ---');
    const newCustomer = new Customer({
      email: 'customer@bookstore.com',
      password: 'MySuperSecretPassword123'
    });
    
    console.log('Customer password before save (Plaintext):', newCustomer.password);
    await newCustomer.save();
    
    // Fetch the customer from the database to see the hashed password
    const savedCustomer = await Customer.findOne({ email: 'customer@bookstore.com' });
    console.log('Customer saved in DB (Hashed Password):', savedCustomer.password);
    console.log('Signup logic executed successfully!\n');

    console.log('--- 2. Testing Login Verification ---');
    
    // Logic to verify login for the customer
    const loginEmail = 'customer@bookstore.com';
    const foundCustomer = await Customer.findOne({ email: loginEmail });
    
    if (foundCustomer) {
      // Test Login with correct password
      console.log('Attempting login with CORRECT password...');
      const isMatchCorrect = await foundCustomer.verifyPassword('MySuperSecretPassword123');
      console.log(`Password Match (Correct): ${isMatchCorrect}`); // Should be true

      // Test Login with incorrect password
      console.log('\nAttempting login with INCORRECT password...');
      const isMatchIncorrect = await foundCustomer.verifyPassword('WrongPassword456');
      console.log(`Password Match (Incorrect): ${isMatchIncorrect}`); // Should be false
    } else {
      console.log('Customer not found for login test.');
    }

  } catch (error) {
    console.error('Error during execution:', error.message);
  } finally {
    // Disconnect from database
    mongoose.disconnect();
    console.log('\nDisconnected from MongoDB.');
  }
}

// Execute the program
run();
