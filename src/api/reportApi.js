import api from './axiosConfig';
import { saveAs } from 'file-saver';

export const reportApi = {
  // Сгенерировать отчет по истории болезни пациента (PDF)
  generatePatientCardReport: async (patientId) => {
    try {
      const response = await api.get(`/api/reports/patient-card/${patientId}`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      saveAs(blob, `patient-card-${patientId}.pdf`);

      return { success: true };
    } catch (error) {
      console.error('Ошибка генерации отчета:', error);
      return { success: false, error: error.message };
    }
  },

  // Сгенерировать отчет по расписанию врача (PDF)
  generateDoctorScheduleReport: async (doctorId, startDate, endDate) => {
    try {
      const response = await api.get(`/api/reports/doctor-schedule/${doctorId}`, {
        responseType: 'blob',
        params: { startDate, endDate }
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      saveAs(blob, `doctor-schedule-${doctorId}.pdf`);

      return { success: true };
    } catch (error) {
      console.error('Ошибка генерации отчета:', error);
      return { success: false, error: error.message };
    }
  },

  // Сгенерировать отчет по услугам (PDF)
  generateServiceReport: async (startDate, endDate) => {
    try {
      const response = await api.get('/api/reports/services', {
        responseType: 'blob',
        params: { startDate, endDate }
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      saveAs(blob, `services-report-${new Date().toISOString().split('T')[0]}.pdf`);

      return { success: true };
    } catch (error) {
      console.error('Ошибка генерации отчета:', error);
      return { success: false, error: error.message };
    }
  },

  // Сгенерировать отчет по истории болезни пациента через админку
  generateMedicalHistoryReport: async (patientId) => {
    try {
      const response = await api.get(`/admin/reports/patient-card/${patientId}`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      saveAs(blob, `medical-history-${patientId}.pdf`);

      return { success: true };
    } catch (error) {
      console.error('Ошибка генерации отчета:', error);
      return { success: false, error: error.message };
    }
  },
};