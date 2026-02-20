const express = require('express');
const router = express.Router();
const { getAllUsers, getUser, updateUser, deleteUser, getDashboardStats } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

// All user management routes require authentication + admin role
router.use(authenticate, authorize('admin'));

/**
 * @route   GET /api/v1/users/stats
 * @desc    Get dashboard stats
 * @access  Admin
 */
router.get('/stats', getDashboardStats);

/**
 * @route   GET /api/v1/users
 * @desc    Get all users
 * @access  Admin
 */
router.get('/', getAllUsers);

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get single user
 * @access  Admin
 */
router.get('/:id', getUser);

/**
 * @route   PUT /api/v1/users/:id
 * @desc    Update user role/status
 * @access  Admin
 */
router.put(
  '/:id',
  [
    body('role').optional().isIn(['user', 'admin']).withMessage('Role must be user or admin'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  ],
  validate,
  updateUser
);

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete user
 * @access  Admin
 */
router.delete('/:id', deleteUser);

module.exports = router;
