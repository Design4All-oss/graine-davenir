import { useState, useCallback, useEffect } from 'react';
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification as deleteNotificationAction } from '@/app/actions/notification-actions';

export interface Notification {
    id: string;
    title: string;
    description?: string;
    type: 'success' | 'warning' | 'error' | 'application' | 'support' | 'registration';
    priority: 'urgent' | 'high' | 'normal' | 'low' | 'medium';
    read: boolean;
    created_at: string;
    link?: string;
    data?: any;
}

interface UseNotificationsSimpleOptions {
    limit?: number;
    pollInterval?: number;
}

export function useNotificationsSimple(options: UseNotificationsSimpleOptions = {}) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = useCallback(async () => {
        try {
            const data = await getNotifications();
            const formattedData = (data || []).map((n: any) => ({
                id: n.id,
                title: n.title,
                description: n.description,
                type: n.type || 'application',
                priority: n.priority || 'normal',
                read: n.is_read,
                created_at: n.created_at,
                link: n.link_url,
                data: n
            }));
            setNotifications(formattedData);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();

        // Poll for new notifications if interval is set
        if (options.pollInterval) {
            const interval = setInterval(fetchNotifications, options.pollInterval);
            return () => clearInterval(interval);
        }
    }, [fetchNotifications, options.pollInterval]);

    const markAsRead = useCallback(async (id: string) => {
        try {
            await markNotificationAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        try {
            await markAllNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    }, []);

    const deleteNotification = useCallback(async (id: string) => {
        try {
            await deleteNotificationAction(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    }, []);

    const refetch = useCallback(async () => {
        setIsLoading(true);
        await fetchNotifications();
    }, [fetchNotifications]);

    return {
        notifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        refetch,
        isLoading,
        unreadCount: notifications.filter(n => !n.read).length
    };
}
