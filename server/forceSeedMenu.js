require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');
const seedData = require('./seedData');

const forceSeedMenu = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing menu
    await MenuItem.deleteMany();
    console.log('Cleared existing menu items');

    // Insert new seed data
    await MenuItem.create(seedData);
    console.log(`Seeded ${seedData.length} menu items successfully`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

forceSeedMenu();
