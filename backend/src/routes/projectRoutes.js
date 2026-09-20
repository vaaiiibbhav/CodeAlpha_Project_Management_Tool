import express from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  addProjectMember,
  deleteProject,
  getProjectActivities,
} from '../controllers/projectController.js';
import { getProjectTasks, createTask } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getProjects)
  .post(createProject);

router.route('/:id')
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

router.post('/:id/members', addProjectMember);
router.get('/:id/activities', getProjectActivities);

// Nested routes for project tasks
router.route('/:projectId/tasks')
  .get(getProjectTasks)
  .post(createTask);

export default router;
