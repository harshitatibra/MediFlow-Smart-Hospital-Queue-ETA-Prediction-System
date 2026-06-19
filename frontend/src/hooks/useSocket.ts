'use client';
import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth.store';

let globalSocket: Socket | null = null;

export const useSocket = () => {
  const { token } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!globalSocket || !globalSocket.connected) {
      globalSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
      });
    }
    socketRef.current = globalSocket;

    return () => {};
  }, [token]);

  const joinQueue = useCallback((doctorId: string) => {
    globalSocket?.emit('join:queue', { doctorId });
  }, []);

  const leaveQueue = useCallback((doctorId: string) => {
    globalSocket?.emit('leave:queue', { doctorId });
  }, []);

  const joinDoctor = useCallback((doctorId: string) => {
    globalSocket?.emit('join:doctor', { doctorId });
  }, []);

  const joinPatient = useCallback((patientId: string) => {
    globalSocket?.emit('join:patient', { patientId });
  }, []);

  const onQueueUpdate = useCallback((cb: (data: unknown) => void) => {
    globalSocket?.on('queue:update', cb);
    return () => { globalSocket?.off('queue:update', cb); };
  }, []);

  const onPatientCalled = useCallback((cb: (data: unknown) => void) => {
    globalSocket?.on('patient:called', cb);
    return () => { globalSocket?.off('patient:called', cb); };
  }, []);

  const onQueuePaused = useCallback((cb: (data: unknown) => void) => {
    globalSocket?.on('queue:paused', cb);
    return () => { globalSocket?.off('queue:paused', cb); };
  }, []);

  const onDoctorDelayed = useCallback((cb: (data: unknown) => void) => {
    globalSocket?.on('doctor:delayed', cb);
    return () => { globalSocket?.off('doctor:delayed', cb); };
  }, []);

  return { socket: socketRef.current, joinQueue, leaveQueue, joinDoctor, joinPatient, onQueueUpdate, onPatientCalled, onQueuePaused, onDoctorDelayed };
};
