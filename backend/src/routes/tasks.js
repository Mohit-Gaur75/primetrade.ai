const express = require('express');
const router = express.Router();
const {
  getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats
} = require('../controllers/taskController');
const { authenticate, authorize } = require('../middleware/auth');
const { createTaskValidator, updateTaskValidator, getTasksValidator } = require('../validators/taskValidators');
const validate = require('../middleware/validate');

// All task routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/tasks/stats
 * @desc    Get task statistics (admin only)
 * @access  Admin
 */
router.get('/stats', authorize('admin'), getTaskStats);

/**
 * @route   GET /api/v1/tasks
 * @desc    Get tasks (admin: all, user: own)
 * @access  Private
 */
router.get('/', getTasksValidator, validate, getTasks);

/**
 * @route   POST /api/v1/tasks
 * @desc    Create new task
 * @access  Private
 */
router.post('/', createTaskValidator, validate, createTask);

/**
 * @route   GET /api/v1/tasks/:id
 * @desc    Get single task
 * @access  Private
 */
router.get('/:id', getTask);

/**
 * @route   PUT /api/v1/tasks/:id
 * @desc    Update task
 * @access  Private
 */
router.put('/:id', updateTaskValidator, validate, updateTask);

/**
 * @route   DELETE /api/v1/tasks/:id
 * @desc    Delete task
 * @access  Private
 */
router.delete('/:id', deleteTask);

module.exports = router;
