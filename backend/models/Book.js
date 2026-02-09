const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'กรุณากรอกชื่อหนังสือ'],
        trim: true
    },
    author: {
        type: String,
        required: [true, 'กรุณากรอกชื่อผู้แต่ง'],
        trim: true
    },
    description: {
        type: String
    },
    category: {
        type: String,
        required: [true, 'กรุณาระบุหมวดหมู่']
    },
    status: {
        type: String,
        enum: ['available', 'borrowed'],
        default: 'available'
    },
    image: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);
