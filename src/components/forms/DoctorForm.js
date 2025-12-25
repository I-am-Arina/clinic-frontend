import React, { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';

const DoctorForm = ({ doctor, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: doctor?.fullName || '',
    specialization: doctor?.specialization || '',
    officeNumber: doctor?.officeNumber || '',
    phone: doctor?.phone || '',
    login: doctor?.user?.login || '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'ФИО обязательно';
    }

    if (!formData.specialization.trim()) {
      newErrors.specialization = 'Специализация обязательна';
    }

    if (!doctor && !formData.login.trim()) {
      newErrors.login = 'Логин обязателен';
    }

    if (!doctor && !formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (!doctor && formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    }

    if (!doctor && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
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
      // Формируем данные для отправки
      const doctorData = {
        fullName: formData.fullName,
        specialization: formData.specialization,
        officeNumber: formData.officeNumber,
        phone: formData.phone,
        position: { id: 1, name: 'Врач-терапевт', accessLevel: 'DOCTOR' }
      };

      // Если создаем нового врача, добавляем данные пользователя
      if (!doctor) {
        doctorData.user = {
          login: formData.login,
          password: formData.password,
          role: 'DOCTOR'
        };
      }

      await onSubmit(doctorData);
    } catch (error) {
      console.error('Ошибка сохранения врача:', error);
      setErrors({ submit: error.message || 'Ошибка сохранения' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {errors.submit && (
        <div className="mb-4 p-3 bg-danger-color bg-opacity-10 text-danger-color rounded">
          {errors.submit}
        </div>
      )}

      <div className="space-y-4">
        <Input
          label="ФИО врача"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          error={errors.fullName}
          required
          disabled={loading}
        />

        <Input
          label="Специализация"
          name="specialization"
          value={formData.specialization}
          onChange={handleChange}
          error={errors.specialization}
          required
          disabled={loading}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Номер кабинета"
            name="officeNumber"
            value={formData.officeNumber}
            onChange={handleChange}
            disabled={loading}
          />

          <Input
            label="Телефон"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            disabled={loading}
            placeholder="+79161234567"
          />
        </div>

        {!doctor && (
          <>
            <Input
              label="Логин"
              name="login"
              value={formData.login}
              onChange={handleChange}
              error={errors.login}
              required
              disabled={loading}
            />

            <Input
              label="Пароль"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              required
              disabled={loading}
            />

            <Input
              label="Подтвердите пароль"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              required
              disabled={loading}
            />
          </>
        )}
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
          {doctor ? 'Сохранить изменения' : 'Создать врача'}
        </Button>
      </div>
    </form>
  );
};

export default DoctorForm;