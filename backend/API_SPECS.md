# BookBookshop API Documentation

## Authentication
### Register
- **Endpoint:** `/api/auth/register`
- **Method:** `POST`
- **Body:** `{ "username": "...", "email": "...", "password": "..." }`
- **Response:** User data + JWT Token

### Login
- **Endpoint:** `/api/auth/login`
- **Method:** `POST`
- **Body:** `{ "email": "...", "password": "..." }`
- **Response:** User data + JWT Token

### Get Members (Admin)
- **Endpoint:** `/api/auth/users`
- **Method:** `GET`
- **Access:** Private/Admin
- **Response:** List of all users in the system

---

## Books
### Get All Books
- **Endpoint:** `/api/books`
- **Method:** `GET`
- **Params:** `category`, `status`
- **Response:** List of books

### Add Book (Admin)
- **Endpoint:** `/api/books`
- **Method:** `POST`
- **Access:** Private/Admin
- **Body:** Multipart/FormData (title, author, description, category, image)

### Update Book (Admin)
- **Endpoint:** `/api/books/:id`
- **Method:** `PUT`
- **Access:** Private/Admin

### Delete Book (Admin)
- **Endpoint:** `/api/books/:id`
- **Method:** `DELETE`
- **Access:** Private/Admin

---

## Transactions
### Borrow Book
- **Endpoint:** `/api/transactions/borrow`
- **Method:** `POST`
- **Body:** `{ "bookId": "...", "borrowDays": 7 }`

### Return Book
- **Endpoint:** `/api/transactions/return/:transactionId`
- **Method:** `POST`

### Borrowing History
- **Endpoint:** `/api/transactions/history`
- **Method:** `GET`

### Admin Dashboard
- **Endpoint:** `/api/transactions/dashboard`
- **Method:** `GET`
- **Access:** Private/Admin
- **Response:** List of all current borrowings with user details
