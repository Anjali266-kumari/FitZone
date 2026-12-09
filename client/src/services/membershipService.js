import api from './api';

export async function getCurrentMembership() {
  const { data } = await api.get('/memberships/current');
  return data;
}

export async function getMyMemberships() {
  const { data } = await api.get('/memberships/my');
  return data;
}
