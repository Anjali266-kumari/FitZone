import api from './api';

export async function getUserProfile() {
  const { data } = await api.get('/users/profile');
  return data;
}

export async function updateUserProfile(payload) {
  const { data } = await api.put('/users/profile', payload);
  return data;
}

export async function changeUserPassword(payload) {
  const { data } = await api.put('/users/change-password', payload);
  return data;
}
