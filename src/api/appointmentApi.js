import api from './axiosConfig';

export const appointmentApi = {
  // Создать прием
  createAppointment: async (appointment) => {
    const response = await api.post('/api/appointments', appointment);
    return response.data;
  },

  // Обновить прием
  updateAppointment: async (id, appointment) => {
    const response = await api.put(`/api/appointments/${id}`, appointment);
    return response.data;
  },

  // Получить прием по ID
  getAppointmentById: async (id) => {
    const response = await api.get(`/api/appointments/${id}`);
    return response.data;
  },

  // Получить приемы пациента
  getPatientAppointments: async (patientId) => {
    const response = await api.get(`/api/appointments/patient/${patientId}`);
    return response.data;
  },

  // Получить приемы врача
  getDoctorAppointments: async (doctorId) => {
    const response = await api.get(`/api/appointments/doctor/${doctorId}`);
    return response.data;
  },

  // Добавить диагноз
  addDiagnosis: async (id, diagnosisId, customDiagnosis) => {
    const response = await api.post(`/api/appointments/${id}/diagnosis`, null, {
      params: { diagnosisId, customDiagnosis }
    });
    return response.data;
  },

  // Добавить назначения
  addPrescriptions: async (id, prescriptions) => {
    const response = await api.post(`/api/appointments/${id}/prescriptions`, null, {
      params: { prescriptions }
    });
    return response.data;
  },
};