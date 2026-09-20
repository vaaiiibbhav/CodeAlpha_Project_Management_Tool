export const registerSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Join project room
    socket.on('join-project', ({ projectId, user }) => {
      if (!projectId) return;
      const room = `project:${projectId}`;
      socket.join(room);
      console.log(`[Socket] ${user?.name || socket.id} joined room: ${room}`);

      // Notify others that a user joined
      socket.to(room).emit('user-joined', {
        user,
        message: `${user?.name || 'A teammate'} joined the board`,
      });
    });

    // Leave project room
    socket.on('leave-project', ({ projectId }) => {
      if (!projectId) return;
      const room = `project:${projectId}`;
      socket.leave(room);
      console.log(`[Socket] Left room: ${room}`);
    });

    // Real-time task movement (drag & drop sync)
    socket.on('task-move', ({ projectId, taskId, sourceColumn, destColumn, sourceIndex, destIndex, task }) => {
      if (!projectId) return;
      socket.to(`project:${projectId}`).emit('task-moved', {
        taskId,
        sourceColumn,
        destColumn,
        sourceIndex,
        destIndex,
        task,
      });
    });

    // Real-time task created
    socket.on('task-create', ({ projectId, task }) => {
      if (!projectId) return;
      socket.to(`project:${projectId}`).emit('task-created', { task });
    });

    // Real-time task updated
    socket.on('task-update', ({ projectId, task }) => {
      if (!projectId) return;
      socket.to(`project:${projectId}`).emit('task-updated', { task });
    });

    // Real-time task deleted
    socket.on('task-delete', ({ projectId, taskId }) => {
      if (!projectId) return;
      socket.to(`project:${projectId}`).emit('task-deleted', { taskId });
    });

    // Real-time comment added
    socket.on('comment-add', ({ projectId, taskId, comment, user }) => {
      if (!projectId) return;
      // Broadcast to room
      socket.to(`project:${projectId}`).emit('comment-added', {
        taskId,
        comment,
        author: user,
      });
    });

    // Activity log notification
    socket.on('activity-log', ({ projectId, action, user }) => {
      if (!projectId) return;
      socket.to(`project:${projectId}`).emit('activity-logged', {
        action,
        user,
        createdAt: new Date(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};
