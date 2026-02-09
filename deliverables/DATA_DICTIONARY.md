# Data Dictionary

## Collection: users
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Unique Identifier |
| username | String | Username (Unique) |
| email | String | Email (Unique) |
| password | String | Hashed Password |
| role | String | 'user' or 'admin' |
| profileImage | String | URL to profile image |
| createdAt | Date | Register Date |

## Collection: books
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Unique Identifier |
| title | String | Book Title |
| author | String | Author Name |
| description | String | Short synopsis |
| category | String | Genre (fiction, cartoon, etc.) |
| status | String | 'available' or 'borrowed' |
| image | String | URL to cover image |
| createdAt | Date | Date Added |

## Collection: transactions
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Unique Identifier |
| user | ObjectId (Ref: User) | Borrower |
| book | ObjectId (Ref: Book) | Borrowed Book |
| borrowDate | Date | Date of borrowing |
| returnDate | Date | Date of return (if returned) |
| status | String | 'borrowed' or 'returned' |
