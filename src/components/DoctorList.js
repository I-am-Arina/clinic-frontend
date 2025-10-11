import React, { useState, useEffect } from 'react';
import doctorService from '../services/DoctorService';

const DoctorList = ({ onEditDoctor, onViewDoctor }) => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadDoctors = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await doctorService.getAllDoctors();
            setDoctors(data);
        } catch (error) {
            setError(error.message);
            console.error('Ошибка загрузки:', error);
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы действительно хотите удалить этого врача?'))
        {
            return;
        }

        console.log('Удаление врача с ID:', id);
        alert('Удаление врача с ID:'.id)
        try {
            await doctorService.deleteDoctor(id);
            await loadDoctors();
        } catch (error) {
            setError(error.message);
            console.error('Ошибка удаления:', error);
        }
    };

    useEffect(() => {
        loadDoctors();
    }, []);

    if (loading){
        return (
            <div style = {{
                padding: '20px',
                textAlign: 'center'
            }} >
            <div> Загрузка списка врачей... </div>
            </div>
        );
    }

    return (
        <div style={{ padding: '5px' }}>
            <h2>Список врачей</h2>

            {doctors.map(doctor => (
                <div key={doctor.id} style={{
                    border: '1px solid #ddd',
                    margin: '20px 0',
                    padding: '15px',
                    borderRadius: '5px',
                    backgroundColor: '#f9f9f9'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start'
                    }}>
                        <div style={{
                            textAlign: 'left',
                            flex: 1
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '8px'
                            }}>
                                <h3 style={{ margin: 0 }}>
                                    Доктор: {doctor.lastName} {doctor.firstName} {doctor.middleName}
                                </h3>
                                <span style={{
                                    color: '#666',
                                    fontSize: '14px',
                                    fontWeight: 'normal'
                                }}>
                                    ID: {doctor.id}
                                </span>
                            </div>

                            <div style={{ marginBottom: '5px' }}>
                                <strong>Специализация:</strong> {doctor.specialization}
                            </div>
                            <div style={{ marginBottom: '0' }}>
                                <strong>Email:</strong> {doctor.email}
                            </div>
                        </div>

                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            marginLeft: '20px',
                            justifyContent: 'flex-start'
                        }}>
                            <button
                                onClick={() => onViewDoctor(doctor.id)}
                                style={{
                                    width: '120px',
                                    padding: '8px 12px'
                                }}
                            >
                                Просмотреть
                            </button>
                            <button
                                onClick={() => onEditDoctor(doctor)}
                                style={{
                                    width: '120px',
                                    padding: '8px 12px'
                                }}
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(doctor.id)}
                                style={{
                                    width: '120px',
                                    padding: '8px 12px',
                                    backgroundColor: '#ff4444',
                                    color: 'white'
                                }}
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default DoctorList;
