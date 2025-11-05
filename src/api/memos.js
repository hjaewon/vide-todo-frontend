import axios from './axios';

export const memosAPI = {
  // 메모 조회
  getMemo: async (userId) => {
    const response = await axios.get('/api/memo', {
      params: { userId }
    });
    return response.data;
  },

  // 메모 저장/수정
  saveMemo: async (userId, content) => {
    const response = await axios.post('/api/memo', { userId, content });
    return response.data;
  },

  // 메모 수정 (PUT)
  updateMemo: async (userId, content) => {
    const response = await axios.put('/api/memo', { userId, content });
    return response.data;
  },
};

