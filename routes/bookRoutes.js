const express = require("express");
const router = express.Router();
const {
  addBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
} = require("../controllers/bookController");
const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { addBookValidator, updateBookValidator, validateObjectId } = require("../validators/bookValidator");

/**
 * @swagger
 * tags:
 *   name: Books
 *   description: Book management and borrowing endpoints
 */

/**
 * @swagger
 * /api/books:
 *   post:
 *     summary: Add a new book (Librarian only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - author
 *               - isbn
 *               - category
 *               - quantity
 *               - availableQuantity
 *             properties:
 *               title:
 *                 type: string
 *                 example: The Pragmatic Programmer
 *               author:
 *                 type: string
 *                 example: Andrew Hunt
 *               isbn:
 *                 type: string
 *                 example: 978-0201616224
 *               category:
 *                 type: string
 *                 example: Programming
 *               quantity:
 *                 type: integer
 *                 example: 5
 *               availableQuantity:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       201:
 *         description: Book added successfully
 *       400:
 *         description: Validation error or duplicate ISBN
 *       403:
 *         description: Access denied
 */
router.post("/", protect, allowRoles("librarian"), addBookValidator, addBook);

/**
 * @swagger
 * /api/books:
 *   get:
 *     summary: Get all books with optional search, filter, and pagination
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Results per page (default 10)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by title or author
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *     responses:
 *       200:
 *         description: List of books
 */
router.get("/", protect, getAllBooks);

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     summary: Get a single book by ID
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Book ID
 *     responses:
 *       200:
 *         description: Book details
 *       404:
 *         description: Book not found
 */
router.get("/:id", protect, validateObjectId("id"), getBookById);

/**
 * @swagger
 * /api/books/{id}:
 *   put:
 *     summary: Update a book (Librarian only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Book ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               author:
 *                 type: string
 *               category:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               availableQuantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Book updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Book not found
 */
router.put(
  "/:id",
  protect,
  allowRoles("librarian"),
  validateObjectId("id"),
  updateBookValidator,
  updateBook
);

/**
 * @swagger
 * /api/books/{id}:
 *   delete:
 *     summary: Delete a book (Librarian only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Book ID
 *     responses:
 *       200:
 *         description: Book deleted successfully
 *       400:
 *         description: Book has active borrows
 *       404:
 *         description: Book not found
 */
router.delete(
  "/:id",
  protect,
  allowRoles("librarian"),
  validateObjectId("id"),
  deleteBook
);

/**
 * @swagger
 * /api/books/{id}/borrow:
 *   post:
 *     summary: Borrow a book (Member only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Book ID
 *     responses:
 *       201:
 *         description: Book borrowed successfully
 *       400:
 *         description: Book unavailable or already borrowed
 *       404:
 *         description: Book not found
 */
router.post(
  "/:id/borrow",
  protect,
  allowRoles("member"),
  validateObjectId("id"),
  borrowBook
);

/**
 * @swagger
 * /api/books/{id}/return:
 *   post:
 *     summary: Return a borrowed book (Member only)
 *     tags: [Books]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Book ID
 *     responses:
 *       200:
 *         description: Book returned successfully
 *       400:
 *         description: No active borrow record found
 *       404:
 *         description: Book not found
 */
router.post(
  "/:id/return",
  protect,
  allowRoles("member"),
  validateObjectId("id"),
  returnBook
);

module.exports = router;