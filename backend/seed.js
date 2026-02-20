require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Task = require('./src/models/Task');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    
    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('Cleared existing data');

   
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: 'Admin123',
      role: 'admin',
      isActive: true,
    });
    console.log('✅ Admin created: admin@demo.com / Admin123');

    const user = await User.create({
      name: 'Regular User',
      email: 'user@demo.com',
      password: 'User1234',
      role: 'user',
      isActive: true,
    });
    console.log('✅ User created: user@demo.com / User1234');

  
    await Task.create([
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment',
        status: 'in-progress',
        priority: 'high',
        tags: ['devops', 'automation'],
        owner: admin._id,
      },
      {
        title: 'Review security audit',
        description: 'Review the latest security audit report and address findings',
        status: 'pending',
        priority: 'high',
        tags: ['security'],
        owner: admin._id,
      },
      {
        title: 'Update API documentation',
        description: 'Update Postman collection with new endpoints',
        status: 'completed',
        priority: 'medium',
        tags: ['docs', 'api'],
        owner: admin._id,
      },
    ]);

    
    await Task.create([
      {
        title: 'Complete project proposal',
        description: 'Write up the Q1 project proposal document',
        status: 'in-progress',
        priority: 'high',
        tags: ['writing', 'planning'],
        owner: user._id,
      },
      {
        title: 'Learn React hooks',
        description: 'Study useState, useEffect, useContext, and custom hooks',
        status: 'pending',
        priority: 'medium',
        tags: ['learning', 'react'],
        owner: user._id,
      },
      {
        title: 'Fix login bug',
        description: 'Investigate and fix the login timeout issue',
        status: 'completed',
        priority: 'high',
        tags: ['bug', 'auth'],
        owner: user._id,
      },
      {
        title: 'Write unit tests',
        description: 'Add tests for the auth module',
        status: 'cancelled',
        priority: 'low',
        tags: ['testing'],
        owner: user._id,
      },
    ]);

    console.log('✅ Sample tasks created');
    console.log('\n🎉 Seed complete!');
    console.log('\nDemo Credentials:');
    console.log('  Admin: admin@demo.com / Admin123');
    console.log('  User:  user@demo.com / User1234');
  } catch (err) {
    console.error('Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
