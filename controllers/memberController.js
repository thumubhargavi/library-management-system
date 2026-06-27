const User = require("../models/User");
const Borrow = require("../models/Borrow");

// @desc    Get all members
// @route   GET /api/members
const getAllMembers = async (req, res, next) => {
  try {
    const members = await User.find({ role: "member" }).select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: members.length,
      members,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a member
// @route   DELETE /api/members/:id
const deleteMember = async (req, res, next) => {
  try {
    const member = await User.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // Make sure we're not deleting a librarian
    if (member.role === "librarian") {
      return res.status(403).json({
        success: false,
        message: "Librarian accounts cannot be deleted through this route.",
      });
    }

    // Check if member has any active borrows
    const activeBorrows = await Borrow.findOne({
      memberId: req.params.id,
      status: "borrowed",
    });

    if (activeBorrows) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a member who has books currently borrowed.",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Member deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in member's borrowed books
// @route   GET /api/members/me/books
const getMyBorrowedBooks = async (req, res, next) => {
  try {
    const borrows = await Borrow.find({ memberId: req.user._id })
      .populate("bookId", "title author isbn category")
      .sort({ borrowDate: -1 });

    res.status(200).json({
      success: true,
      total: borrows.length,
      borrows,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllMembers, deleteMember, getMyBorrowedBooks };