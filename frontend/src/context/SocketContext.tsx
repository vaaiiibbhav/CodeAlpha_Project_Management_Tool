'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface SocketNotification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'update';
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinProjectRoom: (projectId: string) => void;
  leaveProjectRoom: (projectId: string) => void;
  emitTaskMove: (payload: {
    projectId: string;
    taskId: string;
    sourceColumn: string;
    destColumn: string;
    sourceIndex: number;
    destIndex: number;
    task: any;
  }) => void;
  emitTaskCreate: (payload: { projectId: string; task: any }) => void;
  emitTaskUpdate: (payload: { projectId: string; task: any }) => void;
  emitTaskDelete: (payload: { projectId: string; taskId: string }) => void;
  emitCommentAdd: (payload: { projectId: string; taskId: string; comment: any }) => void;
  notification: SocketNotification | null;
  clearNotification: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notification, setNotification] = useState<SocketNotification | null>(null);
  const activeProjectRef = useRef<string | null>(null);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('⚡ Socket connected:', newSocket.id);
      setIsConnected(true);

      // Re-join active room if reconnection happened
      if (activeProjectRef.current && user) {
        newSocket.emit('join-project', {
          projectId: activeProjectRef.current,
          user: { _id: user._id, name: user.name, avatar: user.avatar },
        });
      }
    });

    newSocket.on('disconnect', () => {
      console.log('⚡ Socket disconnected');
      setIsConnected(false);
    });

    // Listen to incoming real-time notifications
    newSocket.on('user-joined', (data) => {
      showToast(data.message || 'A team member joined the board', 'info');
    });

    newSocket.on('comment-added', (data) => {
      showToast(`${data.author?.name || 'Someone'} commented on a task`, 'update');
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user?._id]);

  const showToast = (message: string, type: 'info' | 'success' | 'update' = 'info') => {
    setNotification({
      id: Math.random().toString(),
      message,
      type,
    });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  const clearNotification = () => setNotification(null);

  const joinProjectRoom = (projectId: string) => {
    activeProjectRef.current = projectId;
    if (socket && socket.connected) {
      socket.emit('join-project', {
        projectId,
        user: user ? { _id: user._id, name: user.name, avatar: user.avatar } : undefined,
      });
    }
  };

  const leaveProjectRoom = (projectId: string) => {
    if (socket && socket.connected) {
      socket.emit('leave-project', { projectId });
    }
    if (activeProjectRef.current === projectId) {
      activeProjectRef.current = null;
    }
  };

  const emitTaskMove = (payload: {
    projectId: string;
    taskId: string;
    sourceColumn: string;
    destColumn: string;
    sourceIndex: number;
    destIndex: number;
    task: any;
  }) => {
    if (socket && socket.connected) {
      socket.emit('task-move', payload);
    }
  };

  const emitTaskCreate = (payload: { projectId: string; task: any }) => {
    if (socket && socket.connected) {
      socket.emit('task-create', payload);
    }
  };

  const emitTaskUpdate = (payload: { projectId: string; task: any }) => {
    if (socket && socket.connected) {
      socket.emit('task-update', payload);
    }
  };

  const emitTaskDelete = (payload: { projectId: string; taskId: string }) => {
    if (socket && socket.connected) {
      socket.emit('task-delete', payload);
    }
  };

  const emitCommentAdd = (payload: { projectId: string; taskId: string; comment: any }) => {
    if (socket && socket.connected) {
      socket.emit('comment-add', {
        ...payload,
        user: user ? { _id: user._id, name: user.name, avatar: user.avatar } : undefined,
      });
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        joinProjectRoom,
        leaveProjectRoom,
        emitTaskMove,
        emitTaskCreate,
        emitTaskUpdate,
        emitTaskDelete,
        emitCommentAdd,
        notification,
        clearNotification,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
