import React, { useState, useEffect } from 'react';
import { scheduleApi } from '../../api/scheduleApi';
import { doctorApi } from '../../api/doctorApi';
import { patientApi } from '../../api/patientApi';
import Modal from '../../components/common/Modal';
import ScheduleForm from '../../components/forms/ScheduleForm';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { format, parseISO, isToday, isTomorrow, isPast } from 'date-fns';

const ScheduleManagement = () => {
  const [schedules, setSchedules] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [filterDate, setFilterDate] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterSchedules();
  }, [searchQuery, filterDate, filterDoctor, schedules]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [schedulesData, doctorsData, patientsData] = await Promise.all([
        scheduleApi.getAllSchedules(),
        doctorApi.getAllDoctors(),
        patientApi.getAllPatients()
      ]);

      setSchedules(schedulesData);
      setFilteredSchedules(schedulesData);
      setDoctors(doctorsData);
      setPatients(patientsData);

      // Устанавливаем сегодняшнюю дату по умолчанию
      setFilterDate(format(new Date(), 'yyyy-MM-dd'));

    } catch (err) {
      setError('Ошибка загрузки данных');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterSchedules = () => {
    let filtered = schedules;

    // Фильтр по дате
    if (filterDate) {
      filtered = filtered.filter(schedule =>
        schedule.date === filterDate
      );
    }

    // Фильтр по врачу
    if (filterDoctor) {
      filtered = filtered.filter(schedule =>
        schedule.doctor?.id === parseInt(filterDoctor)
      );
    }

    // Поиск по запросу
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(schedule =>
        schedule.doctor?.fullName?.toLowerCase().includes(query) ||
        schedule.patient?.fullName?.toLowerCase().includes(query) ||
        schedule.patient?.policyNumber?.toLowerCase().includes(query)
      );
    }

    setFilteredSchedules(filtered);
  };

  const handleCreate = () => {
    setSelectedSchedule(null);
    setShowModal(true);
  };

  const handleEdit = (schedule) => {
    setSelectedSchedule(schedule);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить запись в расписании?')) {
      try {
        await scheduleApi.deleteSchedule(id);
        setSchedules(schedules.filter(s => s.id !== id));
        alert('Запись успешно удалена');
      } catch (err) {
        alert(err.response?.data?.message || 'Ошибка при удалении записи');
      }
    }
  };

  const handleSubmit = async (scheduleData) => {
    try {
      if (selectedSchedule) {
        const updated = await scheduleApi.updateSchedule(selectedSchedule.id, scheduleData);
        setSchedules(schedules.map(s => s.id === updated.id ? updated : s));
      } else {
        const created = await scheduleApi.createSchedule(scheduleData);
        setSchedules([...schedules, created]);
      }
      setShowModal(false);
      alert('Расписание успешно сохранено');
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка сохранения расписания');
    }
  };

  const handleStatusChange = async (scheduleId, newStatusId) => {
    try {
      await scheduleApi.changeStatus(scheduleId, newStatusId);
      const updated = schedules.map(schedule =>
        schedule.id === scheduleId
          ? { ...schedule, status: { ...schedule.status, id: newStatusId } }
          : schedule
      );
      setSchedules(updated);
      alert('Статус успешно изменен');
    } catch (err) {
      alert('Ошибка изменения статуса');
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'запланировано':
        return 'bg-blue-100 text-blue-800';
      case 'подтверждено':
        return 'bg-green-100 text-green-800';
      case 'отменено':
        return 'bg-red-100 text-red-800';
      case 'завершено':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDateCategory = (dateString) => {
    const date = parseISO(dateString);
    if (isToday(date)) return 'today';
    if (isTomorrow(date)) return 'tomorrow';
    if (isPast(date)) return 'past';
    return 'future';
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Загрузка расписания...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Управление расписанием</h1>
        <p className="page-subtitle">Создание и редактирование записей на прием</p>
      </div>

      {/* Фильтры */}
      <div className="card mb-8">
        <div className="card-body">
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div>
              <label className="form-label">Дата</label>
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Врач</label>
              <select
                className="form-input"
                value={filterDoctor}
                onChange={(e) => setFilterDoctor(e.target.value)}
              >
                <option value="">Все врачи</option>
                {doctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="form-label">Поиск</label>
              <Input
                type="text"
                placeholder="Поиск по врачу, пациенту или номеру полиса..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div>
              <span className="text-gray-600">
                Найдено записей: {filteredSchedules.length}
              </span>
            </div>

            <Button onClick={handleCreate} variant="primary">
              + Создать запись
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <div className="form-error mb-4">{error}</div>
      )}

      {/* Список записей */}
      <div className="space-y-4">
        {filteredSchedules.length === 0 ? (
          <div className="card">
            <div className="card-body text-center p-12">
              <p className="text-gray-500 text-lg">Записей не найдено</p>
              <p className="text-gray-400 mt-2">Измените параметры фильтра или создайте новую запись</p>
            </div>
          </div>
        ) : (
          filteredSchedules.map(schedule => {
            const dateCategory = getDateCategory(schedule.date);
            const dateClass = {
              today: 'border-l-4 border-green-500',
              tomorrow: 'border-l-4 border-yellow-500',
              past: 'border-l-4 border-gray-300',
              future: 'border-l-4 border-blue-500'
            }[dateCategory];

            return (
              <div key={schedule.id} className={`card ${dateClass}`}>
                <div className="card-body">
                  <div className="flex justify-between items-start">
                    <div className="flex-grow">
                      <div className="flex items-center gap-4 mb-3">
                        <h3 className="text-lg font-semibold">
                          {format(parseISO(schedule.date), 'dd.MM.yyyy')} в {schedule.time}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(schedule.status?.name)}`}>
                          {schedule.status?.name || 'Не указан'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium text-gray-700 mb-1">Врач</h4>
                          <p className="text-gray-900">
                            {schedule.doctor?.fullName}
                            {schedule.doctor?.specialization && ` (${schedule.doctor.specialization})`}
                          </p>
                          {schedule.doctor?.officeNumber && (
                            <p className="text-sm text-gray-600">Кабинет: {schedule.doctor.officeNumber}</p>
                          )}
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-700 mb-1">Пациент</h4>
                          <p className="text-gray-900">{schedule.patient?.fullName}</p>
                          <p className="text-sm text-gray-600">Полис: {schedule.patient?.policyNumber}</p>
                          {schedule.patient?.phone && (
                            <p className="text-sm text-gray-600">Тел: {schedule.patient.phone}</p>
                          )}
                        </div>
                      </div>

                      {schedule.appointment && (
                        <div className="mt-4 p-3 bg-gray-50 rounded">
                          <h4 className="font-medium text-gray-700 mb-1">Информация о приеме</h4>
                          {schedule.appointment.diagnosis && (
                            <p className="text-sm">Диагноз: {schedule.appointment.diagnosis.name}</p>
                          )}
                          {schedule.appointment.customDiagnosis && (
                            <p className="text-sm">Диагноз: {schedule.appointment.customDiagnosis}</p>
                          )}
                          {schedule.appointment.prescriptions && (
                            <p className="text-sm">Назначения: {schedule.appointment.prescriptions}</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(schedule)}
                        >
                          Редактировать
                        </Button>

                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(schedule.id)}
                        >
                          Удалить
                        </Button>
                      </div>

                      {/* Управление статусом */}
                      <div className="mt-2">
                        <label className="form-label text-sm">Изменить статус:</label>
                        <select
                          className="form-input text-sm py-1"
                          value={schedule.status?.id}
                          onChange={(e) => handleStatusChange(schedule.id, parseInt(e.target.value))}
                        >
                          <option value={1}>Запланировано</option>
                          <option value={2}>Подтверждено</option>
                          <option value={3}>Отменено</option>
                          <option value={4}>Завершено</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-4 gap-6 mt-8">
        <div className="stat-card">
          <div className="stat-number">{schedules.length}</div>
          <div className="stat-label">Всего записей</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {schedules.filter(s => getDateCategory(s.date) === 'today').length}
          </div>
          <div className="stat-label">На сегодня</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {schedules.filter(s => s.status?.name === 'Подтверждено').length}
          </div>
          <div className="stat-label">Подтверждено</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {schedules.filter(s => s.appointment).length}
          </div>
          <div className="stat-label">Проведено приемов</div>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedSchedule ? 'Редактировать запись' : 'Создать новую запись'}
        size="lg"
      >
        <ScheduleForm
          schedule={selectedSchedule}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
};

export default ScheduleManagement;