import { useRouter } from 'next/navigation';

export function useNotificationNavigation() {
    const router = useRouter();

    const navigateToNotification = (notification: any) => {
        if (notification.link) {
            router.push(notification.link);
        } else {
            console.log('Notification has no link:', notification);
        }
    };

    return {
        navigateToNotification
    };
}
