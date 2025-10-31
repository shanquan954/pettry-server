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

    handleConnection(client: Socket, ...args: any[]) {
        client.join(client.id);
        console.log('handleConnection', `${client.id} has connected`);
    }

    @SubscribeMessage('message')
    handleMessage(@MessageBody() message: string | object, @ConnectedSocket() client: Socket) {
        let payload: any = message;
        if (typeof message === 'string') {
            try {
                payload = JSON.parse(message);
            } catch (err) {
                // ignore parse error, leave payload as raw string
            }
        }
        const { data, event, target } = payload || {};
        if (target && event) {
            this.server.to(target).emit(event, data);
        }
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
