const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Product = require('./models/Product');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

const sampleProducts = [
  { name: 'Wireless Noise-Cancelling Headphones', price: 299.99, category: 'Electronics', imageURL: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', description: 'Premium wireless headphones with active noise cancellation and 30-hour battery life.', stock: 25 },
  { name: 'Slim Fit Chino Pants', price: 59.99, category: 'Clothing', imageURL: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400', description: 'Classic slim-fit chinos made from comfortable stretch cotton blend.', stock: 80 },
  { name: 'JavaScript: The Definitive Guide', price: 45.00, category: 'Books', imageURL: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', description: 'Comprehensive guide to JavaScript for both beginner and advanced developers.', stock: 15 },
  { name: 'Mechanical Gaming Keyboard', price: 149.99, category: 'Electronics', imageURL: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400', description: 'RGB mechanical keyboard with tactile switches, N-key rollover, and USB passthrough.', stock: 40 },
  { name: 'Yoga Mat Premium', price: 39.99, category: 'Sports', imageURL: 'https://images.unsplash.com/photo-1601925228215-7e4eae0c7e4b?w=400', description: 'Non-slip eco-friendly yoga mat with alignment lines and carrying strap.', stock: 60 },
  { name: 'Smart Home Security Camera', price: 89.99, category: 'Electronics', imageURL: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=400', description: '1080p HD security camera with night vision, motion detection and two-way audio.', stock: 35 },
  { name: 'Portable Bluetooth Speaker', price: 79.99, category: 'Electronics', imageURL: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', description: 'Waterproof portable speaker with 360° surround sound and 12-hour playtime.', stock: 50 },
  { name: 'Indoor Plant Set (3 plants)', price: 34.99, category: 'Home & Garden', imageURL: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=400', description: 'Beautiful set of three easy-care indoor plants perfect for home or office.', stock: 20 },
  { name: 'Running Shoes – Men\'s', price: 119.99, category: 'Sports', imageURL: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', description: 'Lightweight mesh running shoes with cushioned insole and breathable upper.', stock: 45 },
  { name: 'Organic Green Tea (100 bags)', price: 18.99, category: 'Food', imageURL: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', description: 'Premium Japanese organic green tea, rich in antioxidants and delicately flavored.', stock: 100 },
  { name: 'Wooden Building Blocks Set', price: 29.99, category: 'Toys', imageURL: 'https://images.unsplash.com/photo-1558060370-d644485927b6?w=400', description: 'Educational wooden building blocks set with 50 colorful pieces for ages 2+.', stock: 30 },
  { name: 'Ergonomic Office Chair', price: 349.00, category: 'Home & Garden', imageURL: 'https://images.unsplash.com/photo-1590725121839-892b458a74fe?w=400', description: 'Fully adjustable ergonomic chair with lumbar support, armrests, and breathable mesh back.', stock: 10 },
];

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });

    // Create regular user
    await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'user123',
      role: 'user',
    });

    console.log('👤 Users created');

    // Create products
    await Product.insertMany(
      sampleProducts.map((p) => ({ ...p, createdBy: adminUser._id }))
    );

    console.log(`📦 ${sampleProducts.length} products seeded`);
    console.log('\n🎉 Database seeded successfully!');
    console.log('  Admin → admin@example.com / admin123');
    console.log('  User  → user@example.com  / user123');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
