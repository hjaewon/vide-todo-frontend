import axios from './axios';

export const activitiesAPI = {
  // 모든 한일 조회 (검색용)
  getAllActivities: async (userId, searchTerm = '') => {
    const params = { userId };
    if (searchTerm) params.search = searchTerm;
    const response = await axios.get('/api/activities', { params });
    return response.data;
  },

  // 특정 날짜의 한일 조회
  getActivitiesByDate: async (date, userId) => {
    const response = await axios.get(`/api/activities/${date}`, {
      params: { userId }
    });
    return response.data;
  },

  // 한일 저장/수정
  saveActivities: async (activityData) => {
    const response = await axios.post('/api/activities', activityData);
    return response.data;
  },

  // 한일 수정 (PUT)
  updateActivities: async (date, activityData) => {
    const response = await axios.put(`/api/activities/${date}`, activityData);
    return response.data;
  },
};

