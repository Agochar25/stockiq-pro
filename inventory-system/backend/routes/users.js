const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');

// Get all users
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ success: true, users });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Get pending users
router.get('/pending', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ status: 'pending' }).sort('-createdAt');
    res.json({ success: true, users, count: users.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Approve user
router.put('/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user, message: `${user.name} has been approved!` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Reject user
router.put('/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user, message: `${user.name} has been rejected.` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Create user manually
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.create({ ...req.body, status: 'approved' });
    res.status(201).json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Update user
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Delete user
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'User deactivated' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
