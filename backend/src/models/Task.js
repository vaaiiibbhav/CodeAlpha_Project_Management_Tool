import mongoose from 'mongoose';
import { getIsMemoryMode } from '../store/dbMode.js';
import { MemoryTask } from '../store/memoryDB.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a task title'],
      trim: true,
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    columnId: {
      type: String,
      required: true,
      default: 'todo',
    },
    order: {
      type: Number,
      default: 0,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    labels: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const MongooseTask = mongoose.model('Task', taskSchema);

export const Task = new Proxy(MongooseTask, {
  get(target, prop) {
    if (getIsMemoryMode()) {
      return MemoryTask[prop] || target[prop];
    }
    return target[prop];
  },
});
