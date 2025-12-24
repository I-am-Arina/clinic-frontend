import React, { useState } from 'react';
import { reportApi } from '../../api/reportApi';
import { format } from 'date-fns';

const ReportsPage = () => {
  const [reportType, setReportType] = useState('patient');
  const [patientId, setPatientId] = useState('');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [generating, setGenerating] = useState(false);
  const [doctorId] = useState(1); // В реальном приложении получаем из контекста

  const generateReport = async () => {
    try {
      setGenerating(true);

      let result;

      switch (reportType) {
        case 'patient':
          if (!patientId) {
            alert('Введите ID пациента');
            return;
          }
          result = await reportApi.generatePatientCardReport(patientId);
          break;

        case 'schedule':
          result = await reportApi.generateDoctorScheduleReport(
            doctorId,
            startDate,
            endDate
          );
          break;

        case 'service':
          result = await reportApi.generateServiceReport(startDate, endDate);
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

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Генерация отчетов</h1>
        <p className="page-subtitle">Создание и скачивание PDF отчетов</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Параметры отчета</h3>
        </div>

        <div className="card-body">
          <div className="grid grid-cols-2 gap-8">
            {/* Выбор типа отчета */}
            <div>
              <h4 className="font-semibold mb-4">Тип отчета</h4>

              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="reportType"
                    value="patient"
                    checked={reportType === 'patient'}
                    onChange={(e) => setReportType(e.target.value)}
                    className="mr-2"
                  />
                  <span>История болезни пациента</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="radio"
                    name="reportType"
                    value="schedule"
                    checked={reportType === 'schedule'}
                    onChange={(e) => setReportType(e.target.value)}
                    className="mr-2"
                  />
                  <span>Расписание врача</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="radio"
                    name="reportType"
                    value="service"
                    checked={reportType === 'service'}
                    onChange={(e) => setReportType(e.target.value)}
                    className="mr-2"
                  />
                  <span>Отчет по оказанным услугам</span>
                </label>
              </div>
            </div>

            {/* Параметры в зависимости от типа */}
            <div>
              {reportType === 'patient' ? (
                <div>
                  <h4 className="font-semibold mb-4">Данные пациента</h4>
                  <div className="form-group">
                    <label className="form-label">ID пациента</label>
                    <input
                      type="number"
                      className="form-input"
                      value={patientId}
                      onChange={(e) => setPatientId(e.target.value)}
                      placeholder="Введите ID пациента"
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Отчет содержит полную историю болезни пациента, диагнозы и назначения.
                  </p>
                </div>
              ) : (
                <div>
                  <h4 className="font-semibold mb-4">Период отчета</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label">Дата начала</label>
                      <input
                        type="date"
                        className="form-input"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Дата окончания</label>
                      <input
                        type="date"
                        className="form-input"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                  </div>

                  {reportType === 'schedule' && (
                    <p className="text-sm text-gray-600 mt-2">
                      Отчет содержит расписание на выбранный период с информацией о пациентах.
                    </p>
                  )}

                  {reportType === 'service' && (
                    <p className="text-sm text-gray-600 mt-2">
                      Отчет содержит информацию об оказанных услугах за период.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Кнопка генерации */}
          <div className="mt-8 pt-6 border-t">
            <button
              className="btn btn-primary"
              onClick={generateReport}
              disabled={generating}
            >
              {generating ? (
                <>
                  <span className="spinner mr-2"></span>
                  Генерация отчета...
                </>
              ) : (
                'Сгенерировать и скачать PDF отчет'
              )}
            </button>

            <p className="text-sm text-gray-600 mt-4">
              Отчет будет автоматически скачан в формате PDF. Для просмотра необходим PDF ридер.
            </p>
          </div>
        </div>
      </div>

      {/* Примеры отчетов */}
      <div className="card mt-8">
        <div className="card-header">
          <h3 className="card-title">Примеры отчетов</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-3 gap-6">
            <div className="border rounded-lg p-4 text-center hover:bg-gray-50 cursor-pointer">
              <div className="text-4xl mb-3">📋</div>
              <h4 className="font-semibold mb-2">Карта пациента</h4>
              <p className="text-sm text-gray-600">
                Полная медицинская история с диагнозами
              </p>
            </div>

            <div className="border rounded-lg p-4 text-center hover:bg-gray-50 cursor-pointer">
              <div className="text-4xl mb-3">📅</div>
              <h4 className="font-semibold mb-2">Расписание</h4>
              <p className="text-sm text-gray-600">
                Ежедневное или ежемесячное расписание
              </p>
            </div>

            <div className="border rounded-lg p-4 text-center hover:bg-gray-50 cursor-pointer">
              <div className="text-4xl mb-3">💰</div>
              <h4 className="font-semibold mb-2">Услуги</h4>
              <p className="text-sm text-gray-600">
                Отчет по оказанным медицинским услугам
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;