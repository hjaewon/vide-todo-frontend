import axios from './axios';

export const memosAPI = {
  // 메모 조회
  getMemo: async () => {
    const response = await axios.get('/api/memo');
    return response.data;
  },

  // 메모 저장/수정
  saveMemo: async (content) => {
    const response = await axios.post('/api/memo', { content });
    return response.data;
  },

  // 메모 수정 (PUT)
  updateMemo: async (content) => {
    const response = await axios.put('/api/memo', { content });
    return response.data;
  },
};

