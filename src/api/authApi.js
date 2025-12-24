import api from './axiosConfig';

export const authApi = {
  // Вход
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  // Регистрация врача
  registerDoctor: async (data) => {
    const response = await api.post('/api/auth/register/doctor', data.request, {
      params: {
        fullName: data.fullName,
        specialization: data.specialization
      }
    });
    return response.data;
  },

  // Регистрация регистратора
  registerRegistrar: async (data) => {
    const response = await api.post('/api/auth/register/registrar', data.request, {
      params: { fullName: data.fullName }
    });
    return response.data;
  },

  // Получить текущую роль
  getCurrentRole: async () => {
    const response = await api.get('/api/auth/current-role');
    return response.data;
  },
};