import api from './api';

export const contactService = {
  async submitContact({ name, email, subject, message }) {
    const response = await api.post('/contact/', {
      name,
      email,
      subject,
      message,
    });
    return response.data;
  },
};

