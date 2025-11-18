const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Generate Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || "SECRET_KEY", {
    expiresIn: "7d",
  });
};

// Register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, gender, age } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ error: "User already exists" });

    const hashedPass = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPass,
      gender,
      age,
      role: "user",
    });

    res.json({ message: "Account created successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Registration failed" });
  }
};

// Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Hardcoded admin login
    if (email === "admin@gmail.com" && password === "admin123") {
      // Generate token with a fake MongoDB-style id
      const token = jwt.sign(
        { id: "admin-id", role: "admin" }, 
        process.env.JWT_SECRET || "SECRET_KEY", 
        { expiresIn: "7d" }
      );
      return res.json({
        token,
        role: "admin",
        user: {
          _id: "admin-id",
          name: "Admin",
          email: "admin@gmail.com",
          role: "admin"
        }
      });
    }

    // Regular user login
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "7d" }
    );

    res.json({ token, role: user.role, user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Login failed" });
  }
};



exports.getMe = async (req, res) => {
  try {
    // If the hardcoded admin is logged in
    if (req.user.id === "admin-id") {
      return res.json({
        _id: "admin-id",
        name: "Admin",
        email: "admin@gmail.com",
        role: "admin"
      });
    }

    // Regular user
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
};
