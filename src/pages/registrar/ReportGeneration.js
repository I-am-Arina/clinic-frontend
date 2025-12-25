import React, { useState } from 'react';
import { reportApi } from '../../api/reportApi';
import { patientApi } from '../../api/patientApi';
import { doctorApi } from '../../api/doctorApi';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const ReportGeneration = () => {
  const [reportType, setReportType] = useState('patient');
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [generating, setGenerating] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  React.useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [patientsData, doctorsData] = await Promise.all([
        patientApi.getAllPatients(),
        doctorApi.getAllDoctors()
      ]);
      setPatients(patientsData);
      setDoctors(doctorsData);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      let result;

      switch (reportType) {
        case 'patient':
          if (!patientId) {
            alert('Выберите пациента');
            return;
          }
          result = await reportApi.generateMedicalHistoryReport(patientId);
          break;

        case 'doctor':
          if (!doctorId) {
            alert('Выберите врача');
            return;
          }
          if (!startDate || !endDate) {
            alert('Выберите период');
            return;
          }
          result = await reportApi.generateDoctorScheduleReport(doctorId, startDate, endDate);
          break;

        case 'services':
          if (!startDate || !endDate) {
            alert('Выберите период');
            return;
          }
          result = await reportApi.generateServiceReport(startDate, endDate);
          break;

        case 'statistics':
          // Генерация статистического отчета
          result = await reportApi.generateServiceReport(startDate || '2024-01-01', endDate || new Date().toISOString().split('T')[0]);
          break;

        default:
          alert('Выберите тип отчета');
          return;
      }

      if (result.success) {
        alert('Отчет успешно сгенерирован и скачан');
      } else {
        alert('Ошибка генерации отчета: ' + result.error);
      }
    } catch (error) {
      alert('Ошибка: ' + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const setDefaultDates = () => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    setStartDate(firstDayOfMonth.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  };

  React.useEffect(() => {
    if (reportType === 'doctor' || reportType === 'services' || reportType === 'statistics') {
      setDefaultDates();
    }
  }, [reportType]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Генерация отчетов</h1>
        <p className="page-subtitle">Создание PDF отчетов для административных нужд</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Выбор типа отчета</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-4 gap-4 mb-8">
            <button
              className={`flex flex-col items-center p-6 border rounded-lg transition-all ${
                reportType === 'patient'
                  ? 'border-primary-color bg-primary-color bg-opacity-10'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => setReportType('patient')}
            >
              <div className="text-4xl mb-3">👤</div>
              <h4 className="font-semibold">Карта пациента</h4>
              <p className="text-sm text-gray-600 mt-2">Полная медицинская история</p>
            </button>

            <button
              className={`flex flex-col items-center p-6 border rounded-lg transition-all ${
                reportType === 'doctor'
                  ? 'border-primary-color bg-primary-color bg-opacity-10'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => setReportType('doctor')}
            >
              <div className="text-4xl mb-3">📅</div>
              <h4 className="font-semibold">Расписание врача</h4>
              <p className="text-sm text-gray-600 mt-2">График работы за период</p>
            </button>

            <button
              className={`flex flex-col items-center p-6 border rounded-lg transition-all ${
                reportType === 'services'
                  ? 'border-primary-color bg-primary-color bg-opacity-10'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => setReportType('services')}
            >
              <div className="text-4xl mb-3">💼</div>
              <h4 className="font-semibold">Оказанные услуги</h4>
              <p className="text-sm text-gray-600 mt-2">Отчет по медицинским услугам</p>
            </button>

            <button
              className={`flex flex-col items-center p-6 border rounded-lg transition-all ${
                reportType === 'statistics'
                  ? 'border-primary-color bg-primary-color bg-opacity-10'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => setReportType('statistics')}
            >
              <div className="text-4xl mb-3">📊</div>
              <h4 className="font-semibold">Статистика</h4>
              <p className="text-sm text-gray-600 mt-2">Общая статистика поликлиники</p>
            </button>
          </div>

          {/* Параметры отчета */}
          <div className="border-t pt-8">
            <h4 className="text-lg font-semibold mb-6">Параметры отчета</h4>

            <div className="grid grid-cols-2 gap-8">
              <div>
                {reportType === 'patient' && (
                  <div className="form-group">
                    <label className="form-label">Выберите пациента</label>
                    <select
                      className="form-input"
                      value={patientId}
                      onChange={(e) => setPatientId(e.target.value)}
                      disabled={generating}
                    >
                      <option value="">Выберите пациента</option>
                      {patients.map(patient => (
                        <option key={patient.id} value={patient.id}>
                          {patient.fullName} (Полис: {patient.policyNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {reportType === 'doctor' && (
                  <div className="space-y-4">
                    <div className="form-group">
                      <label className="form-label">Выберите врача</label>
                      <select
                        className="form-input"
                        value={doctorId}
                        onChange={(e) => setDoctorId(e.target.value)}
                        disabled={generating}
                      >
                        <option value="">Выберите врача</option>
                        {doctors.map(doctor => (
                          <option key={doctor.id} value={doctor.id}>
                            {doctor.fullName} ({doctor.specialization})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {(reportType === 'services' || reportType === 'statistics') && (
                  <div className="form-group">
                    <label className="form-label">Описание отчета</label>
                    <p className="text-sm text-gray-600 mt-2">
                      {reportType === 'services'
                        ? 'Отчет содержит информацию обо всех оказанных медицинских услугах за выбранный период с детализацией по пациентам и врачам.'
                        : 'Статистический отчет содержит аналитику по работе поликлиники: количество пациентов, посещений, популярные услуги и другая статистика.'}
                    </p>
                  </div>
                )}
              </div>

              <div>
                {(reportType === 'doctor' || reportType === 'services' || reportType === 'statistics') && (
                  <div className="space-y-4">
                    <div className="form-group">
                      <label className="form-label">Период отчета</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="form-label text-sm">Дата начала</label>
                          <Input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            disabled={generating}
                          />
                        </div>

                        <div>
                          <label className="form-label text-sm">Дата окончания</label>
                          <Input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            disabled={generating}
                          />
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={setDefaultDates}
                        className="mt-2"
                      >
                        Установить текущий месяц
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Кнопка генерации */}
          <div className="mt-8 pt-8 border-t">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold mb-2">Генерация PDF отчета</h4>
                <p className="text-sm text-gray-600">
                  Отчет будет скачан автоматически в формате PDF
                </p>
              </div>

              <Button
                variant="primary"
                size="lg"
                onClick={handleGenerate}
                disabled={generating}
                loading={generating}
              >
                {generating ? 'Генерация...' : 'Сгенерировать и скачать отчет'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Примеры отчетов */}
      <div className="card mt-8">
        <div className="card-header">
          <h3 className="card-title">Примеры готовых отчетов</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-3 gap-6">
            <div className="border rounded-lg p-6">
              <h4 className="font-semibold mb-3">📋 Карта пациента</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Личные данные пациента</li>
                <li>• История посещений</li>
                <li>• Диагнозы и назначения</li>
                <li>• Результаты анализов</li>
                <li>• Прикрепленные файлы</li>
              </ul>
            </div>

            <div className="border rounded-lg p-6">
              <h4 className="font-semibold mb-3">📅 Расписание врача</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• График работы врача</li>
                <li>• Список пациентов</li>
                <li>• Время приемов</li>
                <li>• Статусы записей</li>
                <li>• Статистика загрузки</li>
              </ul>
            </div>

            <div className="border rounded-lg p-6">
              <h4 className="font-semibold mb-3">💰 Финансовый отчет</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Оказанные услуги</li>
                <li>• Стоимость услуг</li>
                <li>• Статистика по дням</li>
                <li>• Популярные услуги</li>
                <li>• Общая выручка</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportGeneration;