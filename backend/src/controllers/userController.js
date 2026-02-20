const User = require('../models/User');
const Task = require('../models/Task');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../config/logger');


const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    return ApiResponse.paginated(
      res,
      users,
      { total, page, limit, totalPages: Math.ceil(total / limit) },
      'Users retrieved'
    );
  } catch (error) {
    next(error);
  }
};


const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }
    return ApiResponse.success(res, { user }, 'User retrieved');
  } catch (error) {
    next(error);
  }
};


const updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;

    
    if (req.params.id === req.user._id.toString()) {
      return ApiResponse.error(res, 'Admins cannot modify their own role or status', 400);
    }

    const updates = {};
    if (role) updates.role = role;
    if (isActive !== undefined) updates.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    logger.info(`User ${req.params.id} updated by admin ${req.user.email}`);

    return ApiResponse.success(res, { user }, 'User updated successfully');
  } catch (error) {
    next(error);
  }
};


const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return ApiResponse.error(res, 'Admins cannot delete themselves', 400);
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    
    await Task.deleteMany({ owner: req.params.id });

    logger.info(`User ${req.params.id} deleted by admin ${req.user.email}`);

    return ApiResponse.success(res, {}, 'User and associated tasks deleted');
  } catch (error) {
    next(error);
  }
};


const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, activeUsers, recentUsers] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
    ]);

    const tasksByStatus = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return ApiResponse.success(res, {
      totalUsers,
      totalTasks,
      activeUsers,
      tasksByStatus,
      recentUsers,
    }, 'Dashboard stats retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUser, updateUser, deleteUser, getDashboardStats };
