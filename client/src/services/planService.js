import api from './api';

export async function getActivePlans() {
  const { data } = await api.get('/plans');
  return data;
}

export async function getActivePlanById(id) {
  const { data } = await api.get(`/plans/${id}`);
  return data;
}
