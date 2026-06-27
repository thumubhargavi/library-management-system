const { validationResult } = require("express-validator");
const Book = require("../models/Book");
const Borrow = require("../models/Borrow");

// @desc    Add a new book
// @route   POST /api/books
const addBook = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const { title, author, isbn, category, quantity, availableQuantity } =
      req.body;

    // Check duplicate ISBN
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({
        success: false,
        message: "A book with this ISBN already exists.",
      });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      quantity,
      availableQuantity,
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully.",
      book,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all books with pagination, search, and category filter
// @route   GET /api/books
const getAllBooks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { author: { $regex: req.query.search, $options: "i" } },
      ];
    }

    if (req.query.category) {
      filter.category = { $regex: req.query.category, $options: "i" };
    }

    const totalBooks = await Book.countDocuments(filter);
    const books = await Book.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: totalBooks,
      page,
      pages: Math.ceil(totalBooks / limit),
      books,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    res.status(200).json({
      success: true,
      book,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
const updateBook = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    // If quantity is being updated, make sure it's not less than borrowed copies
    if (req.body.quantity !== undefined) {
      const borrowedCopies = book.quantity - book.availableQuantity;
      if (parseInt(req.body.quantity) < borrowedCopies) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce quantity below currently borrowed copies (${borrowedCopies}).`,
        });
      }

      // Recalculate availableQuantity if quantity changes
      if (req.body.availableQuantity === undefined) {
        const quantityDiff = parseInt(req.body.quantity) - book.quantity;
        req.body.availableQuantity = book.availableQuantity + quantityDiff;
      }
    }

    // If both are provided, validate availableQuantity <= quantity
    const finalQuantity =
      req.body.quantity !== undefined ? parseInt(req.body.quantity) : book.quantity;
    const finalAvailable =
      req.body.availableQuantity !== undefined
        ? parseInt(req.body.availableQuantity)
        : book.availableQuantity;

    if (finalAvailable > finalQuantity) {
      return res.status(400).json({
        success: false,
        message: "Available quantity cannot be greater than total quantity.",
      });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Book updated successfully.",
      book: updatedBook,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    // Check if any copies are currently borrowed
    const activeBorrows = await Borrow.findOne({
      bookId: req.params.id,
      status: "borrowed",
    });

    if (activeBorrows) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a book that has active borrows.",
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Book deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Borrow a book
// @route   POST /api/books/:id/borrow
const borrowBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    // Check availability
    if (book.availableQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "This book is currently unavailable.",
      });
    }

    // Check if member already has this book borrowed
    const alreadyBorrowed = await Borrow.findOne({
      memberId: req.user._id,
      bookId: req.params.id,
      status: "borrowed",
    });

    if (alreadyBorrowed) {
      return res.status(400).json({
        success: false,
        message: "You have already borrowed this book. Please return it first.",
      });
    }

    // Create borrow record
    const borrow = await Borrow.create({
      memberId: req.user._id,
      bookId: req.params.id,
      borrowDate: new Date(),
    });

    // Decrease available quantity
    await Book.findByIdAndUpdate(req.params.id, {
      $inc: { availableQuantity: -1 },
    });

    res.status(201).json({
      success: true,
      message: "Book borrowed successfully.",
      borrow,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Return a book
// @route   POST /api/books/:id/return
const returnBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    // Find active borrow record for this member and book
    const borrowRecord = await Borrow.findOne({
      memberId: req.user._id,
      bookId: req.params.id,
      status: "borrowed",
    });

    if (!borrowRecord) {
      return res.status(400).json({
        success: false,
        message: "No active borrow record found for this book.",
      });
    }

    // Update borrow record
    borrowRecord.status = "returned";
    borrowRecord.returnDate = new Date();
    await borrowRecord.save();

    // Increase available quantity
    await Book.findByIdAndUpdate(req.params.id, {
      $inc: { availableQuantity: 1 },
    });

    res.status(200).json({
      success: true,
      message: "Book returned successfully.",
      borrow: borrowRecord,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
};