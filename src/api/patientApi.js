import api from './axiosConfig';

export const patientApi = {
  // Получить всех пациентов
  getAllPatients: async () => {
    const response = await api.get('/admin/patients');
    return response.data;
  },

  // Создать пациента
  createPatient: async (patient) => {
    const response = await api.post('/admin/patients', patient);
    return response.data;
  },

  // Обновить пациента
  updatePatient: async (id, patient) => {
    const response = await api.put(`/admin/patients/${id}`, patient);
    return response.data;
  },

  // Удалить пациента
  deletePatient: async (id) => {
    const response = await api.delete(`/admin/patients/${id}`);
    return response.data;
  },

  // Получить пациента по ID
  getPatientById: async (id) => {
    const response = await api.get(`/api/patients/${id}`);
    return response.data;
  },

  // Поиск пациентов
  searchPatients: async (query) => {
    const response = await api.get('/admin/patients/search', {
      params: { query }
    });
    return response.data;
  },

  // Загрузить файл пациента (PNG и другие)
  uploadFile: async (patientId, file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(
      `/api/patients/${patientId}/upload-file`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Скачать файл пациента
  downloadFile: async (filename) => {
    const response = await api.get(`/api/patients/files/${filename}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};