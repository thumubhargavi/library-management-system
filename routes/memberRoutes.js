const express = require("express");
const router = express.Router();
const {
  getAllMembers,
  deleteMember,
  getMyBorrowedBooks,
} = require("../controllers/memberController");
const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { validateObjectId } = require("../validators/bookValidator");

/**
 * @swagger
 * tags:
 *   name: Members
 *   description: Member management endpoints
 */

/**
 * @swagger
 * /api/members:
 *   get:
 *     summary: Get all members (Librarian only)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all members
 *       403:
 *         description: Access denied
 */
router.get("/", protect, allowRoles("librarian"), getAllMembers);

/**
 * @swagger
 * /api/members/me/books:
 *   get:
 *     summary: Get my borrowed books (Member only)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of borrowed books for logged-in member
 *       403:
 *         description: Access denied
 */
router.get("/me/books", protect, allowRoles("member"), getMyBorrowedBooks);

/**
 * @swagger
 * /api/members/{id}:
 *   delete:
 *     summary: Delete a member (Librarian only)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Member ID
 *     responses:
 *       200:
 *         description: Member deleted successfully
 *       400:
 *         description: Member has active borrows
 *       404:
 *         description: Member not found
 */
router.delete(
  "/:id",
  protect,
  allowRoles("librarian"),
  validateObjectId("id"),
  deleteMember
);

module.exports = router;