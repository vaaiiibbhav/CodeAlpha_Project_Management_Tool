import { Comment } from '../models/Comment.js';
import { Task } from '../models/Task.js';
import { Activity } from '../models/Activity.js';

// @desc    Get comments for a task
// @route   GET /api/tasks/:taskId/comments
// @access  Private
export const getTaskComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email avatar')
      .sort({ createdAt: 1 });

    return res.json(comments);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to a task
// @route   POST /api/tasks/:taskId/comments
// @access  Private
export const createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { taskId } = req.params;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const comment = await Comment.create({
      task: taskId,
      author: req.user._id,
      content: content.trim(),
    });

    await Activity.create({
      project: task.project,
      user: req.user._id,
      action: `commented on "${task.title}"`,
      taskId: task._id,
    });

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'name email avatar'
    );

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const matchId = (a, b) => {
  if (!a || !b) return false;
  const strA = typeof a === 'object' && a._id ? a._id.toString() : a.toString();
  const strB = typeof b === 'object' && b._id ? b._id.toString() : b.toString();
  return strA === strB;
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private (Author only)
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (!matchId(comment.author, req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own comments' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Comment removed' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
