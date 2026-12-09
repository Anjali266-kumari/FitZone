import api from './api';

export async function createOrder(planId) {
  const { data } = await api.post('/payments/create-order', { planId });
  return data;
}

export async function verifyPayment(payload) {
  const { data } = await api.post('/payments/verify', payload);
  return data;
}

export async function recordFailure(payload) {
  const { data } = await api.post('/payments/failure', payload);
  return data;
}

export async function getMyPayments() {
  const { data } = await api.get('/payments/my');
  return data;
}
