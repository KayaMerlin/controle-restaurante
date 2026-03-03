// src/components/Notifications/NotificationContainer.js
import React, { useState, useEffect } from 'react';
import { Toast, ToastHeader, ToastBody } from 'reactstrap';
import socketService from '../../services/socketService';

const NotificationContainer = () => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        // Conectar ao WebSocket
        socketService.connect();

        // Ouvir por atualizações de pedidos
        socketService.onOrderUpdate((data) => {
            addNotification({
                id: Date.now(),
                type: 'info',
                title: 'Novo Pedido',
                message: data.message,
                timestamp: new Date()
            });
        });

        // Ouvir por novos itens
        socketService.onNewOrderItem((data) => {
            addNotification({
                id: Date.now(),
                type: 'success',
                title: `Novo Item - Mesa ${data.tableNumber}`,
                message: `${data.item.quantity}x ${data.item.productName}${data.item.observation ? ` (${data.item.observation})` : ''}`,
                timestamp: new Date(),
                tableId: data.tableId
            });
        });

        return () => {
            socketService.disconnect();
        };
    }, []);

    const addNotification = (notification) => {
        setNotifications(prev => [notification, ...prev]);

        // Auto-remover após 10 segundos
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== notification.id));
        }, 10000);
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success':
                return 'fas fa-check-circle text-success';
            case 'warning':
                return 'fas fa-exclamation-triangle text-warning';
            case 'error':
                return 'fas fa-times-circle text-danger';
            default:
                return 'fas fa-info-circle text-info';
        }
    };

    if (notifications.length === 0) {
        return null;
    }

    return (
        <div
            style={{
                position: 'fixed',
                top: '80px',
                right: '20px',
                zIndex: 9999,
                maxWidth: '400px'
            }}
        >
            {notifications.map((notification, index) => (
                <Toast
                    key={notification.id}
                    style={{
                        marginBottom: '10px',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                        border: 'none'
                    }}
                >
                    <ToastHeader
                        icon={<i className={getNotificationIcon(notification.type)} />}
                        toggle={() => removeNotification(notification.id)}
                    >
                        {notification.title}
                    </ToastHeader>
                    <ToastBody>
                        <div className="mb-1">{notification.message}</div>
                        <small className="text-muted">
                            {notification.timestamp.toLocaleTimeString()}
                        </small>
                    </ToastBody>
                </Toast>
            ))}
        </div>
    );
};

export default NotificationContainer;