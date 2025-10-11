import React, { useState } from 'react';
import './App.css';
import DoctorList from './components/DoctorList';
import DoctorForm from './components/DoctorForm';
import DoctorView from './components/DoctorView';

function App() {
    const [currentView, setCurrentView] = useState('list'); // 'list', 'form', 'view'
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [editingDoctor, setEditingDoctor] = useState(null);

    const showList = () => {
        setCurrentView('list');
        setSelectedDoctor(null);
        setEditingDoctor(null);
    };

    const showAddForm = () => {
        setCurrentView('form');
        setEditingDoctor(null);
    };

    const showEditForm = (doctor) => {
        setCurrentView('form');
        setEditingDoctor(doctor);
    };

    const showDoctorView = (doctorId) => {
        setCurrentView('view');
        setSelectedDoctor(doctorId);
    };

    const handleSave = () => {
        showList();
    };

    const handleCancel = () => {
        showList();
    };

    return (
        <div className="App">
            <header style={{
                backgroundColor: '#007bff',
                color: 'white',
                padding: '15px 20px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
                <h1 style={{
                    margin: 0,
                    fontSize: '1.8rem',
                    fontWeight: '600'
                }}>
                    Система управления поликлиникой
                </h1>
            </header>

            <div style={{
                backgroundColor: 'white',
                border: '2px solid #4dabf7',
                borderRadius: '5px',
                padding: '15px 25px',
                margin: '10px 20px 0 20px',
                boxShadow: '0 4px 15px rgba(77, 171, 247, 0.2)',
                textAlign: 'center'
            }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '15px',
                    flexWrap: 'wrap'
                }}>
                    <button
                        onClick={showList}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: currentView === 'list' ? '#1971c2' : '#4dabf7',
                            border: 'none',
                            color: 'white',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: '500'
                        }}
                    >
                        Список врачей
                    </button>
                    <button
                        onClick={showAddForm}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: (currentView === 'form' && !editingDoctor) ? '#1971c2' : '#4dabf7',
                            border: 'none',
                            color: 'white',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: '500'
                        }}
                    >
                        Добавить врача
                    </button>
                </div>
            </div>

            <main style={{
                padding: '10px 20px 20px 20px',
                minHeight: 'calc(100vh - 180px)'
            }}>
                {currentView === 'list' && (
                    <DoctorList 
                        onEditDoctor={showEditForm}
                        onViewDoctor={showDoctorView}
                    />
                )}

                {currentView === 'form' && (
                    <DoctorForm 
                        doctor={editingDoctor}
                        onSave={handleSave}
                        onCancel={handleCancel}
                    />
                )}

                {currentView === 'view' && (
                    <DoctorView 
                        doctorId={selectedDoctor}
                        onBack={showList}
                    />
                )}
            </main>
        </div>
    );
}

export default App;