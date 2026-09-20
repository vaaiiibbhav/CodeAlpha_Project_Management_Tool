import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';
import { Activity } from '../models/Activity.js';
import { User } from '../models/User.js';

// Safe ID comparison helper
const matchId = (a, b) => {
  if (!a || !b) return false;
  const strA = typeof a === 'object' && a._id ? a._id.toString() : a.toString();
  const strB = typeof b === 'object' && b._id ? b._id.toString() : b.toString();
  return strA === strB;
};

// @desc    Get all projects for current user (as owner or member)
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    })
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ updatedAt: -1 });

    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get project by ID with members
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check membership or ownership
    const isMember =
      matchId(project.owner, req.user._id) ||
      (project.members && project.members.some((m) => matchId(m, req.user._id)));

    if (!isMember) {
      return res.status(403).json({ message: 'Access denied: You are not a member of this project' });
    }

    return res.json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Please provide a project title' });
    }

    const project = await Project.create({
      title,
      description: description || '',
      owner: req.user._id,
      members: [req.user._id],
    });

    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: `created project "${title}"`,
    });

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    return res.status(201).json(populatedProject);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update project info or columns
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!matchId(project.owner, req.user._id)) {
      return res.status(403).json({ message: 'Only project owner can update project settings' });
    }

    const { title, description, columns } = req.body;
    if (title) project.title = title;
    if (description !== undefined) project.description = description;
    if (columns && Array.isArray(columns)) project.columns = columns;

    await project.save();

    const updated = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Add member to project by email or user ID
// @route   POST /api/projects/:id/members
// @access  Private
export const addProjectMember = async (req, res) => {
  try {
    const { email, userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    let userToAdd;
    if (userId) {
      userToAdd = await User.findById(userId);
    } else if (email) {
      userToAdd = await User.findOne({ email: email.toLowerCase() });
    }

    if (!userToAdd) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (project.members.some((m) => matchId(m, userToAdd._id))) {
      return res.status(400).json({ message: 'User is already a project member' });
    }

    project.members.push(userToAdd._id);
    await project.save();

    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: `added ${userToAdd.name} to the project`,
    });

    const populated = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private (Owner only)
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!matchId(project.owner, req.user._id)) {
      return res.status(403).json({ message: 'Only the project owner can delete this project' });
    }

    // Delete associated tasks, comments, activities
    const taskIds = await Task.find({ project: project._id }).distinct ? await Task.find({ project: project._id }) : [];
    const ids = Array.isArray(taskIds) ? taskIds.map((t) => t._id) : [];
    await Comment.deleteMany({ task: { $in: ids } });
    await Task.deleteMany({ project: project._id });
    await Activity.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(project._id);

    return res.json({ message: 'Project and all associated tasks deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get project activity log
// @route   GET /api/projects/:id/activities
// @access  Private
export const getProjectActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ project: req.params.id })
      .populate('user', 'name email avatar')
      .populate('taskId', 'title')
      .sort({ createdAt: -1 })
      .limit(30);

    return res.json(activities);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
