import express from 'express';
import {
  getTaskById,
  updateTask,
  moveTask,
  deleteTask,
} from '../controllers/taskController.js';
import {
  getTaskComments,
  createComment,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(deleteTask);

router.patch('/:id/move', moveTask);

// Task comments
router.route('/:taskId/comments')
  .get(getTaskComments)
  .post(createComment);

export default router;
