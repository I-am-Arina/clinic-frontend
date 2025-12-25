import React, { useState, useEffect } from 'react';
import { patientApi } from '../../api/patientApi';
import { reportApi } from '../../api/reportApi';
import Modal from '../../components/common/Modal';
import PatientForm from '../../components/forms/PatientForm';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPatients(patients);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = patients.filter(patient =>
        patient.fullName.toLowerCase().includes(query) ||
        patient.policyNumber.toLowerCase().includes(query) ||
        patient.phone?.toLowerCase().includes(query)
      );
      setFilteredPatients(filtered);
    }
  }, [searchQuery, patients]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const data = await patientApi.getAllPatients();
      setPatients(data);
      setFilteredPatients(data);
    } catch (err) {
      setError('Ошибка загрузки пациентов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedPatient(null);
    setShowModal(true);
  };

  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить пациента?')) {
      try {
        await patientApi.deletePatient(id);
        setPatients(patients.filter(p => p.id !== id));
        alert('Пациент успешно удален');
      } catch (err) {
        alert('Ошибка при удалении пациента');
      }
    }
  };

  const handleSubmit = async (patientData) => {
    try {
      if (selectedPatient) {
        const updated = await patientApi.updatePatient(selectedPatient.id, patientData);
        setPatients(patients.map(p => p.id === updated.id ? updated : p));
      } else {
        const created = await patientApi.createPatient(patientData);
        setPatients([...patients, created]);
      }
      setShowModal(false);
      alert('Пациент успешно сохранен');
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка сохранения пациента');
    }
  };

  const generatePatientReport = async (patientId) => {
    try {
      const result = await reportApi.generateMedicalHistoryReport(patientId);
      if (result.success) {
        alert('Отчет успешно сгенерирован и скачан');
      } else {
        alert('Ошибка генерации отчета: ' + result.error);
      }
    } catch (err) {
      alert('Ошибка: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Загрузка пациентов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Управление пациентами</h1>
        <p className="page-subtitle">Регистрация и управление данными пациентов</p>
      </div>

      <div className="card mb-8">
        <div className="card-body">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-grow mr-4">
              <Input
                type="text"
                placeholder="Поиск по имени, номеру полиса или телефону..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={handleCreate} variant="primary">
              + Зарегистрировать пациента
            </Button>
          </div>

          {error && (
            <div className="form-error mb-4">{error}</div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="p-3 text-left">ФИО</th>
                  <th className="p-3 text-left">Номер полиса</th>
                  <th className="p-3 text-left">Дата рождения</th>
                  <th className="p-3 text-left">Телефон</th>
                  <th className="p-3 text-left">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map(patient => (
                  <tr key={patient.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{patient.fullName}</td>
                    <td className="p-3">{patient.policyNumber}</td>
                    <td className="p-3">
                      {new Date(patient.birthDate).toLocaleDateString('ru-RU')}
                    </td>
                    <td className="p-3">{patient.phone || 'Не указан'}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(patient)}
                        >
                          Редактировать
                        </Button>

                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(patient.id)}
                        >
                          Удалить
                        </Button>

                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => generatePatientReport(patient.id)}
                        >
                          История болезни (PDF)
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPatients.length === 0 && (
            <div className="text-center p-8 text-gray-500">
              {searchQuery ? 'Пациенты не найдены' : 'Нет зарегистрированных пациентов'}
            </div>
          )}
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="stat-number">{patients.length}</div>
          <div className="stat-label">Всего пациентов</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {patients.filter(p => p.phone).length}
          </div>
          <div className="stat-label">С телефоном</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {patients.filter(p => p.email).length}
          </div>
          <div className="stat-label">С email</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {new Set(patients.map(p => p.policyNumber.substring(0, 6))).size}
          </div>
          <div className="stat-label">Уникальных страховых</div>
        </div>
      </div>

      {/* Быстрый отчет */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Быстрая генерация отчетов</h3>
        </div>
        <div className="card-body">
          <div className="flex gap-4">
            <Button
              variant="primary"
              onClick={() => {
                // Генерация отчета по всем пациентам
                alert('Генерация общего отчета по пациентам...');
              }}
            >
              📊 Отчет по всем пациентам
            </Button>

            <Button
              variant="success"
              onClick={() => {
                // Генерация статистического отчета
                const today = new Date();
                const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

                reportApi.generateServiceReport(
                  monthAgo.toISOString().split('T')[0],
                  today.toISOString().split('T')[0]
                ).then(result => {
                  if (result.success) {
                    alert('Статистический отчет успешно сгенерирован');
                  }
                });
              }}
            >
              📈 Статистика за месяц
            </Button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedPatient ? 'Редактировать пациента' : 'Зарегистрировать пациента'}
        size="lg"
      >
        <PatientForm
          patient={selectedPatient}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
};

export default PatientManagement;