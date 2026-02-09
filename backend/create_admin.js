const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'naralibrary'
        });
        console.log('MongoDB Connected to naralibrary');

        const adminEmail = 'admin@naralibrary.com';
        const adminPassword = 'admin12345'; // รหัสผ่านต้อง > 6 ตัวอักษร

        // Delete existing admin to be 100% sure about the password hashing and role
        await User.deleteMany({
            $or: [{ email: adminEmail }, { username: 'Admin' }]
        });

        console.log('Existing admin accounts cleared.');

        const user = await User.create({
            username: 'Admin',
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });
        console.log('Admin user created successfully.');

        console.log('-----------------------------------');
        console.log('Admin Credentials:');
        console.log('Email: ' + adminEmail);
        console.log('Password: ' + adminPassword);
        console.log('-----------------------------------');

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

createAdmin();
