import mongoose from 'mongoose';
import { getIsMemoryMode } from '../store/dbMode.js';
import { MemoryComment } from '../store/memoryDB.js';

const commentSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Comment cannot be empty'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

const MongooseComment = mongoose.model('Comment', commentSchema);

export const Comment = new Proxy(MongooseComment, {
  get(target, prop) {
    if (getIsMemoryMode()) {
      return MemoryComment[prop] || target[prop];
    }
    return target[prop];
  },
});
