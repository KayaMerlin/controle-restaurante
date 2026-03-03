// src/services/socketService.js
import io from 'socket.io-client';

class SocketService {
    constructor() {
        this.socket = null;
        this.listeners = new Map();
    }

    connect() {
        if (this.socket && this.socket.connected) {
            return this.socket;
        }

        const token = localStorage.getItem('authToken');
        this.socket = io('http://localhost:3001', {
            auth: {
                token: token
            }
        });

        this.socket.on('connect', () => {
            console.log('Conectado ao servidor WebSocket');
        });

        this.socket.on('disconnect', () => {
            console.log('Desconectado do servidor WebSocket');
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    joinTable(tableId) {
        if (this.socket) {
            this.socket.emit('join-table', tableId);
        }
    }

    leaveTable(tableId) {
        if (this.socket) {
            this.socket.emit('leave-table', tableId);
        }
    }

    // Método genérico para ouvir eventos
    on(event, callback) {
        if (this.socket) {
            this.socket.on(event, callback);
            this.listeners.set(event, callback);
        }
    }

    // Método genérico para parar de ouvir eventos
    off(event) {
        if (this.socket) {
            const callback = this.listeners.get(event);
            if (callback) {
                this.socket.off(event, callback);
                this.listeners.delete(event);
            }
        }
    }

    // Método específico para notificações de pedidos
    onOrderUpdate(callback) {
        this.on('order-update', callback);
    }

    // Método específico para novos itens
    onNewOrderItem(callback) {
        this.on('new-order-item', callback);
    }
}

const socketService = new SocketService();
export default socketService;