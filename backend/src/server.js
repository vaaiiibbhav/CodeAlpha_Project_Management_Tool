import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { registerSocketHandlers } from './socket/boardHandlers.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { User } from './models/User.js';
import { Project } from './models/Project.js';
import { Task } from './models/Task.js';
import { Comment } from './models/Comment.js';
import { Activity } from './models/Activity.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// CORS configuration
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps or curl)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Permissive in dev mode for smooth testing
      }
    },
    credentials: true,
  })
);

app.use(express.json());

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  },
});

registerSocketHandlers(io);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Demo seed route for instant testing
app.post('/api/seed', async (req, res) => {
  try {
    // Check if demo user already exists
    let demoUser1 = await User.findOne({ email: 'alex@taskflow.dev' });
    if (!demoUser1) {
      demoUser1 = await User.create({
        name: 'Alex Rivera',
        email: 'alex@taskflow.dev',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      });
    }

    let demoUser2 = await User.findOne({ email: 'sarah@taskflow.dev' });
    if (!demoUser2) {
      demoUser2 = await User.create({
        name: 'Sarah Chen',
        email: 'sarah@taskflow.dev',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
      });
    }

    let demoUser3 = await User.findOne({ email: 'marcus@taskflow.dev' });
    if (!demoUser3) {
      demoUser3 = await User.create({
        name: 'Marcus Vance',
        email: 'marcus@taskflow.dev',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
      });
    }

    // Check if demo project exists
    let project = await Project.findOne({ title: 'TaskFlow Platform Launch' });
    if (!project) {
      project = await Project.create({
        title: 'TaskFlow Platform Launch',
        description: 'Real-time collaborative task board for Q3 release deliverables.',
        owner: demoUser1._id,
        members: [demoUser1._id, demoUser2._id, demoUser3._id],
        columns: [
          { id: 'todo', title: 'To Do', order: 0, color: 'blue' },
          { id: 'in-progress', title: 'In Progress', order: 1, color: 'amber' },
          { id: 'in-review', title: 'In Review', order: 2, color: 'purple' },
          { id: 'done', title: 'Done', order: 3, color: 'emerald' },
        ],
      });

      // Create sample tasks
      const task1 = await Task.create({
        title: 'Design Dark Mode Design Tokens',
        description: 'Establish cohesive HSL variables for cards, surface elevations, and active border rings.',
        project: project._id,
        columnId: 'done',
        order: 0,
        priority: 'Medium',
        assignee: demoUser2._id,
        dueDate: new Date(Date.now() + 86400000 * 2),
        labels: ['Design', 'UI'],
      });

      const task2 = await Task.create({
        title: 'Implement WebSocket Card Movement Broadcasting',
        description: 'Emit task-move event and broadcast instant optimistic state updates across rooms.',
        project: project._id,
        columnId: 'in-progress',
        order: 0,
        priority: 'Urgent',
        assignee: demoUser1._id,
        dueDate: new Date(Date.now() + 86400000 * 3),
        labels: ['Backend', 'Socket.io'],
      });

      const task3 = await Task.create({
        title: 'Drag and Drop Reordering Engine',
        description: 'Ensure smooth zero-latency drag handle interactions and column target highlighting.',
        project: project._id,
        columnId: 'in-progress',
        order: 1,
        priority: 'High',
        assignee: demoUser3._id,
        dueDate: new Date(Date.now() + 86400000 * 5),
        labels: ['Frontend', 'DnD'],
      });

      const task4 = await Task.create({
        title: 'Task Commenting & Activity Feed Stream',
        description: 'Enable rich nested commenting with user avatars and relative timestamps.',
        project: project._id,
        columnId: 'todo',
        order: 0,
        priority: 'High',
        assignee: demoUser2._id,
        dueDate: new Date(Date.now() + 86400000 * 7),
        labels: ['Feature'],
      });

      const task5 = await Task.create({
        title: 'End-to-End JWT Auth & Security Audit',
        description: 'Verify token expiration, Bcrypt salt rounds, and protected route redirects.',
        project: project._id,
        columnId: 'in-review',
        order: 0,
        priority: 'Medium',
        assignee: demoUser1._id,
        dueDate: new Date(Date.now() + 86400000 * 1),
        labels: ['Security'],
      });

      // Sample comments
      await Comment.create({
        task: task2._id,
        author: demoUser2._id,
        content: 'Socket room isolation is tested. Looking super smooth!',
      });

      await Comment.create({
        task: task2._id,
        author: demoUser1._id,
        content: 'Awesome! Optimistic updates are handling network blips gracefully too.',
      });

      // Activities
      await Activity.create({
        project: project._id,
        user: demoUser1._id,
        action: 'created project "TaskFlow Platform Launch"',
      });
      await Activity.create({
        project: project._id,
        user: demoUser2._id,
        action: 'moved "Design Dark Mode Design Tokens" to Done',
        taskId: task1._id,
      });
    }

    return res.json({
      message: 'Demo seed data ready',
      demoCredentials: {
        email: 'alex@taskflow.dev',
        password: 'password123',
      },
      projectTitle: project.title,
      projectId: project._id,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/comments', commentRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect Database & Start Server
connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 TaskFlow Backend & Socket Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Fatal Database connection error:', err);
    process.exit(1);
  });
