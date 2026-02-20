const Task = require('../models/Task');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../config/logger');


const getTasks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

  
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.owner = req.user._id;
    }
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('owner', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    return ApiResponse.paginated(
      res,
      tasks,
      { total, page, limit, totalPages: Math.ceil(total / limit) },
      'Tasks retrieved'
    );
  } catch (error) {
    next(error);
  }
};


const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('assignedTo', 'name email');

    if (!task) {
      return ApiResponse.error(res, 'Task not found', 404);
    }

    
    if (req.user.role !== 'admin' && task.owner._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to access this task', 403);
    }

    return ApiResponse.success(res, { task }, 'Task retrieved');
  } catch (error) {
    next(error);
  }
};


const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tags, assignedTo } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      assignedTo,
      owner: req.user._id,
    });

    await task.populate('owner', 'name email');

    logger.info(`Task created: ${task._id} by ${req.user.email}`);

    return ApiResponse.created(res, { task }, 'Task created successfully');
  } catch (error) {
    next(error);
  }
};


const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return ApiResponse.error(res, 'Task not found', 404);
    }

    if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to update this task', 403);
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tags', 'assignedTo'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('owner', 'name email').populate('assignedTo', 'name email');

    logger.info(`Task updated: ${task._id} by ${req.user.email}`);

    return ApiResponse.success(res, { task }, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};


const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return ApiResponse.error(res, 'Task not found', 404);
    }

    if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to delete this task', 403);
    }

    await Task.findByIdAndDelete(req.params.id);

    logger.info(`Task deleted: ${req.params.id} by ${req.user.email}`);

    return ApiResponse.success(res, {}, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};


const getTaskStats = async (req, res, next) => {
  try {
    const stats = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityStats = await Task.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const totalTasks = await Task.countDocuments();

    return ApiResponse.success(res, {
      totalTasks,
      byStatus: stats,
      byPriority: priorityStats,
    }, 'Task statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats };
