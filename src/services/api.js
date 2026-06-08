import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 10000,
});

// REQUEST
api.interceptors.request.use(
  (config) => {

    const method = config.method
      ? config.method.toUpperCase()
      : 'GET';

    console.log(`📤 ${method} ${config.url}`);

    return config;
  },

  (error) => {
    console.error('Erro na requisição:', error);
    return Promise.reject(error);
  }
);

// RESPONSE
api.interceptors.response.use(
  (response) => {
    console.log(`📥 ${response.status} ${response.config.url}`);
    return response;
  },

  (error) => {
    console.error(
      '❌ Erro:',
      error.response?.status,
      error.response?.data
    );

    return Promise.reject(error);
  }
);

export default api;