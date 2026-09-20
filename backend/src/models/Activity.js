import mongoose from 'mongoose';
import { getIsMemoryMode } from '../store/dbMode.js';
import { MemoryActivity } from '../store/memoryDB.js';

const activitySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const MongooseActivity = mongoose.model('Activity', activitySchema);

export const Activity = new Proxy(MongooseActivity, {
  get(target, prop) {
    if (getIsMemoryMode()) {
      return MemoryActivity[prop] || target[prop];
    }
    return target[prop];
  },
});
