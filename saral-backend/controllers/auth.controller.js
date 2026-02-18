// auth.controller
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const { MESSAGES, TOKENS } = require('../constants');


const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME = 5*60*1000;

// POST Signup
const signup = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    const emailLower = email.toLowerCase();

    if (!fullName || fullName.length < 8) {
      return res.status(400).json({ message: 'Name must be at least 8 characters long.' });
    }

    const emailRegex = /^[a-zA-Z0-9]+@gmail\.com$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format.' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existingUser = await User.findOne({ email: emailLower });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Let the User model handle password hashing
    const newUser = await User.create({
      fullName,
      email: emailLower,
      password, // raw password, will be hashed in model pre-save
      role
    });

    res.status(201).json({ message: 'User registered successfully', newUser });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: MESSAGES.USER_NOT_FOUND });
    }

    // check if account is blocked or not 
    if (user.lockUntil && user.lockUntil > Date.now()) {
      const remaining = Math.ceil((user.lockUntil - Date.now()) / 1000);
      return res.status(403).json({
        message: 'Account is locked. Please try again later.',
        failedAttempts: user.failedLoginAttempts,
        remaining
      });
    }

    // Use the model's comparePassword method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // Increment failed attempts
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

      // Lock account if max attempts reached
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = Date.now() + LOCK_TIME;
      }

      await user.save(); // SAVE the changes to DB

      return res.status(401).json({
        message: MESSAGES.INVALID_CREDENTIALS,
        failedAttempts: user.failedLoginAttempts,
        remaining: user.lockUntil ? Math.ceil((user.lockUntil - Date.now()) / 1000) : 0
      });
    }
   
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    await user.save();
   
    

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role
      },
      TOKENS.JWT_SECRET,
      {
        expiresIn: TOKENS.EXPIRES_IN
      }
    );
    let redirectUrl ='/adminpanel/dashboard';
   if (user.role === 'Admin' || user.role === 'SuperAdmin')  redirectUrl = '/adminpanel/dashboard'

    res.status(200).json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      },
      redirectUrl
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
const getUserCount = async(req,res)=>{
  try{
    
    const count = await User.countDocuments();
    res.status(200).json({total:count});
  }catch(error){
    console.error(error);
    res.status(500).json({message:"Server error"});
  }
};
const searchUsers = async (req, res) => {
  try {
    let { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: "Query required" });
    }

    // Escape regex special characters
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const users = await User.find({
      $or: [
        { fullName: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } }
      ]
    });

    if (!users || users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(users);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports = { signup, login,getUserCount, searchUsers };
