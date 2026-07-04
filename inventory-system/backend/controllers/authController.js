const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { Activity } = require('../models/index');
const { sendVerificationEmail } = require('../utils/email');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.register = async (req, res) => {
  try {
    console.log('Register called:', req.body); 
    const { name, email, password, role } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'All fields required' });
    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered' });
    const verificationToken = crypto.randomBytes(32).toString('hex');
    await User.create({
      name, email, password,
      role: role === 'admin' ? 'admin' : 'employee',
      status: 'pending',
      verificationToken,
      isVerified: false
    });
    await sendVerificationEmail(name, email, verificationToken);
    res.status(201).json({ success: true, message: 'Registration successful! Please check your email to verify your account.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    const user = await User.findOne({ verificationToken: token });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired link' });
    user.isVerified = true;
    user.verificationToken = undefined;
    if (user.role === 'admin') user.status = 'approved';
    await user.save();
    res.json({ success: true, message: user.role === 'admin' ? 'Email verified! You can now login.' : 'Email verified! Please wait for admin approval.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    if (!user.isVerified)
      return res.status(401).json({ success: false, message: 'Please verify your email first! Check your inbox.' });
    if (!user.isActive)
      return res.status(401).json({ success: false, message: 'Account deactivated.' });
    if (user.status === 'pending')
      return res.status(401).json({ success: false, message: 'Your account is pending admin approval.' });
    if (user.status === 'rejected')
      return res.status(401).json({ success: false, message: 'Your account has been rejected.' });
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    await Activity.create({ user: user._id, action: 'LOGIN', details: `${user.name} logged in`, ip: req.ip });
    const token = signToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, email }, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(currentPassword)))
      return res.status(400).json({ success: false, message: 'Current password incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};