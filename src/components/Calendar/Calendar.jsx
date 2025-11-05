import { useState, useEffect } from 'react';
import { generateCalendarDays, formatDate, isToday, isSameDate } from '../../utils/dateUtils';
import { todosAPI } from '../../api/todos';
import TodoModal from '../Modal/TodoModal';
import MonthYearPicker from '../Modal/MonthYearPicker';
import SearchModal from '../Modal/SearchModal';
import './Calendar.css';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [hoveredDate, setHoveredDate] = useState(null);
  const [todosData, setTodosData] = useState({});
  const [showTodoModal, setShowTodoModal] = useState(false);
  const [showMonthYearPicker, setShowMonthYearPicker] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [previewTodos, setPreviewTodos] = useState([]);
  const [previewPosition, setPreviewPosition] = useState({ x: 0, y: 0 });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const days = generateCalendarDays(year, month);
    setCalendarDays(days);
    loadMonthTodos(year, month);
  }, [year, month]);

  const loadMonthTodos = async (year, month) => {
    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        console.error('사용자 정보가 없습니다.');
        return;
      }

      const response = await todosAPI.getAllTodos(user.userId);
      if (response.success) {
        // 날짜별로 할일 그룹화
        const grouped = {};
        response.data.forEach((todo) => {
          if (!grouped[todo.date]) {
            grouped[todo.date] = [];
          }
          grouped[todo.date].push(todo);
        });
        setTodosData(grouped);
      }
    } catch (error) {
      console.error('할일 로드 실패:', error);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setShowTodoModal(true);
  };

  const handleDateHover = (date, event) => {
    const dateStr = formatDate(date);
    const todos = todosData[dateStr] || [];
    
    if (todos.length > 0) {
      setHoveredDate(date);
      setPreviewTodos(todos);
      
      const rect = event.currentTarget.getBoundingClientRect();
      setPreviewPosition({
        x: rect.left,
        y: rect.bottom + 5,
      });
    }
  };

  const handleDateLeave = () => {
    setHoveredDate(null);
    setPreviewTodos([]);
  };

  const handleTodoModalClose = () => {
    setShowTodoModal(false);
    setSelectedDate(null);
    loadMonthTodos(year, month);
  };

  const handleMonthYearSelect = (selectedYear, selectedMonth) => {
    setCurrentDate(new Date(selectedYear, selectedMonth, 1));
    setShowMonthYearPicker(false);
  };

  const getTodoCount = (date) => {
    const dateStr = formatDate(date);
    const todos = todosData[dateStr] || [];
    return todos.length;
  };

  const getCompletedCount = (date) => {
    const dateStr = formatDate(date);
    const todos = todosData[dateStr] || [];
    return todos.filter((todo) => todo.completed).length;
  };

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={handlePrevMonth} className="nav-button">
          &#9664;
        </button>
        <h2 onClick={() => setShowMonthYearPicker(true)} className="calendar-title">
          {year}년 {month + 1}월
        </h2>
        <button onClick={handleNextMonth} className="nav-button">
          &#9654;
        </button>
        <button onClick={() => setShowSearchModal(true)} className="search-button">
          🔍
        </button>
      </div>

      <div className="calendar-grid">
        <div className="calendar-weekdays">
          {['일', '월', '화', '수', '목', '금', '토'].map((day) => (
            <div key={day} className="weekday">
              {day}
            </div>
          ))}
        </div>
        <div className="calendar-days">
          {calendarDays.map((dayInfo, index) => {
            const todoCount = getTodoCount(dayInfo.date);
            const completedCount = getCompletedCount(dayInfo.date);
            
            return (
              <div
                key={index}
                className={`calendar-day ${
                  !dayInfo.isCurrentMonth ? 'other-month' : ''
                } ${isToday(dayInfo.date) ? 'today' : ''}`}
                onClick={() => handleDateClick(dayInfo.date)}
                onMouseEnter={(e) => handleDateHover(dayInfo.date, e)}
                onMouseLeave={handleDateLeave}
              >
                <span className="day-number">{dayInfo.date.getDate()}</span>
                {todoCount > 0 && (
                  <div className="todo-indicator">
                    <span className="todo-count">
                      {completedCount}/{todoCount}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 미리보기 툴팁 */}
      {hoveredDate && previewTodos.length > 0 && (
        <div
          className="todo-preview"
          style={{
            left: `${previewPosition.x}px`,
            top: `${previewPosition.y}px`,
          }}
        >
          <div className="preview-title">
            {formatDate(hoveredDate)} 할일
          </div>
          <ul className="preview-list">
            {previewTodos.slice(0, 5).map((todo) => (
              <li key={todo._id} className={todo.completed ? 'completed' : ''}>
                {todo.task}
              </li>
            ))}
            {previewTodos.length > 5 && (
              <li className="more">...외 {previewTodos.length - 5}개</li>
            )}
          </ul>
        </div>
      )}

      {/* 할일 모달 */}
      {showTodoModal && selectedDate && (
        <TodoModal
          date={selectedDate}
          onClose={handleTodoModalClose}
        />
      )}

      {/* 연월 선택 모달 */}
      {showMonthYearPicker && (
        <MonthYearPicker
          currentYear={year}
          currentMonth={month}
          onSelect={handleMonthYearSelect}
          onClose={() => setShowMonthYearPicker(false)}
        />
      )}

      {/* 검색 모달 */}
      {showSearchModal && (
        <SearchModal onClose={() => setShowSearchModal(false)} />
      )}
    </div>
  );
};

export default Calendar;

