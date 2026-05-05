const MenuItem = require('../models/MenuItem');
const fs = require('fs');
const path = require('path');
const dataDir = path.join(__dirname, '..', 'data');
const dataPath = path.join(dataDir, 'menu.json');

function persistMenuToFile() {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    MenuItem.find().lean().then(all => {
      fs.writeFileSync(dataPath, JSON.stringify(all, null, 2), 'utf8');
    }).catch(e => console.warn('Failed to persist menu:', e.message));
  } catch (e) {
    console.warn('Failed to persist menu to file:', e.message);
  }
}

exports.getMenu = async (req, res) => {
  try {
    const menuItems = await MenuItem.find();
    res.status(200).json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, isAvailable } = req.body;
    const image = req.file ? req.file.filename : null;
    const menuItem = await MenuItem.create({
      name, description, price, category, isAvailable, image
    });
    // persist to disk so uploads + menu survive restarts when using in-memory DB
    persistMenuToFile();
    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, isAvailable } = req.body;
    const updateData = { name, description, price, category, isAvailable };
    if (req.file) updateData.image = req.file.filename;
    
    const menuItem = await MenuItem.findByIdAndUpdate(req.params.id, updateData, { returnDocument: 'after' });
    persistMenuToFile();
    res.json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteMenuItem = async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    persistMenuToFile();
    res.status(200).json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPublicMenu = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ isAvailable: true });
    res.status(200).json(menuItems);
  } catch (error) {
    res.status(500).json({ message: 'Error getting public menu', error: error.message });
  }
};