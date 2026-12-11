import apiClient from './client';

// Hall of Fame. { published, winners: [{ track, prize, name, state, institution, amount }] }
export const fetchWinners = () => apiClient.get('/impact/winners').then((r) => r.data?.data);
