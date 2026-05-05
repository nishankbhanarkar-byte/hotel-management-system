const fs = require('fs');
const file = 'd:/hotel/hotel/server/data/menu.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

const mapping = {
  'https://picsum.photos/400/300?random=1': 'butter_chicken.png',
  'https://picsum.photos/400/300?random=2': 'paneer_tikka_masala.png',
  'https://picsum.photos/400/300?random=3': 'garlic_naan.png',
  'https://picsum.photos/400/300?random=4': 'vegetable_samosa.png',
  'https://picsum.photos/400/300?random=5': 'mango_lassi.png',
  'https://picsum.photos/400/300?random=6': 'gulab_jamun.png',
  'https://picsum.photos/400/300?random=7': 'classic_cheeseburger.png',
  'https://picsum.photos/400/300?random=8': 'bbq_pork_ribs.png',
  'https://picsum.photos/400/300?random=9': 'buffalo_wings.png',
  'https://picsum.photos/400/300?random=10': 'mac_and_cheese.png',
  'https://picsum.photos/400/300?random=11': 'new_york_cheesecake.png',
  'https://picsum.photos/400/300?random=12': 'craft_ipa_beer.png'
};

data.forEach(item => {
  if (mapping[item.image]) {
    item.image = mapping[item.image];
  }
});

fs.writeFileSync(file, JSON.stringify(data, null, 2));
