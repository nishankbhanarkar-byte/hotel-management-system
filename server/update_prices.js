const fs = require('fs');
const file = 'd:/hotel/hotel/server/data/menu.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

const priceMapping = {
  'Butter Chicken': 350,
  'Paneer Tikka Masala': 280,
  'Garlic Naan': 40,
  'Vegetable Samosa': 30,
  'Mango Lassi': 80,
  'Gulab Jamun': 50,
  'Classic Cheeseburger': 250,
  'BBQ Pork Ribs': 550,
  'Buffalo Wings': 300,
  'Mac & Cheese': 220,
  'New York Cheesecake': 180,
  'Craft IPA Beer': 200
};

data.forEach(item => {
  if (priceMapping[item.name]) {
    item.price = priceMapping[item.name];
  }
});

fs.writeFileSync(file, JSON.stringify(data, null, 2));
