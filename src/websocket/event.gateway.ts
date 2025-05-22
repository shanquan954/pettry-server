import { ConnectedSocket, MessageBody, OnGatewayConnection, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: '*',
    }
})
export class EventGateway implements OnGatewayConnection {
    @WebSocketServer()
    server: Server;

    handleConnection(client: any, ...args: any[]) {
        client.join(client);
        console.log('handleConnection', `${client.id} has connected`);
    }

    @SubscribeMessage('message')
    handleMessage(@MessageBody() message, @ConnectedSocket() client: Socket) {
        const { data, event, target } = JSON.parse(message);
        this.server.to(target).emit(event, data);
    }

    @SubscribeMessage('events')
    handleEvents(@MessageBody() data: string, @ConnectedSocket() client: Socket) {
        this.server.to(client.id).emit('events', { event: 'events', data });
    }

    @SubscribeMessage('identity')
    async identity(@MessageBody() data: number): Promise<number> {
        return data;
    }

    sendMsg(args: any) {
        console.log('sendMsg', args);
        this.server.emit('events', args);
    }
}
