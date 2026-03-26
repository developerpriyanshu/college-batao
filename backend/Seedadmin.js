require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const connectDB = require('./config/db');

const seedAdmin = async () => {
    try {
        await connectDB();

        const email = 'dhananjay072007@gmail.com';
        const existing = await Admin.findOne({ email });

        if (existing) {
            console.log('⚠️  Admin already exists:', email);
            process.exit(0);
        }

        await Admin.create({
            name: 'Dhananjay',
            email,
            password: 'Nikhil@0001',
        });

        console.log('✅ Admin created successfully!');
        console.log('   Email   :', email);
        console.log('   Password: Nikhil@0001');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        process.exit(1);
    }
};

seedAdmin();