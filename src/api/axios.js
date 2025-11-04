import axios from 'axios';

// 환경변수에서 API 주소를 가져옴 (.env 파일에서 VITE_API_BASE_URL 설정)
// 환경변수가 없으면 기본값 사용
let API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'https://vibe-todo-mybackend-96a2e217837f.herokuapp.com';

// 끝에 슬래시(/) 제거 (더블 슬래시 방지)
API_BASE_URL = API_BASE_URL.replace(/\/+$/, '');

console.log('🌐 API Base URL:', API_BASE_URL);
console.log('🔍 환경변수 VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
console.log('🔍 환경변수 VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('📤 최종 요청 예시: POST', API_BASE_URL + '/api/todos');

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60초 타임아웃 (Heroku cold start 고려)
});

// 요청 인터셉터 (디버깅용)
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// 응답 인터셉터 (에러 처리)
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('📥 API Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.config?.url, error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export default axiosInstance;

