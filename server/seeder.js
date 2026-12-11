import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGODB_URI);

const seedAdmin = async () => {
  try {
    console.log('🌱 Seeding admin user...');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@example.com' });
    
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists!');
      console.log('📧 Email: admin@example.com');
      console.log('🔑 Password: admin123');
      process.exit();
    }
    
    // Create admin user (password will be hashed by the model pre-save middleware)
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123', // Will be hashed automatically by the model
      role: 'admin',
      isActive: true,
    });
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: admin123');
    console.log('👤 Role: admin');
    
    process.exit();
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
};

// Run seeder
seedAdmin();