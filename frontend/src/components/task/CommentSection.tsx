'use client';

import React, { useState, useEffect } from 'react';
import { Send, Trash2, MessageSquare } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { formatRelativeTime } from '@/lib/utils';

export interface CommentType {
  _id: string;
  task: string;
  author: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
}

interface CommentSectionProps {
  taskId: string;
  projectId: string;
  onCommentCountChange?: (newCount: number) => void;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  taskId,
  projectId,
  onCommentCountChange,
}) => {
  const { user } = useAuth();
  const { socket, emitCommentAdd } = useSocket();
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch comments
  useEffect(() => {
    let isMounted = true;
    const fetchComments = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/tasks/${taskId}/comments`);
        if (isMounted) {
          setComments(res.data);
          onCommentCountChange?.(res.data.length);
        }
      } catch (err) {
        console.error('Failed to load comments:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchComments();

    return () => {
      isMounted = false;
    };
  }, [taskId]);

  // Listen for real-time comment additions
  useEffect(() => {
    if (!socket) return;

    const handleRemoteComment = (data: { taskId: string; comment: CommentType }) => {
      if (data.taskId === taskId) {
        setComments((prev) => {
          if (prev.some((c) => c._id === data.comment._id)) return prev;
          const next = [...prev, data.comment];
          onCommentCountChange?.(next.length);
          return next;
        });
      }
    };

    socket.on('comment-added', handleRemoteComment);

    return () => {
      socket.off('comment-added', handleRemoteComment);
    };
  }, [socket, taskId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await api.post(`/tasks/${taskId}/comments`, {
        content: newComment.trim(),
      });

      const added = res.data;
      setComments((prev) => {
        const next = [...prev, added];
        onCommentCountChange?.(next.length);
        return next;
      });
      emitCommentAdd({ projectId, taskId, comment: added });
      setNewComment('');
    } catch (err) {
      console.error('Failed to post comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => {
        const next = prev.filter((c) => c._id !== commentId);
        onCommentCountChange?.(next.length);
        return next;
      });
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Activity & Discussion ({comments.length})
        </h4>
      </div>

      {/* Comment Input */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="relative">
          <textarea
            rows={2}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment or update..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 pr-12 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={!newComment.trim() || submitting}
            className="absolute bottom-3 right-3 rounded-lg bg-indigo-600 p-2 text-white shadow-sm hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            title="Send comment"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Comment List */}
      <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
        {loading ? (
          <p className="text-xs text-slate-400 py-2">Loading discussion...</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-slate-400 py-2 italic">
            No comments yet. Start the conversation!
          </p>
        ) : (
          comments.map((comment) => {
            const isAuthor = user?._id === comment.author._id;
            return (
              <div
                key={comment._id}
                className="group flex items-start gap-3 rounded-xl bg-slate-50/80 p-3 text-xs dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
              >
                {comment.author.avatar ? (
                  <img
                    src={comment.author.avatar}
                    alt={comment.author.name}
                    className="h-7 w-7 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 shrink-0">
                    {comment.author.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {comment.author.name}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>

                    {isAuthor && (
                      <button
                        onClick={() => handleDelete(comment._id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-1"
                        title="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
