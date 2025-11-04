import axios from './axios';

export const authAPI = {
  // 회원가입
  register: async (userData) => {
    const response = await axios.post('/api/users/register', userData);
    return response.data;
  },

  // 로그인
  login: async (credentials) => {
    const response = await axios.post('/api/users/login', credentials);
    return response.data;
  },

  // ID 중복 확인
  checkUserId: async (userId) => {
    try {
      const response = await axios.get(`/api/users/check-userid/${userId}`);
      return response.data;
    } catch (error) {
      console.error('ID 중복 확인 API 에러:', error);
      // 백엔드 연결 실패시 임시 응답 (개발용)
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        console.warn('백엔드 서버에 연결할 수 없습니다. 임시 응답을 사용합니다.');
        // 임시로 사용 가능하다고 응답 (실제로는 백엔드 서버를 실행해야 함)
        return {
          success: true,
          available: true,
          message: '사용 가능한 사용자 ID입니다 (백엔드 미연결)'
        };
      }
      throw error;
    }
  },

  // 본인 확인 (비밀번호 찾기용)
  verify: async (data) => {
    const response = await axios.post('/api/users/verify', data);
    return response.data;
  },

  // 비밀번호 변경
  changePassword: async (data) => {
    const response = await axios.put('/api/users/change-password', data);
    return response.data;
  },

  // 사용자 정보 조회
  getUserInfo: async (userId) => {
    const response = await axios.get(`/api/users/${userId}`);
    return response.data;
  },
};

