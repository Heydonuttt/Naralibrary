const express = require('express');
const Book = require('../models/Book');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/books
// @desc    Get all books
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { status, category } = req.query;
        let query = {};
        if (status) query.status = status;
        if (category) query.category = category;

        const books = await Book.find(query).sort({ createdAt: -1 });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/books/:id
// @desc    Get single book
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'ไม่พบหนังสือ' });
        res.json(book);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/books
// @desc    Add new book
// @access  Private/Admin
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
    try {
        const { title, author, description, category } = req.body;
        const book = await Book.create({
            title,
            author,
            description,
            category,
            image: req.file ? `/uploads/${req.file.filename}` : ''
        });
        res.status(201).json(book);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   PUT /api/books/:id
// @desc    Update book
// @access  Private/Admin
router.put('/:id', protect, admin, upload.single('image'), async (req, res) => {
    try {
        let book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'ไม่พบหนังสือ' });

        const fieldsToUpdate = ['title', 'author', 'description', 'category', 'status'];
        fieldsToUpdate.forEach(field => {
            if (req.body[field] !== undefined) book[field] = req.body[field];
        });

        if (req.file) {
            book.image = `/uploads/${req.file.filename}`;
        }

        await book.save();
        res.json(book);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   DELETE /api/books/:id
// @desc    Delete book
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'ไม่พบหนังสือ' });
        await book.deleteOne();
        res.json({ message: 'ลบหนังสือเรียบร้อยแล้ว' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
