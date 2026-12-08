const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const SEED_HUBS = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat South Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Rajkot West Hub', city: 'Rajkot', pincode: '360001', isOperational: false },
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/swiftparcel';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB for seeding...');

  for (const hubData of SEED_HUBS) {
    const existingHub = await Hub.findOne({ name: hubData.name, pincode: hubData.pincode });
    if (!existingHub) {
      await Hub.create(hubData);
      console.log(`Seeded hub: ${hubData.name} (operational: ${hubData.isOperational})`);
    } else {
      console.log(`Hub already exists: ${hubData.name}`);
    }
  }

  const demoAccounts = [
    {
      name: 'Aarav Patel',
      email: 'customer@swiftparcel.in',
      password: 'Customer@123',
      phone: '9876543210',
      role: 'customer',
    },
    {
      name: 'Riya Sharma',
      email: 'agent@swiftparcel.in',
      password: 'Agent@123',
      phone: '9876543211',
      role: 'agent',
    },
  ];

  for (const account of demoAccounts) {
    const existingUser = await Customer.findOne({ email: account.email });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      await Customer.create({
        ...account,
        password: hashedPassword,
      });
      console.log(`Seeded ${account.role}: ${account.email}`);
    } else {
      console.log(`User already exists: ${account.email}`);
    }
  }

  await mongoose.disconnect();
  console.log('Seeding complete.');
}

seedDatabase().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
