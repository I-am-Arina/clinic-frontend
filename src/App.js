import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Проверка CORS
async function checkCors() {
  try {
    const response = await fetch('http://localhost:8080/api/health/simple');
    return response.ok;
  } catch (error) {
    console.error('CORS check failed:', error);
    return false;
  }
}

function App() {
  const [corsEnabled, setCorsEnabled] = useState(null);

  useEffect(() => {
    checkCors().then(enabled => {
      setCorsEnabled(enabled);
      console.log('CORS enabled:', enabled);
    });
  }, []);

  if (corsEnabled === null) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f3f4f6'
      }}>
        <div>Проверка подключения к серверу...</div>
      </div>
    );
  }

  if (!corsEnabled) {
    return (
      <div style={{
        padding: '40px',
        maxWidth: '600px',
        margin: '0 auto',
        fontFamily: 'Arial, sans-serif'
      }}>
        <h1 style={{ color: '#dc2626' }}>⚠️ Ошибка подключения</h1>
        <p>Не удалось подключиться к серверу из-за CORS политики.</p>

        <div style={{
          marginTop: '30px',
          padding: '20px',
          backgroundColor: '#fef3c7',
          borderRadius: '8px'
        }}>
          <h3>Что делать:</h3>
          <ol style={{ marginLeft: '20px', marginTop: '10px' }}>
            <li>Убедитесь, что бэкенд Spring Boot запущен на порту 8080</li>
            <li>Проверьте конфигурацию CORS в SecurityConfig.java</li>
            <li>Временно отключите CORS в браузере для тестирования:
              <ul>
                <li><strong>Chrome:</strong> Запустите с флагом: <code>chrome.exe --disable-web-security --user-data-dir="C:/temp"</code></li>
                <li><strong>Firefox:</strong> Установите расширение CORS Everywhere</li>
              </ul>
            </li>
          </ol>
        </div>

        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Проверить снова
        </button>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            backgroundColor: '#f0f9ff'
          }}>
            <div style={{
              textAlign: 'center',
              padding: '40px',
              backgroundColor: 'white',
              borderRadius: '10px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <h1 style={{ color: '#1e40af', marginBottom: '20px' }}>
                ✅ CORS настроен правильно!
              </h1>
              <p>Сервер доступен для фронтенда.</p>
              <p style={{ marginTop: '20px', color: '#6b7280' }}>
                Перейдите на <a href="/login" style={{ color: '#3b82f6' }}>страницу входа</a>
              </p>
            </div>
          </div>
        } />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

// Простая страница входа
function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    checkBackend();
  }, []);

  const checkBackend = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/health');
      if (response.ok) {
        const data = await response.json();
        setBackendStatus('connected');
        console.log('Backend data:', data);
      } else {
        setBackendStatus('error');
      }
    } catch (err) {
      setBackendStatus('error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ login, password }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Login successful:', data);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));

        // Перенаправляем в зависимости от роли
        if (data.role === 'DOCTOR') {
          window.location.href = '/doctor-dashboard';
        } else {
          window.location.href = '/registrar-dashboard';
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Ошибка авторизации');
      }
    } catch (err) {
      setError('Ошибка подключения к серверу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '15px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#333',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          🏥 Медицинская клиника
        </h1>

        <div style={{
          padding: '10px',
          marginBottom: '20px',
          borderRadius: '8px',
          backgroundColor: backendStatus === 'connected' ? '#d1fae5' :
                         backendStatus === 'error' ? '#fee2e2' : '#fef3c7',
          color: backendStatus === 'connected' ? '#065f46' :
                backendStatus === 'error' ? '#991b1b' : '#92400e',
          textAlign: 'center',
          fontSize: '14px'
        }}>
          {backendStatus === 'connected' ? '✅ Сервер доступен' :
           backendStatus === 'error' ? '❌ Ошибка подключения' :
           '⏳ Проверка соединения...'}
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{
              background: '#fee',
              color: '#c33',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', color: '#666' }}>
              Логин
            </label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '5px',
                fontSize: '16px'
              }}
              placeholder="doctor1 или registrar1"
              required
              disabled={loading}
            />
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{ display: 'block', marginBottom: '5px', color: '#666' }}>
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '5px',
                fontSize: '16px'
              }}
              placeholder="password123"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              background: loading ? '#94a3b8' : '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              fontSize: '16px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1
            }}
            disabled={loading || backendStatus !== 'connected'}
          >
            {loading ? 'Вход...' : 'Войти в систему'}
          </button>
        </form>

        <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
          <p style={{ color: '#666', marginBottom: '10px', fontSize: '14px' }}>
            Тестовые аккаунты:
          </p>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            <div>👨‍⚕️ Врач: doctor1 / password123</div>
            <div>📋 Регистратор: registrar1 / password123</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;