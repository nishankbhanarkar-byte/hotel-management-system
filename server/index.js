require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const helmet = require('helmet'); // security headers
const morgan = require('morgan'); // HTTP request logger
const rateLimit = require('express-rate-limit'); // rate limiting

// Rate limiter: max 100 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please try again later.' }
});

const app = express();
// Apply security and logging middlewares
app.use(helmet());
app.use(morgan('combined'));
// Apply rate limiting to all API routes
app.use('/api/', apiLimiter);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '1d' }));

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    console.log('MongoDB Connected');
  } catch (err) {
    console.log('Local MongoDB not found. Starting In-Memory MongoDB for demonstration...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('In-Memory MongoDB Connected successfully at', mongoUri);
      
      // Auto-seed users on in-memory db
      try {
        const User = require('./models/User');
        const MenuItem = require('./models/MenuItem');
        
        // Only seed if collection is empty
        const menuCount = await MenuItem.countDocuments();
        if (menuCount === 0) {
          await User.create([
            { name: 'Admin User', email: 'admin@hotel.com', password: 'admin123', role: 'Admin' },
            { name: 'Waiter User', email: 'waiter@hotel.com', password: 'waiter123', role: 'Waiter' },
            { name: 'Chef User', email: 'chef@hotel.com', password: 'chef123', role: 'Chef' }
          ]);
          console.log('Seeded Admin, Waiter, and Chef accounts.');

          await MenuItem.create(require('./seedData.js'));
          console.log('Seeded Indian and American Menu Items.');

          const Table = require('./models/Table');
          await Table.create([
            { tableNumber: 1, capacity: 2 },
            { tableNumber: 2, capacity: 2 },
          { tableNumber: 3, capacity: 4 },
          { tableNumber: 4, capacity: 4 },
          { tableNumber: 5, capacity: 6 },
          { tableNumber: 6, capacity: 6 },
          { tableNumber: 7, capacity: 4 },
          { tableNumber: 8, capacity: 2 }
          ]);
          console.log('Seeded 8 restaurant tables.');
        }
        // If there is a persisted JSON backup, load it into the in-memory DB so images/files survive restarts
        const fs = require('fs');
        const path = require('path');
        const dataPath = path.join(__dirname, 'data', 'menu.json');
        if (fs.existsSync(dataPath)) {
          try {
            const raw = fs.readFileSync(dataPath, 'utf8');
            const persisted = JSON.parse(raw);
            if (Array.isArray(persisted) && persisted.length > 0) {
              // Only insert items if collection is empty to avoid duplicates
              const existing = await MenuItem.countDocuments();
              if (existing === 0) {
                await MenuItem.create(persisted.map(item => ({
                  name: item.name,
                  description: item.description,
                  price: item.price,
                  category: item.category,
                  image: item.image,
                  isAvailable: item.isAvailable
                })));
                console.log('Loaded persisted menu items from data/menu.json into in-memory DB');
              }
            }
          } catch (e) {
            console.warn('Failed to load persisted menu.json:', e.message);
          }
        }
      } catch (e) {
        console.log('Seeding error:', e.message);
      }
    } catch (memErr) {
      console.error('Failed to start In-Memory MongoDB:', memErr);
    }
  }
};
connectDB();

// Socket.io context
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/tables', require('./routes/tableRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));

// Socket handlers
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// SPA Catch-all Route
// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// SPA Catch‑all Route (serve React app)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global error handler (must be after all routes)
app.use((err, req, res, next) => {
  console.error('Unexpected error:', err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
const shutdown = () => {
  console.log('Shutting down server...');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
