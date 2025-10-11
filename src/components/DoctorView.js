import React, { useState, useEffect } from 'react';
import doctorService from '../services/DoctorService';

const DoctorView = ({ doctorId, onBack }) => {
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadDoctor = async () => {
            if (!doctorId) return;

            setLoading(true);
            setError('');
            try {
                const data = await doctorService.getDoctorById(doctorId);
                setDoctor(data);
            } catch (err) {
                setError(error.message);
            }
            setLoading(false);
        };

        loadDoctor();
    }, [doctorId]);

    if (loading) return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '200px'
        }}>
            Загрузка данных врача...
        </div>
    );

    if (error) return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '200px',
            color: 'red'
        }}>
            {error}
        </div>
    );

    if (!doctor) return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '200px'
        }}>
            Врач не найден
        </div>
    );

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            minHeight: '60vh',
            padding: '20px'
        }}>
            <div style={{
                maxWidth: '600px',
                width: '100%',
                padding: '20px',
                border: '2px solid #007bff',
                borderRadius: '10px',
                backgroundColor: '#f8f9fa'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
                    Детальная информация о враче
                </h2>

                <h3>Основная информация</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '15px',
                    textAlign: 'left'
                }}>
                    <div>
                        <strong>ID:</strong> {doctor.id}
                    </div>
                    <div>
                        <strong>ФИО:</strong> {doctor.lastName} {doctor.firstName} {doctor.middleName}
                    </div>
                    <div>
                        <strong>Фамилия:</strong> {doctor.lastName}
                    </div>
                    <div>
                        <strong>Имя:</strong> {doctor.firstName}
                    </div>
                    <div>
                        <strong>Отчество:</strong> {doctor.middleName || 'Не указано'}
                    </div>
                    <div>
                        <strong>Специализация:</strong> {doctor.specialization}
                    </div>
                    <div>
                        <strong>Email:</strong> {doctor.email}
                    </div>
                    <div>
                        <strong>Пароль:</strong> {doctor.password}
                    </div>
                </div>

                <div style={{
                    marginTop: '25px',
                    padding: '15px',
                    backgroundColor: '#e9ecef',
                    borderRadius: '5px',
                    textAlign: 'center'
                }}>
                    <h4 style={{ textAlign: 'center', marginBottom: '15px' }}>
                    Системная информация</h4>
                    <div style={{ textAlign: 'left', display: 'inline-block' }}>
                        <p style={{ margin: '8px 0' }}>
                            <strong>Полное имя для документов:</strong> {doctor.lastName} {doctor.firstName} {doctor.middleName}
                        </p>
                        <p style={{ margin: '8px 0' }}>
                            <strong>Электронный идентификатор:</strong> {doctor.email}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorView;