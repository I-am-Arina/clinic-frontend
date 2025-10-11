const API_URL = 'http://localhost:8080/api';

class DoctorService {
    async getAllDoctors() {
        try {
            const response = await fetch(`${API_URL}/doctors`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Ошибка загрузки врачей:', error);
            throw new Error('Не удалось загрузить врачей');
        }
    }

    async getDoctorById(id) {
        try {
            const response = await fetch(`${API_URL}/doctors/${id}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error(`Ошибка загрузки врача с id: ${id}`, error);
            throw new Error('Не удалось загрузить данные врача');
        }
    }

    async checkEmailExists(email) {
        try {
            const doctors = await this.getAllDoctors();
            return doctors.some(doctor => doctor.email === email);
        } catch {
            return false;
        }
    }

    async createDoctor(doctorData) {
        try {
            const emailExists = await this.checkEmailExists(doctorData.email);
            if (emailExists) {
                throw new Error('Доктор с таким email уже существует');
            }

            const formData = new FormData();
            formData.append('lastName', doctorData.lastName);
            formData.append('firstName', doctorData.firstName);
            formData.append('middleName', doctorData.middleName || '');
            formData.append('specialization', doctorData.specialization);
            formData.append('email', doctorData.email);
            formData.append('password', doctorData.password);

            const response = await fetch(`${API_URL}/doctors`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            return data;
        } catch (error) {
            if (error.message.includes('уже существует')) {
                throw error;
            }
            throw new Error('Не удалось создать врача');
        }
    }

    async updateDoctor(id, doctorData) {
        try {
            if (doctorData.email) {
                const currentDoctor = await this.getDoctorById(id);
                if (currentDoctor.email !== doctorData.email) {
                    const emailExists = await this.checkEmailExists(doctorData.email);
                    if (emailExists) {
                        throw new Error('Доктор с таким email уже существует')
                    }
                }
            }

            const response = await fetch(`${API_URL}/doctors/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(doctorData)
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error(`Ошибка обновления врача ${id}:`, error);
            throw new Error('Не удалось обновить данные врача');
        }
    }

    async patchDoctor(id, updates) {
        try {

            if (updates.email) {
                const currentDoctor = await this.getDoctorById(id);
                if (currentDoctor.email !== updates.email) {
                    const emailExists = await this.checkEmailExists(updates.email);
                    if (emailExists) {
                        throw new Error('Доктор с таким email уже существует')
                    }
                }
            }

            const response = await fetch(`${API_URL}/doctors/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updates)
            });

            const data = await response.json();
            return data;
        } catch (error) {
            throw new Error('Не удалось обновить данные врача');
        }
    }

    async deleteDoctor(id) {
        try {
            await fetch(`${API_URL}/doctors/${id}`, {
                method: 'DELETE'
            });

            return { success: true };
        } catch (error) {
            alert(`Ошибка удаления врача ${id}:`, error);
            throw new Error('Не удалось удалить врача');
        }
    }
}

const doctorService = new DoctorService();
export default doctorService;