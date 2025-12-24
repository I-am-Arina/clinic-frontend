import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { patientApi } from '../../api/patientApi';
import { doctorApi } from '../../api/doctorApi';
import { scheduleApi } from '../../api/scheduleApi';
import { reportApi } from '../../api/reportApi';
import { format } from 'date-fns';

const RegistrarDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    appointmentsToday: 0,
    pendingSchedules: 0
  });
  const [recentPatients, setRecentPatients] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Получаем статистику
      const doctors = await doctorApi.getAllDoctors();
      const patients = await patientApi.getAllPatients();

      // Получаем расписание на сегодня
      const today = format(new Date(), 'yyyy-MM-dd');
      // Здесь нужно получить общее расписание на сегодня

      setStats({
        totalDoctors: doctors.length,
        totalPatients: patients.length,
        appointmentsToday: 0, // Заменить реальными данными
        pendingSchedules: 0 // Заменить реальными данными
      });

      // Последние пациенты
      setRecentPatients(patients.slice(0, 5));

    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateStatisticsReport = async () => {
    try {
      const result = await reportApi.generateServiceReport(
        format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
        format(new Date(), 'yyyy-MM-dd')
      );

      if (result.success) {
        alert('Отчет по статистике успешно сгенерирован и скачан');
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
          <p>Загрузка данных...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Панель регистратора</h1>
        <p className="page-subtitle">Добро пожаловать, {user?.login}</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="stat-number">{stats.totalDoctors}</div>
          <div className="stat-label">Врачей в системе</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{stats.totalPatients}</div>
          <div className="stat-label">Пациентов</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{stats.appointmentsToday}</div>
          <div className="stat-label">Записей сегодня</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{stats.pendingSchedules}</div>
          <div className="stat-label">Ожидает подтверждения</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        {/* Последние пациенты */}
        <div className="card">
          <div className="card-header flex justify-between items-center">
            <h3 className="card-title">Последние пациенты</h3>
            <a href="/registrar/patients" className="btn btn-outline btn-sm">
              Все пациенты →
            </a>
          </div>
          <div className="card-body">
            {recentPatients.length === 0 ? (
              <p className="text-center text-gray-500">Нет пациентов</p>
            ) : (
              <div className="space-y-3">
                {recentPatients.map(patient => (
                  <div key={patient.id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{patient.fullName}</h4>
                      <p className="text-sm text-gray-600">Полис: {patient.policyNumber}</p>
                    </div>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => reportApi.generatePatientCardReport(patient.id)}
                    >
                      Отчет (PDF)
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Быстрые действия */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Быстрые действия</h3>
          </div>
          <div className="card-body">
            <div className="space-y-3">
              <button
                className="btn btn-primary w-full text-left"
                onClick={() => window.location.href = '/registrar/patients?action=create'}
              >
                + Зарегистрировать нового пациента
              </button>

              <button
                className="btn btn-success w-full text-left"
                onClick={() => window.location.href = '/registrar/schedules?action=create'}
              >
                📅 Создать запись в расписании
              </button>

              <button
                className="btn btn-outline w-full text-left"
                onClick={generateStatisticsReport}
              >
                📊 Сгенерировать статистический отчет
              </button>

              <button
                className="btn btn-outline w-full text-left"
                onClick={() => window.location.href = '/registrar/reports'}
              >
                📄 Управление отчетами
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Генерация отчетов */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Генерация отчетов (PDF)</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-3 gap-4">
            <button
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50"
              onClick={() => window.location.href = '/registrar/reports?type=patients'}
            >
              <div className="text-3xl mb-2">👥</div>
              <h4 className="font-semibold">Отчет по пациентам</h4>
              <p className="text-sm text-gray-600 mt-1">Полный список пациентов</p>
            </button>

            <button
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50"
              onClick={() => window.location.href = '/registrar/reports?type=doctors'}
            >
              <div className="text-3xl mb-2">👨‍⚕️</div>
              <h4 className="font-semibold">Отчет по врачам</h4>
              <p className="text-sm text-gray-600 mt-1">Штатное расписание</p>
            </button>

            <button
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50"
              onClick={() => window.location.href = '/registrar/reports?type=financial'}
            >
              <div className="text-3xl mb-2">💰</div>
              <h4 className="font-semibold">Финансовый отчет</h4>
              <p className="text-sm text-gray-600 mt-1">Доходы по услугам</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrarDashboard;