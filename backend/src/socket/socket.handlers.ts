import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

interface AuthSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export const setupSocketHandlers = (io: Server) => {
  // Auth middleware for sockets
  io.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as {
          id: string; role: string;
        };
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
      } catch {
        // Allow unauthenticated connections for public queue viewing
      }
    }
    next();
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`Socket connected: ${socket.id} (user: ${socket.userId || 'anonymous'})`);

    // Patient joins their personal room and a queue room
    socket.on('join:queue', ({ doctorId }: { doctorId: string }) => {
      socket.join(`queue:${doctorId}`);
      console.log(`Socket ${socket.id} joined queue:${doctorId}`);
    });

    socket.on('join:patient', ({ patientId }: { patientId: string }) => {
      if (socket.userId === patientId) {
        socket.join(`patient:${patientId}`);
      }
    });

    socket.on('join:doctor', ({ doctorId }: { doctorId: string }) => {
      socket.join(`doctor:${doctorId}`);
    });

    socket.on('join:hospital', ({ hospitalId }: { hospitalId: string }) => {
      socket.join(`hospital:${hospitalId}`);
    });

    socket.on('leave:queue', ({ doctorId }: { doctorId: string }) => {
      socket.leave(`queue:${doctorId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
