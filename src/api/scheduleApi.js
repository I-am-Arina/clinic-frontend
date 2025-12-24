import api from './axiosConfig';

export const scheduleApi = {
  // Получить все расписания
  getAllSchedules: async () => {
    const response = await api.get('/admin/schedules');
    return response.data;
  },

  // Получить расписание врача
  getDoctorSchedule: async (doctorId) => {
    const response = await api.get(`/api/schedules/doctor/${doctorId}`);
    return response.data;
  },

  // Получить расписание врача по дате
  getDoctorScheduleByDate: async (doctorId, date) => {
    const response = await api.get(`/api/schedules/doctor/${doctorId}/date/${date}`);
    return response.data;
  },

  // Создать расписание
  createSchedule: async (schedule) => {
    const response = await api.post('/admin/schedules', schedule);
    return response.data;
  },

  // Обновить расписание
  updateSchedule: async (id, schedule) => {
    const response = await api.put(`/api/schedules/${id}`, schedule);
    return response.data;
  },

  // Удалить расписание
  deleteSchedule: async (id) => {
    const response = await api.delete(`/admin/schedules/${id}`);
    return response.data;
  },

  // Получить доступные слоты
  getAvailableSlots: async (doctorId, date) => {
    const response = await api.get(`/api/schedules/available/${doctorId}`, {
      params: { date }
    });
    return response.data;
  },

  // Изменить статус расписания
  changeStatus: async (id, statusId) => {
    const response = await api.patch(`/api/schedules/${id}/status/${statusId}`);
    return response.data;
  },
};