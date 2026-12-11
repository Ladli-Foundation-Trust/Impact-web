import apiClient from './client';

// In-app notifications (the bell), shared with Skillforall: same account,
// same list. Challenge journey messages have type 'challenge' and
// meta.buttons [{ label, path }].
export const fetchNotifications = ({ page = 1, limit = 20 } = {}) =>
  apiClient
    .get('/notifications', { params: { page, limit } })
    .then((r) => ({
      items: r.data?.data?.notifications || [],
      unreadCount: r.data?.unreadCount || 0,
    }));

export const markNotificationRead = (id) => apiClient.patch(`/notifications/${id}`).then((r) => r.data);
export const markAllNotificationsRead = () => apiClient.patch('/notifications/read-all').then((r) => r.data);
