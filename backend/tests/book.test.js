const mongoose = require('mongoose');
const Book = require('../models/Book');

describe('Book Model Test', () => {

    // Connect to in-memory DB or Mock? 
    // For simple unit test without DB connection, we can test validation errors.

    it('should create & save book successfully with valid data', async () => {
        const validBook = new Book({
            title: 'Test Book',
            author: 'Test Author',
            category: 'fiction',
            status: 'available'
        });
        const err = validBook.validateSync();
        expect(err).toBeUndefined();
    });

    it('should fail to create book without required fields', async () => {
        const bookWithoutRequiredField = new Book({ status: 'available' });
        let err;
        try {
            const savedBook = await bookWithoutRequiredField.validate();
            err = savedBook;
        } catch (error) {
            err = error;
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
        expect(err.errors.title).toBeDefined();
        expect(err.errors.author).toBeDefined();
    });

    it('should fail if status is invalid', async () => {
        const bookInvalidStatus = new Book({
            title: 'Test',
            author: 'Test',
            category: 'fiction',
            status: 'unknown'
        });
        let err;
        try {
            await bookInvalidStatus.validate();
        } catch (error) {
            err = error;
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
        expect(err.errors.status).toBeDefined();
    });
});
