import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Находим корневой элемент
const rootElement = document.getElementById('root');

// Проверяем, что элемент существует
if (rootElement) {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
} else {
    console.error('Root element not found! Check your index.html file.');
}