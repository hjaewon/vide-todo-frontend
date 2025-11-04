import { useState } from 'react';
import './Modal.css';

const MonthYearPicker = ({ currentYear, currentMonth, onSelect, onClose }) => {
  const [view, setView] = useState('month'); // 'month' or 'year'
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const months = [
    '1월', '2월', '3월', '4월', '5월', '6월',
    '7월', '8월', '9월', '10월', '11월', '12월',
  ];

  // 현재 연도 기준 ±5년
  const generateYears = () => {
    const years = [];
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      years.push(i);
    }
    return years;
  };

  const years = generateYears();

  const handleMonthClick = (monthIndex) => {
    onSelect(selectedYear, monthIndex);
  };

  const handleYearClick = (year) => {
    setSelectedYear(year);
    setView('month');
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal-content month-year-picker">
        <div className="modal-header">
          <h2>
            {view === 'month' ? (
              <span onClick={() => setView('year')} className="year-title">
                {selectedYear}년
              </span>
            ) : (
              '연도 선택'
            )}
          </h2>
          <button onClick={onClose} className="modal-close-btn">
            ✕
          </button>
        </div>
        <div className="modal-body">
          {view === 'month' ? (
            <div className="month-grid">
              {months.map((month, index) => (
                <button
                  key={index}
                  onClick={() => handleMonthClick(index)}
                  className={`month-btn ${
                    index === currentMonth && selectedYear === currentYear
                      ? 'active'
                      : ''
                  }`}
                >
                  {month}
                </button>
              ))}
            </div>
          ) : (
            <div className="year-grid">
              {years.map((year) => (
                <button
                  key={year}
                  onClick={() => handleYearClick(year)}
                  className={`year-btn ${year === currentYear ? 'active' : ''}`}
                >
                  {year}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MonthYearPicker;

