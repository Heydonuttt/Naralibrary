# Database Documentation

## ER Diagram (Conceptual)
```mermaid
erDiagram
    USER ||--o{ TRANSACTION : "makes"
    BOOK ||--o{ TRANSACTION : "belongs to"

    USER {
        ObjectId id
        string username
        string email
        string password
        string role
        string profileImage
    }

    BOOK {
        ObjectId id
        string title
        string author
        string description
        string category
        string status
        string image
    }

    TRANSACTION {
        ObjectId id
        ObjectId user
        ObjectId book
        date borrowDate
        date returnDate
        date dueDate
        string status
    }
```

## Data Dictionary

### Collection: Users
| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `username` | String | Unique username |
| `email` | String | Unique email |
| `password` | String | Hashed password |
| `role` | String | 'user' or 'admin' |
| `profileImage`| String | Path to profile image |

### Collection: Books
| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `title` | String | Book title |
| `author` | String | Author name |
| `category` | String | e.g. 'fiction', 'education' |
| `status` | String | 'available' or 'borrowed' |
| `image` | String | Path to book cover image |

### Collection: Transactions
| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `user` | ObjectId | Ref: Users |
| `book` | ObjectId | Ref: Books |
| `borrowDate` | Date | Date borrowed |
| `dueDate` | Date | Targeted return date |
| `returnDate` | Date | Actual return date |
| `status` | String | 'borrowed' or 'returned' |
