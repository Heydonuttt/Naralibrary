const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

describe('Transaction Model Test', () => {
    it('should validate valid transaction data', async () => {
        const trans = new Transaction({
            user: new mongoose.Types.ObjectId(),
            book: new mongoose.Types.ObjectId(),
            status: 'borrowed'
        });
        const err = trans.validateSync();
        expect(err).toBeUndefined();
    });

    it('should fail if user is missing', async () => {
        const trans = new Transaction({
            book: new mongoose.Types.ObjectId(),
            status: 'borrowed'
        });
        let err;
        try {
            await trans.validate();
        } catch (e) {
            err = e;
        }
        expect(err.errors.user).toBeDefined();
    });

    it('should fail if status is invalid', async () => {
        const trans = new Transaction({
            user: new mongoose.Types.ObjectId(),
            book: new mongoose.Types.ObjectId(),
            status: 'lost'
        });
        let err;
        try {
            await trans.validate();
        } catch (e) {
            err = e;
        }
        expect(err.errors.status).toBeDefined();
    });
});
