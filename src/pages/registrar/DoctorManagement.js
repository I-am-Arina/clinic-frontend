import React, { useState, useEffect } from 'react';
import { doctorApi } from '../../api/doctorApi';
import Modal from '../../components/common/Modal';
import DoctorForm from '../../components/forms/DoctorForm';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredDoctors(doctors);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = doctors.filter(doctor =>
        doctor.fullName.toLowerCase().includes(query) ||
        doctor.specialization?.toLowerCase().includes(query) ||
        doctor.officeNumber?.toLowerCase().includes(query)
      );
      setFilteredDoctors(filtered);
    }
  }, [searchQuery, doctors]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const data = await doctorApi.getAllDoctors();
      setDoctors(data);
      setFilteredDoctors(data);
    } catch (err) {
      setError('Ошибка загрузки врачей');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedDoctor(null);
    setShowModal(true);
  };

  const handleEdit = (doctor) => {
    setSelectedDoctor(doctor);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить врача?')) {
      try {
        await doctorApi.deleteDoctor(id);
        setDoctors(doctors.filter(d => d.id !== id));
        alert('Врач успешно удален');
      } catch (err) {
        alert(err.response?.data?.message || 'Ошибка при удалении врача');
      }
    }
  };

  const handleSubmit = async (doctorData) => {
    try {
      // Note: В реальном приложении нужно использовать правильный API
      // Так как createDoctorWithUser требует отдельной обработки
      alert('Функция создания/редактирования врача требует настройки API');
      setShowModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка сохранения врача');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Загрузка врачей...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Управление врачами</h1>
        <p className="page-subtitle">Добавление, редактирование и удаление врачей</p>
      </div>

      <div className="card mb-8">
        <div className="card-body">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-grow mr-4">
              <Input
                type="text"
                placeholder="Поиск по имени, специализации или кабинету..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={handleCreate} variant="primary">
              + Добавить врача
            </Button>
          </div>

          {error && (
            <div className="form-error mb-4">{error}</div>
          )}

          <div className="doctor-list">
            {filteredDoctors.map(doctor => (
              <div key={doctor.id} className="doctor-card card">
                <div className="doctor-info">
                  <h3 className="doctor-name">{doctor.fullName}</h3>
                  <div className="doctor-specialization">{doctor.specialization}</div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {doctor.position && (
                      <span>Должность: {doctor.position.name}</span>
                    )}
                    {doctor.officeNumber && (
                      <span>Кабинет: {doctor.officeNumber}</span>
                    )}
                    {doctor.phone && (
                      <span>Телефон: {doctor.phone}</span>
                    )}
                  </div>
                  <div className="doctor-id">ID: {doctor.id}</div>
                </div>

                <div className="doctor-actions">
                  <Button
                    onClick={() => handleEdit(doctor)}
                    variant="outline"
                    size="sm"
                  >
                    Редактировать
                  </Button>
                  <Button
                    onClick={() => handleDelete(doctor.id)}
                    variant="danger"
                    size="sm"
                  >
                    Удалить
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {filteredDoctors.length === 0 && (
            <div className="text-center p-8 text-gray-500">
              {searchQuery ? 'Врачи не найдены' : 'Нет врачей'}
            </div>
          )}
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-3 gap-6">
        <div className="stat-card">
          <div className="stat-number">{doctors.length}</div>
          <div className="stat-label">Всего врачей</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {[...new Set(doctors.map(d => d.specialization))].length}
          </div>
          <div className="stat-label">Специализаций</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">
            {doctors.filter(d => d.officeNumber).length}
          </div>
          <div className="stat-label">Врачей с кабинетами</div>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedDoctor ? 'Редактировать врача' : 'Добавить врача'}
        size="lg"
      >
        <DoctorForm
          doctor={selectedDoctor}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
};

export default DoctorManagement;