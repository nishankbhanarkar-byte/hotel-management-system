const fs = require('fs');
const file = 'd:/hotel/hotel/server/data/menu.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

data.forEach(item => {
  if (item.image && item.image.endsWith('.png') && !item.image.endsWith('_v2.png')) {
    item.image = item.image.replace('.png', '_v2.png');
  }
});

fs.writeFileSync(file, JSON.stringify(data, null, 2));
