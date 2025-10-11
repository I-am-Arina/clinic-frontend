import React, { useState, useEffect } from 'react';
import doctorService from '../services/DoctorService';

const DoctorForm = ({ doctor, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        lastName: '',
        firstName: '',
        middleName: '',
        specialization: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (doctor) {
            setFormData({
                lastName: doctor.lastName || '',
                firstName: doctor.firstName || '',
                middleName: doctor.middleName || '',
                specialization: doctor.specialization || '',
                email: doctor.email || '',
                password: ''
            });
        } else {
            setFormData({
                lastName: '',
                firstName: '',
                middleName: '',
                specialization: '',
                email: '',
                password: ''
            });
        }
    }, [doctor]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const dataToSend = { ...formData };

            if (doctor) {
                if (!dataToSend.password) {
                    delete dataToSend.password;
                }
                await doctorService.updateDoctor(doctor.id, dataToSend);
            } else {
                if (!dataToSend.password || dataToSend.password.length < 6) {
                    throw new Error('Пароль обязателен и должен содержать минимум 6 символов');
                }
                await doctorService.createDoctor(dataToSend);
            }
            onSave();
        } catch (error) {
            setError(error.message);
            console.error('Ошибка сохранения:', error);
        }
        setLoading(false);
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            minHeight: '60vh',
            padding: '20px'
        }}>
            <div style={{
                maxWidth: '500px',
                width: '100%',
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#fff',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
                    {doctor ? 'Редактирование врача' : 'Добавление нового врача'}
                </h2>

                {error && (
                    <div style={{
                        color: 'red',
                        backgroundColor: '#ffe6e6',
                        padding: '10px',
                        borderRadius: '4px',
                        marginBottom: '15px',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '15px' }}>
                        <label>Фамилия *:</label>
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '8px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label>Имя *:</label>
                        <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '8px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label>Отчество:</label>
                        <input
                            type="text"
                            name="middleName"
                            value={formData.middleName}
                            onChange={handleChange}
                            style={{ width: '100%', padding: '8px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label>Специализация *:</label>
                        <input
                            type="text"
                            name="specialization"
                            value={formData.specialization}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '8px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label>Email *:</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '8px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label>
                            Пароль {doctor ? '' : '*'}:
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required={!doctor}
                            minLength={doctor ? undefined : "6"}
                            placeholder={doctor ? "Введите новый пароль" : "Минимум 6 символов"}
                            style={{ width: '100%', padding: '8px' }}
                        />
                        {doctor && (
                            <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                                Оставьте пустым, если не хотите менять пароль
                            </div>
                        )}
                    </div>

                    <div style={{ textAlign: 'center' }}>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#007bff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? 'Сохранение...' : (doctor ? 'Обновить' : 'Создать')}
                        </button>
                        <button
                            type="button"
                            onClick={onCancel}
                            style={{
                                marginLeft: '10px',
                                padding: '10px 20px',
                                backgroundColor: '#6c757d',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            Отмена
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DoctorForm;