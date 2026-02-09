# ER Diagram

```mermaid
erDiagram
    User ||--o{ Transaction : borrows
    Book ||--o{ Transaction : is_borrowed_in

    User {
        ObjectId _id PK
        string username
        string email
        string password
        string role
        string profileImage
    }

    Book {
        ObjectId _id PK
        string title
        string author
        string description
        string category
        string status
        string image
    }

    Transaction {
        ObjectId _id PK
        ObjectId user FK
        ObjectId book FK
        Date borrowDate
        Date returnDate
        string status
    }
```
