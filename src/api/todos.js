import axios from './axios';

export const todosAPI = {
  // 특정 날짜의 모든 할일 조회
  getTodosByDate: async (date, userId) => {
    const response = await axios.get(`/api/todos/date/${date}`, {
      params: { userId }
    });
    return response.data;
  },

  // 모든 할일 조회
  getAllTodos: async (userId) => {
    const response = await axios.get('/api/todos', {
      params: { userId }
    });
    return response.data;
  },

  // 새로운 할일 생성
  createTodo: async (todoData) => {
    const response = await axios.post('/api/todos', todoData);
    return response.data;
  },

  // 할일 수정
  updateTodo: async (id, todoData) => {
    const response = await axios.put(`/api/todos/${id}`, todoData);
    return response.data;
  },

  // 할일 완료 상태 토글
  toggleTodo: async (id) => {
    const response = await axios.patch(`/api/todos/${id}/toggle`);
    return response.data;
  },

  // 할일 삭제
  deleteTodo: async (id) => {
    const response = await axios.delete(`/api/todos/${id}`);
    return response.data;
  },

  // 특정 날짜의 완료된 할일 삭제
  deleteCompletedTodos: async (date, userId) => {
    const response = await axios.delete(`/api/todos/date/${date}/completed`, {
      params: { userId }
    });
    return response.data;
  },
};

