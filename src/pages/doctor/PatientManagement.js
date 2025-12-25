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
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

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

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      alert('Разрешены только PNG и JPEG файлы');
      return;
    }

    setSelectedFile(file);
  };

  const handleFileUpload = async (patientId) => {
    if (!selectedFile) {
      alert('Выберите файл');
      return;
    }

    try {
      setUploadingFile(true);
      await patientApi.uploadFile(patientId, selectedFile);
      alert('Файл успешно загружен');
      setSelectedFile(null);
    } catch (err) {
      alert('Ошибка загрузки файла: ' + err.message);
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
        <p className="page-subtitle">Просмотр, редактирование и удаление пациентов</p>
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
              + Добавить пациента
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
                          Отчет (PDF)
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
              {searchQuery ? 'Пациенты не найдены' : 'Нет пациентов'}
            </div>
          )}
        </div>
      </div>

      {/* Блок загрузки файлов */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Загрузка файлов для пациентов (PNG/JPEG)</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 gap-8">
            {/* Выбор файла */}
            <div>
              <div className="file-upload mb-4">
                <input
                  type="file"
                  id="patient-file-upload"
                  onChange={handleFileSelect}
                  accept=".png,.jpg,.jpeg"
                  disabled={uploadingFile}
                />
                <label htmlFor="patient-file-upload">
                  {selectedFile ? (
                    <div>
                      <p>Выбран файл: {selectedFile.name}</p>
                      <p>Размер: {(selectedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  ) : (
                    <div>
                      <p>Нажмите для выбора файла</p>
                      <p>Разрешены PNG и JPEG файлы (до 10MB)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Выбор пациента и загрузка */}
            <div>
              <div className="form-group">
                <label className="form-label">Выберите пациента:</label>
                <select
                  className="form-input"
                  disabled={!selectedFile || uploadingFile}
                >
                  <option value="">Выберите пациента</option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>
                      {patient.fullName} ({patient.policyNumber})
                    </option>
                  ))}
                </select>
              </div>

              {selectedFile && (
                <div className="mt-4">
                  <Button
                    variant="primary"
                    onClick={() => {
                      const select = document.querySelector('select');
                      const patientId = select.value;
                      if (patientId) {
                        handleFileUpload(patientId);
                      } else {
                        alert('Выберите пациента');
                      }
                    }}
                    disabled={uploadingFile}
                    loading={uploadingFile}
                  >
                    Загрузить файл
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">Информация о загрузке файлов:</h4>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>Максимальный размер файла: 10MB</li>
              <li>Разрешенные форматы: PNG, JPEG/JPG</li>
              <li>Файлы сохраняются в системе и доступны для просмотра</li>
              <li>Можно загружать рентгеновские снимки, результаты анализов и т.д.</li>
            </ul>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedPatient ? 'Редактировать пациента' : 'Добавить пациента'}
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