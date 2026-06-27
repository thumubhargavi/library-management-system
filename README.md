# Library Management System

A RESTful backend API for managing books, members, and borrowing activities in a library. Built with Node.js, Express, and MongoDB.

---

## Features

- JWT-based authentication
- Role-based access control (Librarian / Member)
- Book management (add, update, delete, search, filter, paginate)
- Member management
- Borrow and return books
- Input validation with express-validator
- Centralized error handling
- Swagger API documentation

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Authentication:** JSON Web Token (JWT)
- **Password Hashing:** bcryptjs
- **Validation:** express-validator
- **Docs:** Swagger (swagger-jsdoc + swagger-ui-express)

---

## Project Structure

```
library-management-system/
│
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── bookController.js
│   └── memberController.js
├── docs/
│   └── swagger.js
├── middleware/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── User.js
│   ├── Book.js
│   └── Borrow.js
├── routes/
│   ├── authRoutes.js
│   ├── bookRoutes.js
│   └── memberRoutes.js
├── utils/
│   └── generateToken.js
├── validators/
│   ├── authValidator.js
│   └── bookValidator.js
├── .env
├── .gitignore
├── package.json
├── seedLibrarian.js
├── server.js
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/library-management-system.git
cd library-management-system

# Install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/library_db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
```

> For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

### Seed the Librarian Account

Before running the app, create the default librarian account:

```bash
npm run seed
```

This creates:
- **Email:** librarian@library.com
- **Password:** admin123

### Run the App

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`  
Swagger docs at: `http://localhost:5000/api-docs`

---

## API Endpoints

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register a new member |
| POST | /api/auth/login | Public | Login and get JWT token |

### Books

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/books | Librarian | Add a new book |
| GET | /api/books | Authenticated | Get all books |
| GET | /api/books/:id | Authenticated | Get book by ID |
| PUT | /api/books/:id | Librarian | Update a book |
| DELETE | /api/books/:id | Librarian | Delete a book |
| POST | /api/books/:id/borrow | Member | Borrow a book |
| POST | /api/books/:id/return | Member | Return a book |

### Members

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/members | Librarian | Get all members |
| DELETE | /api/members/:id | Librarian | Delete a member |
| GET | /api/members/me/books | Member | Get my borrowed books |

---

## Query Parameters (GET /api/books)

| Param | Type | Description |
|-------|------|-------------|
| page | integer | Page number (default: 1) |
| limit | integer | Results per page (default: 10) |
| search | string | Search by title or author |
| category | string | Filter by category |

Example:
```
GET /api/books?page=1&limit=5&search=javascript&category=programming
```

---

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Get the token by calling `/api/auth/login` or `/api/auth/register`.

---

## Business Rules

1. Users can only register as **members** — librarian accounts are seeded manually
2. Duplicate emails are not allowed
3. Duplicate ISBNs are not allowed
4. A member **cannot borrow the same book twice** without returning it first
5. Borrowing fails if `availableQuantity` is 0
6. Returning a book increases `availableQuantity` by 1
7. A librarian **cannot reduce book quantity** below the number of currently borrowed copies
8. A book with active borrows **cannot be deleted**
9. A member with active borrows **cannot be deleted**
10. Librarians cannot borrow or return books
11. Members cannot add, update, or delete books

---

## Error Response Format

All error responses follow this structure:

```json
{
  "success": false,
  "message": "Descriptive error message here."
}
```

## Success Response Format

```json
{
  "success": true,
  "message": "Action completed successfully.",
  "data": {}
}
```

---

## Deployment

This project can be deployed on **Render**, **Railway**, or **Cyclic**.

### Steps (using Render as example)

1. Push your code to GitHub
2. Go to [render.com](https://render.com) and create a new Web Service
3. Connect your GitHub repository
4. Set the following:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables in the Render dashboard:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
   - `PORT`
6. Deploy

> Make sure your MongoDB Atlas cluster allows connections from all IPs (`0.0.0.0/0`) for cloud deployment.

---

## API Documentation

Interactive Swagger docs are available at:

```
http://localhost:5000/api-docs
```

After deployment:

```
https://your-deployment-url.com/api-docs
```

---

## Notes

- Do not commit your `.env` file
- The `.gitignore` already excludes `node_modules/` and `.env`
- Run `npm run seed` only once (it skips if librarian already exists)