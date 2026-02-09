# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

### Register
- **URL**: `/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "username": "user1",
    "email": "user1@example.com",
    "password": "password123"
  }
  ```
- **Response**: User object + Token

### Login
- **URL**: `/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "user1@example.com",
    "password": "password123"
  }
  ```
- **Response**: User object + Token

## Books (รายการหนังสือ)

### Get All Books
- **URL**: `/books`
- **Method**: `GET`
- **Query Params**:
  - `category`: Filter by category
  - `status`: 'available' | 'borrowed'
- **Response**: Array of Books

### Get Book Detail
- **URL**: `/books/:id`
- **Method**: `GET`
- **Response**: Book object

### Add Book (Admin)
- **URL**: `/books`
- **Method**: `POST` (Multipart/form-data)
- **Body**: `title`, `author`, `description`, `category`, `image` (file)
- **Headers**: `Authorization: Bearer <token>`

### Update Book (Admin)
- **URL**: `/books/:id`
- **Method**: `PUT`
- **Headers**: `Authorization: Bearer <token>`

### Delete Book (Admin)
- **URL**: `/books/:id`
- **Method**: `DELETE`
- **Headers**: `Authorization: Bearer <token>`

## Transactions (การยืม-คืน)

### Borrow Book
- **URL**: `/transactions/borrow`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "bookId": "BOOK_ID"
  }
  ```

### Return Book
- **URL**: `/transactions/return/:id`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <token>`
- **Params**: `id` (Transaction ID)

### Get My History
- **URL**: `/transactions/history`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>`

### Admin Dashboard
- **URL**: `/transactions/dashboard`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token>`
