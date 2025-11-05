import { useState } from 'react';
import { todosAPI } from '../../api/todos';
import { activitiesAPI } from '../../api/activities';
import './Modal.css';

const SearchModal = ({ onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      alert('검색어를 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      console.log('검색 시작:', searchTerm);
      
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        alert('로그인이 필요합니다.');
        return;
      }

      // 할일과 한일을 동시에 검색
      const [todosResponse, activitiesResponse] = await Promise.all([
        todosAPI.getAllTodos(user.userId),
        activitiesAPI.getAllActivities(user.userId, searchTerm)
      ]);
      
      console.log('날짜 필터:', { startDate, endDate });
      
      console.log('할일 응답:', todosResponse);
      console.log('한일 응답:', activitiesResponse);

      const results = [];

      // 할일에서 검색
      if (todosResponse.success && todosResponse.data) {
        todosResponse.data.forEach((todo) => {
          if (todo.task.toLowerCase().includes(searchTerm.toLowerCase())) {
            const existingDate = results.find((r) => r.date === todo.date);
            if (existingDate) {
              existingDate.todos.push(todo);
            } else {
              results.push({
                date: todo.date,
                todos: [todo],
                activities: [],
              });
            }
          }
        });
      }

      // 한일 검색 결과 처리 (백엔드에서 이미 필터링됨)
      if (activitiesResponse.success && activitiesResponse.data) {
        activitiesResponse.data.forEach((activity) => {
          // 모든 시간대 필드에서 검색어가 포함된 것만 추출
          const timeSlots = [
            { key: 'hour_09_10', label: '09:00~10:00' },
            { key: 'hour_10_11', label: '10:00~11:00' },
            { key: 'hour_11_12', label: '11:00~12:00' },
            { key: 'hour_12_13', label: '12:00~13:00' },
            { key: 'hour_13_14', label: '13:00~14:00' },
            { key: 'hour_14_15', label: '14:00~15:00' },
            { key: 'hour_15_16', label: '15:00~16:00' },
            { key: 'hour_16_17', label: '16:00~17:00' },
            { key: 'hour_17_18', label: '17:00~18:00' },
            { key: 'hour_18_19', label: '18:00~19:00' },
            { key: 'hour_19_20', label: '19:00~20:00' },
            { key: 'hour_20_21', label: '20:00~21:00' },
            { key: 'hour_21_22', label: '21:00~22:00' },
            { key: 'hour_22_23', label: '22:00~23:00' }
          ];
          
          const matchedSlots = [];
          timeSlots.forEach((slot) => {
            const content = activity[slot.key];
            if (content && content.toLowerCase().includes(searchTerm.toLowerCase())) {
              matchedSlots.push({
                time: slot.label,
                content: content
              });
            }
          });

          if (matchedSlots.length > 0) {
            const existingDate = results.find((r) => r.date === activity.date);
            if (existingDate) {
              existingDate.activities = matchedSlots;
            } else {
              results.push({
                date: activity.date,
                todos: [],
                activities: matchedSlots,
              });
            }
          }
        });
      }

      console.log('검색 결과:', results);

      // 날짜 필터링 적용
      let filteredResults = results;
      if (startDate || endDate) {
        filteredResults = results.filter((result) => {
          const resultDate = new Date(result.date);
          const start = startDate ? new Date(startDate) : null;
          const end = endDate ? new Date(endDate) : null;
          
          if (start && end) {
            return resultDate >= start && resultDate <= end;
          } else if (start) {
            return resultDate >= start;
          } else if (end) {
            return resultDate <= end;
          }
          return true;
        });
      }

      // 날짜별로 내림차순 정렬
      filteredResults.sort((a, b) => new Date(b.date) - new Date(a.date));

      setSearchResults(filteredResults);
      
      if (results.length === 0) {
        console.log('검색 결과 없음');
      }
    } catch (error) {
      console.error('검색 실패:', error);
      alert('검색 중 오류가 발생했습니다: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal-content search-modal">
        <div className="modal-header">
          <h2>검색</h2>
          <button onClick={onClose} className="modal-close-btn">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="search-input-group">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="검색어를 입력하세요..."
              className="search-input"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="btn-search"
            >
              {loading ? '검색 중...' : '검색'}
            </button>
          </div>

          <div className="date-filter-group">
            <div className="date-input-wrapper">
              <label htmlFor="startDate">시작일</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="date-input"
              />
            </div>
            <span className="date-separator">~</span>
            <div className="date-input-wrapper">
              <label htmlFor="endDate">종료일</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="date-input"
              />
            </div>
            {(startDate || endDate) && (
              <button
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                className="btn-clear-date"
              >
                날짜 초기화
              </button>
            )}
          </div>

          <div className="search-results">
            {searchResults.length === 0 ? (
              <p className="no-results">
                {searchTerm ? '검색 결과가 없습니다.' : '검색어를 입력하고 검색해주세요.'}
              </p>
            ) : (
              searchResults.map((result) => (
                <div key={result.date} className="search-result-item">
                  <h3 className="result-date">📅 {result.date}</h3>
                  
                  {result.todos.length > 0 && (
                    <div className="result-todos">
                      <h4>✅ 할일 ({result.todos.length}개)</h4>
                      <ul>
                        {result.todos.map((todo) => (
                          <li key={todo._id} className={todo.completed ? 'completed' : ''}>
                            <span className="result-type-badge todo-badge">할일</span>
                            {todo.completed && <span className="completed-badge">완료</span>}
                            {todo.task}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {result.activities.length > 0 && (
                    <div className="result-todos">
                      <h4>⏰ 한일 ({result.activities.length}개)</h4>
                      <ul>
                        {result.activities.map((activity, index) => (
                          <li key={index}>
                            <span className="result-type-badge activity-badge">한일</span>
                            <strong className="time-badge">{activity.time}</strong>
                            <span className="activity-content">{activity.content}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchModal;

