import mongoose from 'mongoose';
import { getIsMemoryMode } from '../store/dbMode.js';
import { MemoryProject } from '../store/memoryDB.js';

const columnSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    color: {
      type: String,
      default: 'slate',
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a project title'],
      trim: true,
      maxlength: [100, 'Project title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    columns: {
      type: [columnSchema],
      default: () => [
        { id: 'todo', title: 'To Do', order: 0, color: 'blue' },
        { id: 'in-progress', title: 'In Progress', order: 1, color: 'amber' },
        { id: 'in-review', title: 'In Review', order: 2, color: 'purple' },
        { id: 'done', title: 'Done', order: 3, color: 'emerald' },
      ],
    },
  },
  {
    timestamps: true,
  }
);

const MongooseProject = mongoose.model('Project', projectSchema);

export const Project = new Proxy(MongooseProject, {
  get(target, prop) {
    if (getIsMemoryMode()) {
      return MemoryProject[prop] || target[prop];
    }
    return target[prop];
  },
});
