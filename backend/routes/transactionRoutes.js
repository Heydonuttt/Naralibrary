const express = require('express');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/transactions/history
// @desc    Get user borrowing history
// @access  Private
router.get('/history', protect, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user.id })
            .populate('book')
            .sort({ borrowDate: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/transactions/dashboard
// @desc    Get all current borrowings (Admin)
// @access  Private/Admin
router.get('/dashboard', protect, admin, async (req, res) => {
    try {
        const transactions = await Transaction.find({ status: 'borrowed' })
            .populate('book')
            .populate('user', 'username email');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/transactions/borrow
// @desc    Borrow a book
// @access  Private
router.post('/borrow', protect, async (req, res) => {
    try {
        const { bookId, borrowDays } = req.body;
        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({ message: 'ไม่พบหนังสือ' });
        }
        if (book.status !== 'available') {
            return res.status(400).json({ message: 'หนังสือถูกยืมไปแล้ว' });
        }

        const days = parseInt(borrowDays) || 7; // Default 7 days
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + days);

        const transaction = await Transaction.create({
            user: req.user.id,
            book: bookId,
            dueDate: dueDate
        });

        book.status = 'borrowed';
        await book.save();

        res.status(201).json(transaction);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   POST /api/transactions/return/:id
// @desc    Return a book (ID is transaction ID or Book ID? Let's use Transaction ID for precision, or search active transaction for book)
// Let's assume passed ID is Transaction ID for now, or we can look up by Book ID if convenient for Frontend.
// Requirement says "Return: Action to return".
// Let's support passing Transaction ID.
router.post('/return/:id', protect, async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id).populate('book');
        if (!transaction) {
            return res.status(404).json({ message: 'ไม่พบรายการยืมนี้' });
        }

        // Check if user owns this transaction or is admin
        if (transaction.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'ไม่มีสิทธิ์คืนหนังสือนี้' });
        }

        if (transaction.status === 'returned') {
            return res.status(400).json({ message: 'หนังสือเล่มนี้ถูกคืนแล้ว' });
        }

        transaction.returnDate = Date.now();
        transaction.status = 'returned';
        await transaction.save();

        const book = await Book.findById(transaction.book._id);
        if (book) {
            book.status = 'available';
            await book.save();
        }

        res.json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
