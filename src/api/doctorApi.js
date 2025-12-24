import api from './axiosConfig';

export const doctorApi = {
  // Получить всех врачей
  getAllDoctors: async () => {
    const response = await api.get('/admin/doctors');
    return response.data;
  },

  // Получить врача по ID
  getDoctorById: async (id) => {
    const response = await api.get(`/api/doctors/${id}`);
    return response.data;
  },

  // Получить текущего врача
  getCurrentDoctor: async () => {
    const response = await api.get('/api/doctors/current');
    return response.data;
  },

  // Поиск врачей
  searchDoctors: async (query) => {
    const response = await api.get('/api/doctors/search', {
      params: { query }
    });
    return response.data;
  },
};