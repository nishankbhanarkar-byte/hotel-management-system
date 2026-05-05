const mongoose = require('mongoose');
require('dotenv').config();
const MenuItem = require('./models/MenuItem');
const seedData = require('./seedData');

const updateImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const item of seedData) {
      if (!item.image.startsWith('http')) {
        await MenuItem.updateOne(
          { name: item.name },
          { $set: { image: item.image } }
        );
        console.log(`Updated image for: ${item.name}`);
      }
    }

    console.log('Finished updating images.');
    process.exit(0);
  } catch (err) {
    console.error('Error updating images:', err);
    process.exit(1);
  }
};

updateImages();
