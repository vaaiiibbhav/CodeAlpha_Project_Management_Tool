import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';
import { Activity } from '../models/Activity.js';
import { Project } from '../models/Project.js';

// @desc    Get all tasks for a project
// @route   GET /api/projects/:projectId/tasks
// @access  Private
export const getProjectTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name email avatar')
      .sort({ order: 1, createdAt: 1 });

    // Fetch comment count per task
    const taskIds = tasks.map((t) => t._id);
    const commentCounts = await Comment.aggregate([
      { $match: { task: { $in: taskIds } } },
      { $group: { _id: '$task', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    commentCounts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    const tasksWithCount = tasks.map((t) => ({
      ...t.toObject(),
      commentCount: countMap[t._id.toString()] || 0,
    }));

    return res.json(tasksWithCount);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single task details
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('project', 'title owner members');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const commentCount = await Comment.countDocuments({ task: task._id });

    return res.json({
      ...task.toObject(),
      commentCount,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create new task within a project column
// @route   POST /api/projects/:projectId/tasks
// @access  Private
export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, columnId, priority, assignee, dueDate, labels } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const targetColumn = columnId || (project.columns[0]?.id || 'todo');

    // Determine highest order in this column to place at bottom
    const lastTask = await Task.findOne({
      project: projectId,
      columnId: targetColumn,
    }).sort({ order: -1 });

    const nextOrder = lastTask ? lastTask.order + 1 : 0;

    const task = await Task.create({
      title,
      description: description || '',
      project: projectId,
      columnId: targetColumn,
      order: nextOrder,
      priority: priority || 'Medium',
      assignee: assignee || null,
      dueDate: dueDate || null,
      labels: labels || [],
    });

    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: `added task "${title}"`,
      taskId: task._id,
    });

    const populatedTask = await Task.findById(task._id).populate(
      'assignee',
      'name email avatar'
    );

    return res.status(201).json({
      ...populatedTask.toObject(),
      commentCount: 0,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update task details
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { title, description, columnId, priority, assignee, dueDate, labels, order } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (columnId !== undefined) task.columnId = columnId;
    if (priority !== undefined) task.priority = priority;
    if (assignee !== undefined) task.assignee = assignee || null;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (labels !== undefined) task.labels = labels;
    if (order !== undefined) task.order = order;

    await task.save();

    await Activity.create({
      project: task.project,
      user: req.user._id,
      action: `updated task "${task.title}"`,
      taskId: task._id,
    });

    const updatedTask = await Task.findById(task._id).populate(
      'assignee',
      'name email avatar'
    );

    const commentCount = await Comment.countDocuments({ task: task._id });

    return res.json({
      ...updatedTask.toObject(),
      commentCount,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Move task between columns and reorder (Drag & Drop endpoint)
// @route   PATCH /api/tasks/:id/move
// @access  Private
export const moveTask = async (req, res) => {
  try {
    const { destinationColumnId, newOrder } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const oldColumnId = task.columnId;
    task.columnId = destinationColumnId;
    task.order = typeof newOrder === 'number' ? newOrder : task.order;
    await task.save();

    // Log movement activity if column changed
    if (oldColumnId !== destinationColumnId) {
      await Activity.create({
        project: task.project,
        user: req.user._id,
        action: `moved "${task.title}" from ${oldColumnId} to ${destinationColumnId}`,
        taskId: task._id,
      });
    }

    const populatedTask = await Task.findById(task._id).populate(
      'assignee',
      'name email avatar'
    );

    const commentCount = await Comment.countDocuments({ task: task._id });

    return res.json({
      ...populatedTask.toObject(),
      commentCount,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Comment.deleteMany({ task: task._id });

    await Activity.create({
      project: task.project,
      user: req.user._id,
      action: `deleted task "${task.title}"`,
    });

    await Task.findByIdAndDelete(task._id);

    return res.json({ message: 'Task removed' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
