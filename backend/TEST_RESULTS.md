# Unit Test Results

## Summary
- **Test Suites:** 3 passed, 3 total
- **Tests:** 9 passed, 9 total
- **Snapshots:** 0 total
- **Time:** 3.238 s

## Detailed Results

### User Model Tests (`tests/user.test.js`)
- [PASS] should validate valid user data
- [PASS] should fail if email is invalid
- [PASS] should fail if password is too short

### Book Model Tests (`tests/book.test.js`)
- [PASS] should create & save book successfully with valid data
- [PASS] should fail to create book without required fields
- [PASS] should fail if status is invalid

### Transaction Model Tests (`tests/transaction.test.js`)
- [PASS] should validate valid transaction data
- [PASS] should fail if user is missing
- [PASS] should fail if status is invalid
