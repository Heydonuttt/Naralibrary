const mongoose = require('mongoose');
const User = require('../models/User');

describe('User Model Test', () => {
    it('should validate valid user data', async () => {
        const user = new User({
            username: 'tester',
            email: 'test@example.com',
            password: 'password123'
        });
        const err = user.validateSync();
        expect(err).toBeUndefined();
    });

    it('should fail if email is invalid', async () => {
        const user = new User({
            username: 'tester',
            email: 'invalid-email',
            password: 'password123'
        });
        let err;
        try {
            await user.validate();
        } catch (e) {
            err = e;
        }
        expect(err.errors.email).toBeDefined();
    });

    it('should fail if password is too short', async () => {
        const user = new User({
            username: 'tester',
            email: 'test@example.com',
            password: '123'
        });
        let err;
        try {
            await user.validate();
        } catch (e) {
            err = e;
        }
        expect(err.errors.password).toBeDefined();
    });
});
