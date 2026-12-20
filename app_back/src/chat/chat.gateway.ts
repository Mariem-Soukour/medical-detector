import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  private users = new Map<string, string>(); // userId -> socketId

  handleConnection(socket: Socket) {
    console.log('Client connecté:', socket.id);
  }

  handleDisconnect(socket: Socket) {
    for (const [userId, socketId] of this.users.entries()) {
      if (socketId === socket.id) {
        this.users.delete(userId);
      }
    }
  }

  @SubscribeMessage('register')
  handleRegister(
    @MessageBody() userId: string,
    @ConnectedSocket() socket: Socket,
  ) {
    this.users.set(userId, socket.id);
  }

  sendMessage(receiverId: string, message: any) {
    const socketId = this.users.get(receiverId);
    if (socketId) {
      this.server.to(socketId).emit('newMessage', message);
    }
  }
}