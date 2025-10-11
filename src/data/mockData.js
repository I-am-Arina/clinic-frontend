export const mockDoctors = [
    {
        id: 1,
        lastName: "Иванов",
        firstName: "Иван",
        middleName: "Иванович",
        specialization: "Терапевт",
        email: "ivanov@clinic.ru",
        password: "password123"
    },
    {
        id: 2,
        lastName: "Петрова",
        firstName: "Мария",
        middleName: "Сергеевна",
        specialization: "Хирург",
        email: "petrova@clinic.ru",
        password: "password123"
    },
    {
        id: 3,
        lastName: "Сидоров",
        firstName: "Алексей",
        middleName: "Владимирович",
        specialization: "Кардиолог",
        email: "sidorov@clinic.ru",
        password: "password123"
    }
];

export const generateId = () => Math.max(...mockDoctors.map(d => d.id)) + 1;