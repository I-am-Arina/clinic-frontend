import React, { useState, useEffect } from 'react';
import { appointmentApi } from '../../api/appointmentApi';
import { useAuth } from '../../context/AuthContext';
import { doctorApi } from '../../api/doctorApi';
import { scheduleApi } from '../../api/scheduleApi';
import { patientApi } from '../../api/patientApi';
import { reportApi } from '../../api/reportApi';
import { format } from 'date-fns';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [stats, setStats] = useState({
    patientsToday: 0,
    appointmentsToday: 0,
    totalPatients: 0,
    pendingReports: 0
  });
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      setLoading(true);

      // Получаем информацию о враче
      const doctorData = await doctorApi.getCurrentDoctor();
      setDoctor(doctorData);

      // Получаем расписание на сегодня
      const today = format(new Date(), 'yyyy-MM-dd');
      const scheduleData = await scheduleApi.getDoctorScheduleByDate(doctorData.id, today);
      setTodaySchedule(scheduleData);

      // Получаем статистику
      const appointments = await appointmentApi.getDoctorAppointments(doctorData.id);
      const patients = await patientApi.getAllPatients();

      setStats({
        patientsToday: scheduleData.length,
        appointmentsToday: scheduleData.filter(s => s.appointment).length,
        totalPatients: patients.length,
        pendingReports: appointments.filter(a => !a.diagnosis).length
      });

    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Проверяем тип файла (разрешаем только PNG и JPEG)
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      alert('Разрешены только PNG и JPEG файлы');
      return;
    }

    setSelectedFile(file);
  };

  const uploadFile = async (patientId) => {
    if (!selectedFile || !patientId) {
      alert('Выберите файл и пациента');
      return;
    }

    try {
      setUploadingFile(true);
      await patientApi.uploadFile(patientId, selectedFile);
      alert('Файл успешно загружен');
      setSelectedFile(null);
    } catch (error) {
      alert('Ошибка загрузки файла: ' + error.message);
    } finally {
      setUploadingFile(false);
    }
  };

  const generatePatientReport = async (patientId) => {
    try {
      const result = await reportApi.generatePatientCardReport(patientId);
      if (result.success) {
        alert('Отчет успешно сгенерирован и скачан');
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
        <h1 className="page-title">Панель врача</h1>
        <p className="page-subtitle">Добро пожаловать, {doctor?.fullName || user?.login}</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="stat-number">{stats.patientsToday}</div>
          <div className="stat-label">Пациентов сегодня</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{stats.appointmentsToday}</div>
          <div className="stat-label">Приемов сегодня</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{stats.totalPatients}</div>
          <div className="stat-label">Всего пациентов</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{stats.pendingReports}</div>
          <div className="stat-label">Отчетов к заполнению</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Блок расписания на сегодня */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Расписание на сегодня</h3>
          </div>
          <div className="card-body">
            {todaySchedule.length === 0 ? (
              <p className="text-center text-gray-500">На сегодня записей нет</p>
            ) : (
              <div className="doctor-list">
                {todaySchedule.map((schedule) => (
                  <div key={schedule.id} className="doctor-card">
                    <div className="doctor-info">
                      <h4 className="doctor-name">{schedule.patient?.fullName}</h4>
                      <p>Время: {schedule.time}</p>
                      <p>Статус: {schedule.status?.name}</p>
                      {schedule.appointment && (
                        <button
                          className="btn btn-outline btn-sm mt-2"
                          onClick={() => generatePatientReport(schedule.patient.id)}
                        >
                          Скачать отчет (PDF)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Блок загрузки файлов */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Загрузка файлов пациента (PNG/JPEG)</h3>
          </div>
          <div className="card-body">
            <div className="file-upload">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileUpload}
                accept=".png,.jpg,.jpeg"
                disabled={uploadingFile}
              />
              <label htmlFor="file-upload">
                {selectedFile ? (
                  <div>
                    <p>Выбран файл: {selectedFile.name}</p>
                    <p>Размер: {(selectedFile.size / 1024).toFixed(2)} KB</p>
                  </div>
                ) : (
                  <div>
                    <p>Нажмите для выбора файла</p>
                    <p>Разрешены PNG и JPEG файлы</p>
                  </div>
                )}
              </label>
            </div>

            {selectedFile && (
              <div className="mt-4">
                <label className="form-label">Выберите пациента:</label>
                <select className="form-input mb-4">
                  <option value="">Выберите пациента</option>
                  {/* Здесь будет список пациентов */}
                </select>

                <button
                  className="btn btn-primary"
                  onClick={() => uploadFile(1)} // Здесь нужен ID пациента
                  disabled={uploadingFile}
                >
                  {uploadingFile ? 'Загрузка...' : 'Загрузить файл'}
                </button>
              </div>
            )}

            {/* Инструкция */}
            <div className="mt-6 p-4 bg-gray-50 rounded">
              <h4 className="font-semibold mb-2">Инструкция:</h4>
              <ol className="list-decimal pl-5 text-sm">
                <li>Выберите PNG или JPEG файл</li>
                <li>Выберите пациента из списка</li>
                <li>Нажмите "Загрузить файл"</li>
                <li>Файл будет сохранен в системе и доступен в карте пациента</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Быстрые действия */}
      <div className="card mt-8">
        <div className="card-header">
          <h3 className="card-title">Быстрые действия</h3>
        </div>
        <div className="card-body">
          <div className="flex gap-4">
            <button
              className="btn btn-primary"
              onClick={() => window.location.href = '/doctor/schedule'}
            >
              Посмотреть полное расписание
            </button>

            <button
              className="btn btn-success"
              onClick={() => window.location.href = '/doctor/patients'}
            >
              Управление пациентами
            </button>

            <button
              className="btn btn-outline"
              onClick={() => window.location.href = '/doctor/reports'}
            >
              Генерация отчетов
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;