import api from './api';

export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function getAdminUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function toggleAdminUserStatus(userId) {
  const { data } = await api.patch(`/admin/users/${userId}/status`);
  return data;
}

export async function getAdminPlans() {
  const { data } = await api.get('/admin/plans');
  return data;
}

export async function createAdminPlan(payload) {
  const { data } = await api.post('/admin/plans', payload);
  return data;
}

export async function updateAdminPlan(planId, payload) {
  const { data } = await api.put(`/admin/plans/${planId}`, payload);
  return data;
}

export async function toggleAdminPlan(planId) {
  const { data } = await api.patch(`/admin/plans/${planId}/toggle`);
  return data;
}

export async function getAdminMemberships(params = {}) {
  const { data } = await api.get('/admin/memberships', { params });
  return data;
}

export async function getAdminPayments(params = {}) {
  const { data } = await api.get('/admin/payments', { params });
  return data;
}
