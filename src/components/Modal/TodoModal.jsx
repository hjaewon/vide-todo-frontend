import { useState, useEffect, useRef } from 'react';
import { formatDate } from '../../utils/dateUtils';
import { todosAPI } from '../../api/todos';
import { activitiesAPI } from '../../api/activities';
import './Modal.css';

const TodoModal = ({ date, onClose }) => {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [bulkText, setBulkText] = useState('');
  
  // 시간별 한일 기록
  const [activities, setActivities] = useState({
    hour_09_10: '',
    hour_10_11: '',
    hour_11_12: '',
    hour_12_13: '',
    hour_13_14: '',
    hour_14_15: '',
    hour_15_16: '',
    hour_16_17: '',
    hour_17_18: '',
    hour_18_19: '',
    hour_19_20: '',
    hour_20_21: '',
    hour_21_22: '',
    hour_22_23: '',
  });

  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [modalPosition, setModalPosition] = useState({ x: 0, y: 0 });
  const modalRef = useRef(null);
  const dragHandleRef = useRef(null);

  const dateStr = formatDate(date);

  useEffect(() => {
    loadTodos();
    loadActivities();
    centerModal();
  }, [date]);

  // 한일 변경 시 디버깅 로그
  useEffect(() => {
    console.log('한일 상태 변경됨:', activities);
  }, [activities]);

  const centerModal = () => {
    if (modalRef.current) {
      const modalRect = modalRef.current.getBoundingClientRect();
      setModalPosition({
        x: (window.innerWidth - modalRect.width) / 2,
        y: (window.innerHeight - modalRect.height) / 2,
      });
    }
  };

  const loadTodos = async () => {
    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        console.error('사용자 정보가 없습니다.');
        return;
      }

      const response = await todosAPI.getTodosByDate(dateStr, user.userId);
      if (response.success) {
        setTodos(response.data);
      }
    } catch (error) {
      console.error('할일 로드 실패:', error);
    }
  };

  const loadActivities = async () => {
    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        console.error('사용자 정보가 없습니다.');
        return;
      }

      const response = await activitiesAPI.getActivitiesByDate(dateStr, user.userId);
      console.log('한일 로드 응답:', response);
      
      if (response.success && response.data) {
        // 데이터에서 userId, date, _id, __v 등 메타 필드 제외하고 시간대 필드만 추출
        const activityData = {
          hour_09_10: response.data.hour_09_10 || '',
          hour_10_11: response.data.hour_10_11 || '',
          hour_11_12: response.data.hour_11_12 || '',
          hour_12_13: response.data.hour_12_13 || '',
          hour_13_14: response.data.hour_13_14 || '',
          hour_14_15: response.data.hour_14_15 || '',
          hour_15_16: response.data.hour_15_16 || '',
          hour_16_17: response.data.hour_16_17 || '',
          hour_17_18: response.data.hour_17_18 || '',
          hour_18_19: response.data.hour_18_19 || '',
          hour_19_20: response.data.hour_19_20 || '',
          hour_20_21: response.data.hour_20_21 || '',
          hour_21_22: response.data.hour_21_22 || '',
          hour_22_23: response.data.hour_22_23 || '',
        };
        console.log('한일 상태 설정:', activityData);
        setActivities(activityData);
      }
    } catch (error) {
      console.error('한일 로드 실패:', error);
    }
  };

  const handleAddTodo = async () => {
    if (!newTodo.trim()) return;

    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      const response = await todosAPI.createTodo({
        userId: user.userId, // 다중 사용자 지원을 위해 userId 추가
        date: dateStr,
        task: newTodo,
      });
      if (response.success) {
        setTodos([...todos, response.data]);
        setNewTodo('');
      }
    } catch (error) {
      console.error('할일 추가 실패:', error);
      console.error('에러 상세:', error.response?.data);
      alert('할일 추가에 실패했습니다: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleBulkAdd = async () => {
    const lines = bulkText.split('\n').filter((line) => line.trim() !== '');
    if (lines.length === 0) return;

    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      const promises = lines.map((line) =>
        todosAPI.createTodo({
          userId: user.userId, // 다중 사용자 지원을 위해 userId 추가
          date: dateStr,
          task: line.trim(),
        })
      );
      await Promise.all(promises);
      setBulkText('');
      setShowBulkAdd(false);
      loadTodos();
    } catch (error) {
      console.error('할일 일괄 추가 실패:', error);
      console.error('에러 상세:', error.response?.data);
      alert('할일 일괄 추가에 실패했습니다: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleToggleTodo = async (id) => {
    try {
      await todosAPI.toggleTodo(id);
      loadTodos();
    } catch (error) {
      console.error('할일 상태 변경 실패:', error);
    }
  };

  const handleEditTodo = (todo) => {
    setEditingId(todo._id);
    setEditText(todo.task);
  };

  const handleSaveEdit = async (id) => {
    if (!editText.trim()) return;

    try {
      await todosAPI.updateTodo(id, { task: editText });
      setEditingId(null);
      setEditText('');
      loadTodos();
    } catch (error) {
      console.error('할일 수정 실패:', error);
      alert('할일 수정에 실패했습니다.');
    }
  };

  const handleDeleteTodo = async (id) => {
    if (!confirm('이 할일을 삭제하시겠습니까?')) return;

    try {
      await todosAPI.deleteTodo(id);
      loadTodos();
    } catch (error) {
      console.error('할일 삭제 실패:', error);
      alert('할일 삭제에 실패했습니다.');
    }
  };

  const handleActivityChange = (field, value) => {
    setActivities((prev) => ({ ...prev, [field]: value }));
  };

  const saveActivities = async () => {
    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      await activitiesAPI.saveActivities({
        userId: user.userId, // 다중 사용자 지원을 위해 userId 추가
        date: dateStr,
        ...activities,
      });
      alert('한일이 저장되었습니다.');
    } catch (error) {
      console.error('한일 저장 실패:', error);
      console.error('에러 상세:', error.response?.data);
      alert('한일 저장에 실패했습니다: ' + (error.response?.data?.message || error.message));
    }
  };

  // 드래그 핸들러
  const handleMouseDown = (e) => {
    if (dragHandleRef.current && dragHandleRef.current.contains(e.target)) {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - modalPosition.x,
        y: e.clientY - modalPosition.y,
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setModalPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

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
    { key: 'hour_22_23', label: '22:00~23:00' },
  ];

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div
        ref={modalRef}
        className="modal-content draggable-modal"
        style={{
          left: `${modalPosition.x}px`,
          top: `${modalPosition.y}px`,
        }}
        onMouseDown={handleMouseDown}
      >
        <div ref={dragHandleRef} className="modal-header drag-handle">
          <h2>{dateStr} 할일</h2>
          <button onClick={() => {
            // 팝업 닫을 때 한일 자동 저장
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (user.userId) {
              activitiesAPI.saveActivities({
                userId: user.userId,
                date: dateStr,
                ...activities,
              }).then(() => {
                console.log('한일 자동 저장 완료');
              }).catch((error) => {
                console.error('한일 자동 저장 실패:', error);
              });
            }
            onClose();
          }} className="modal-close-btn">
            ✕
          </button>
        </div>

        <div className="modal-body">
          {/* 할일 섹션 */}
          <div className="todo-section">
            <h3>할일 목록</h3>
            <div className="todo-input-group">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
                placeholder="새로운 할일 입력..."
                className="todo-input"
              />
              <button onClick={handleAddTodo} className="btn-add">
                추가
              </button>
              <button
                onClick={() => setShowBulkAdd(!showBulkAdd)}
                className="btn-bulk"
              >
                LIST 추가
              </button>
            </div>

            {showBulkAdd && (
              <div className="bulk-add-section">
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder="한 줄에 하나씩 할일을 입력하세요..."
                  className="bulk-textarea"
                  rows="5"
                />
                <div className="bulk-actions">
                  <button onClick={handleBulkAdd} className="btn-primary">
                    일괄 추가
                  </button>
                  <button
                    onClick={() => {
                      setShowBulkAdd(false);
                      setBulkText('');
                    }}
                    className="btn-secondary"
                  >
                    취소
                  </button>
                </div>
              </div>
            )}

            <ul className="todo-list">
              {todos.map((todo) => (
                <li key={todo._id} className="todo-item">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo._id)}
                    className="todo-checkbox"
                  />
                  {editingId === todo._id ? (
                    <>
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === 'Enter' && handleSaveEdit(todo._id)
                        }
                        className="edit-input"
                      />
                      <button
                        onClick={() => handleSaveEdit(todo._id)}
                        className="btn-save-edit"
                      >
                        저장
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditText('');
                        }}
                        className="btn-cancel-edit"
                      >
                        취소
                      </button>
                    </>
                  ) : (
                    <>
                      <span className={todo.completed ? 'completed-task' : ''}>
                        {todo.task}
                      </span>
                      <div className="todo-actions">
                        <button
                          onClick={() => handleEditTodo(todo)}
                          className="btn-edit"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => handleDeleteTodo(todo._id)}
                          className="btn-delete"
                        >
                          삭제
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* 시간별 한일 섹션 */}
          <div className="activity-section">
            <h3>시간별 한일</h3>
            <div className="activity-table">
              {timeSlots.map((slot) => (
                <div key={slot.key} className="activity-row">
                  <label className="activity-label">{slot.label}</label>
                  <input
                    type="text"
                    value={activities[slot.key] || ''}
                    onChange={(e) =>
                      handleActivityChange(slot.key, e.target.value)
                    }
                    className="activity-input"
                    placeholder="한 일을 입력하세요..."
                  />
                </div>
              ))}
            </div>
            <p className="auto-save-info">💡 팝업을 닫으면 자동으로 저장됩니다</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default TodoModal;

