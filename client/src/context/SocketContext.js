import React, { createContext, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      socketRef.current = io(process.env.REACT_APP_SOCKET_URL);
    }
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [user]);

  const joinQueue = (deptId) => socketRef.current?.emit('join-queue', deptId);
  const leaveQueue = (deptId) => socketRef.current?.emit('leave-queue', deptId);
  const onQueueUpdate = (cb) => {
    socketRef.current?.on('queue-update', cb);
    return () => socketRef.current?.off('queue-update', cb);
  };

  return (
    <SocketContext.Provider value={{ joinQueue, leaveQueue, onQueueUpdate, socket: socketRef.current }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
