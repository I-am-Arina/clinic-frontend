import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { scheduleApi } from '../../api/scheduleApi';
import { doctorApi } from '../../api/doctorApi';
import { reportApi } from '../../api/reportApi';

const MySchedule = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [doctor, setDoctor] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchDoctorAndSchedule();
  }, [currentMonth]);

  const fetchDoctorAndSchedule = async () => {
    try {
      setLoading(true);

      // Получаем информацию о враче
      const doctorData = await doctorApi.getCurrentDoctor();
      setDoctor(doctorData);

      // Получаем расписание на месяц
      const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd');

      // Здесь нужно реализовать получение расписания за период
      // Для демо используем расписание на выбранную дату
      const scheduleData = await scheduleApi.getDoctorScheduleByDate(
        doctorData.id,
        format(selectedDate, 'yyyy-MM-dd')
      );

      setSchedule(scheduleData);

    } catch (error) {
      console.error('Ошибка загрузки расписания:', error);
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    // Загружаем расписание на выбранную дату
    fetchScheduleForDate(date);
  };

  const fetchScheduleForDate = async (date) => {
    try {
      if (!doctor) return;

      const dateStr = format(date, 'yyyy-MM-dd');
      const scheduleData = await scheduleApi.getDoctorScheduleByDate(doctor.id, dateStr);
      setSchedule(scheduleData);
    } catch (error) {
      console.error('Ошибка загрузки расписания:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const generateMonthlyReport = async () => {
    try {
      if (!doctor) return;

      const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd');

      const result = await reportApi.generateDoctorScheduleReport(doctor.id, start, end);

      if (result.success) {
        alert('Отчет по расписанию успешно сгенерирован и скачан');
      } else {
        alert('Ошибка генерации отчета: ' + result.error);
      }
    } catch (error) {
      alert('Ошибка: ' + error.message);
    }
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

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Мое расписание</h1>
        <p className="page-subtitle">Управление вашим рабочим графиком</p>
      </div>

      <div className="card mb-8">
        <div className="card-header flex justify-between items-center">
          <div>
            <h3 className="card-title">
              {format(currentMonth, 'LLLL yyyy', { locale: ru })}
            </h3>
          </div>
          <div className="flex gap-2">
            <button
              className="btn btn-secondary"
              onClick={() => navigateMonth(-1)}
            >
              ← Предыдущий
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentMonth(new Date())}
            >
              Сегодня
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigateMonth(1)}
            >
              Следующий →
            </button>
            <button
              className="btn btn-primary"
              onClick={generateMonthlyReport}
            >
              Скачать отчет (PDF)
            </button>
          </div>
        </div>

        <div className="card-body">
          {/* Календарь */}
          <div className="calendar mb-8">
            <div className="calendar-header">
              {weekDays.map(day => (
                <div key={day}>{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthDays.map(day => {
                const isToday = isSameDay(day, new Date());
                const isSelected = isSameDay(day, selectedDate);
                const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                return (
                  <div
                    key={day.toString()}
                    className={`calendar-day ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''} ${isSelected ? 'border-2 border-primary' : ''}`}
                    onClick={() => handleDateSelect(day)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="flex justify-between mb-2">
                      <span className={isToday ? 'font-bold' : ''}>
                        {format(day, 'd')}
                      </span>
                    </div>

                    {/* Здесь можно добавить события дня */}
                    {/* Для демо просто показываем количество записей */}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Расписание на выбранную дату */}
          <div>
            <h4 className="text-lg font-semibold mb-4">
              Расписание на {format(selectedDate, 'dd.MM.yyyy')}
            </h4>

            {schedule.length === 0 ? (
              <p className="text-center text-gray-500 p-8">
                На эту дату записей нет
              </p>
            ) : (
              <div className="space-y-4">
                {schedule.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="font-semibold">{item.patient?.fullName}</h5>
                        <p className="text-sm text-gray-600">
                          Время: {item.time} | Кабинет: {doctor?.officeNumber || 'Не указан'}
                        </p>
                        {item.appointment && (
                          <div className="mt-2">
                            <span className={`inline-block px-2 py-1 rounded text-xs ${getStatusColor(item.status?.code)}`}>
                              Прием завершен
                            </span>
                            {item.appointment.diagnosis && (
                              <p className="text-sm mt-1">
                                Диагноз: {item.appointment.diagnosis.name}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(item.status?.code)}`}>
                          {item.status?.name}
                        </span>

                        {item.appointment && (
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => window.location.href = `/doctor/appointments/${item.appointment.id}`}
                          >
                            Детали
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Информация о доступности */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Информация о доступности</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm">Подтверждено</p>
            </div>
            <div className="text-center">
              <div className="w-4 h-4 bg-yellow-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm">Ожидание</p>
            </div>
            <div className="text-center">
              <div className="w-4 h-4 bg-red-500 rounded-full mx-auto mb-2"></div>
              <p className="text-sm">Отменено</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MySchedule;