const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const seedLibrarian = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected.");

    // Check if librarian already exists
    const existing = await User.findOne({ email: "librarian@library.com" });
    if (existing) {
      console.log("Librarian account already exists. Skipping seed.");
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    await User.create({
      name: "Library Admin",
      email: "librarian@library.com",
      password: hashedPassword,
      role: "librarian",
    });

    console.log("Librarian account created successfully.");
    console.log("Email    : librarian@library.com");
    console.log("Password : admin123");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seedLibrarian();