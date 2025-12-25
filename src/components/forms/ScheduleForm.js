import React, { useState, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import { doctorApi } from '../../api/doctorApi';
import { patientApi } from '../../api/patientApi';

const ScheduleForm = ({ schedule, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    doctorId: schedule?.doctor?.id || '',
    patientId: schedule?.patient?.id || '',
    date: schedule?.date ? schedule.date.split('T')[0] : new Date().toISOString().split('T')[0],
    time: schedule?.time || '09:00',
    statusId: schedule?.status?.id || 1
  });

  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [doctorsData, patientsData] = await Promise.all([
        doctorApi.getAllDoctors(),
        patientApi.getAllPatients()
      ]);

      setDoctors(doctorsData);
      setPatients(patientsData);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.doctorId) {
      newErrors.doctorId = 'Выберите врача';
    }

    if (!formData.patientId) {
      newErrors.patientId = 'Выберите пациента';
    }

    if (!formData.date) {
      newErrors.date = 'Выберите дату';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.date = 'Нельзя создавать записи на прошедшие даты';
      }
    }

    if (!formData.time) {
      newErrors.time = 'Выберите время';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const scheduleData = {
        doctor: { id: parseInt(formData.doctorId) },
        patient: { id: parseInt(formData.patientId) },
        status: { id: parseInt(formData.statusId) },
        date: formData.date,
        time: formData.time
      };

      await onSubmit(scheduleData);
    } catch (error) {
      console.error('Ошибка сохранения расписания:', error);
      setErrors({ submit: error.message || 'Ошибка сохранения' });
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  const statusOptions = [
    { id: 1, name: 'Запланировано' },
    { id: 2, name: 'Подтверждено' },
    { id: 3, name: 'Отменено' },
    { id: 4, name: 'Завершено' }
  ];

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {errors.submit && (
        <div className="mb-4 p-3 bg-danger-color bg-opacity-10 text-danger-color rounded">
          {errors.submit}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="form-label">Врач *</label>
          <select
            name="doctorId"
            value={formData.doctorId}
            onChange={handleChange}
            className={`form-input ${errors.doctorId ? 'border-danger-color' : ''}`}
            disabled={loading}
            required
          >
            <option value="">Выберите врача</option>
            {doctors.map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.fullName} ({doctor.specialization})
              </option>
            ))}
          </select>
          {errors.doctorId && (
            <div className="form-error">{errors.doctorId}</div>
          )}
        </div>

        <div>
          <label className="form-label">Пациент *</label>
          <select
            name="patientId"
            value={formData.patientId}
            onChange={handleChange}
            className={`form-input ${errors.patientId ? 'border-danger-color' : ''}`}
            disabled={loading}
            required
          >
            <option value="">Выберите пациента</option>
            {patients.map(patient => (
              <option key={patient.id} value={patient.id}>
                {patient.fullName} (Полис: {patient.policyNumber})
              </option>
            ))}
          </select>
          {errors.patientId && (
            <div className="form-error">{errors.patientId}</div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input
              label="Дата *"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              error={errors.date}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="form-label">Время *</label>
            <select
              name="time"
              value={formData.time}
              onChange={handleChange}
              className={`form-input ${errors.time ? 'border-danger-color' : ''}`}
              disabled={loading}
              required
            >
              {timeSlots.map(time => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
            {errors.time && (
              <div className="form-error">{errors.time}</div>
            )}
          </div>
        </div>

        <div>
          <label className="form-label">Статус</label>
          <select
            name="statusId"
            value={formData.statusId}
            onChange={handleChange}
            className="form-input"
            disabled={loading}
          >
            {statusOptions.map(status => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Отмена
        </Button>

        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={loading}
        >
          {schedule ? 'Сохранить изменения' : 'Создать запись'}
        </Button>
      </div>
    </form>
  );
};

export default ScheduleForm;