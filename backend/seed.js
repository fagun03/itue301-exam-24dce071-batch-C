require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const INITIAL_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395001',
    isOperational: false,
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  for (const hubData of INITIAL_HUBS) {
    const existing = await Hub.findOne({ name: hubData.name });
    if (!existing) {
      await Hub.create(hubData);
      console.log(`Seeded hub: ${hubData.name} (operational: ${hubData.isOperational})`);
    } else {
      console.log(`Hub already exists: ${hubData.name}`);
    }
  }

  // Seed a default agent account (since /auth/register always creates 'customer')
  const agentEmail = 'agent@swiftparcel.in';
  if (!(await Customer.findOne({ email: agentEmail }))) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'SwiftParcel Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log(`Seeded agent account: ${agentEmail} / Agent@123`);
  }

  // Seed a demo customer account
  const customerEmail = 'customer@swiftparcel.in';
  if (!(await Customer.findOne({ email: customerEmail }))) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    await Customer.create({
      name: 'Demo Customer',
      email: customerEmail,
      password: hashedPassword,
      phone: '9876501234',
      role: 'customer',
    });
    console.log(`Seeded customer account: ${customerEmail} / Customer@123`);
  }

  await mongoose.disconnect();
  console.log('Seeding completed');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
