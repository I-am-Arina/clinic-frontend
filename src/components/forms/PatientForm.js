import React, { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';

const PatientForm = ({ patient, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: patient?.fullName || '',
    policyNumber: patient?.policyNumber || '',
    birthDate: patient?.birthDate ? patient.birthDate.split('T')[0] : '',
    phone: patient?.phone || '',
    address: patient?.address || '',
    email: patient?.email || ''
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

    if (!formData.policyNumber.trim()) {
      newErrors.policyNumber = 'Номер полиса обязателен';
    } else if (!/^\d{16}$/.test(formData.policyNumber)) {
      newErrors.policyNumber = 'Номер полиса должен содержать 16 цифр';
    }

    if (!formData.birthDate) {
      newErrors.birthDate = 'Дата рождения обязательна';
    } else {
      const birthDate = new Date(formData.birthDate);
      const today = new Date();
      if (birthDate > today) {
        newErrors.birthDate = 'Дата рождения не может быть в будущем';
      }
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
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
      await onSubmit(formData);
    } catch (error) {
      console.error('Ошибка сохранения пациента:', error);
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
          label="ФИО пациента"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          error={errors.fullName}
          required
          disabled={loading}
        />

        <Input
          label="Номер полиса"
          name="policyNumber"
          value={formData.policyNumber}
          onChange={handleChange}
          error={errors.policyNumber}
          required
          disabled={loading}
          placeholder="1234567890123456"
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Дата рождения"
            name="birthDate"
            type="date"
            value={formData.birthDate}
            onChange={handleChange}
            error={errors.birthDate}
            required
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

        <Input
          label="Адрес"
          name="address"
          value={formData.address}
          onChange={handleChange}
          disabled={loading}
        />

        <Input
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          disabled={loading}
          placeholder="patient@example.com"
        />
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
          {patient ? 'Сохранить изменения' : 'Создать пациента'}
        </Button>
      </div>
    </form>
  );
};

export default PatientForm;