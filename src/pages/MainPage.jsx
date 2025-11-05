import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Calendar from '../components/Calendar/Calendar';
import Memo from '../components/Memo/Memo';
import './MainPage.css';

const MainPage = () => {
  const [isMemoVisible, setIsMemoVisible] = useState(true);
  const { user, logout } = useAuth();

  return (
    <div className="main-page">
      <header className="main-header">
        <h1>할일 앱</h1>
        <div className="user-info">
          <span>{user?.nickname}님 환영합니다!</span>
          <button onClick={logout} className="logout-btn">
            로그아웃
          </button>
        </div>
      </header>
      <div className="main-content">
        <div className={`calendar-section ${!isMemoVisible ? 'full-width' : ''}`}>
          <Calendar />
        </div>
        {isMemoVisible && (
          <div className="memo-section">
            <Memo isVisible={isMemoVisible} onToggle={() => setIsMemoVisible(!isMemoVisible)} />
          </div>
        )}
      </div>
      {!isMemoVisible && (
        <button className="memo-toggle-btn-global" onClick={() => setIsMemoVisible(true)}>
          📝 메모 열기
        </button>
      )}
    </div>
  );
};

export default MainPage;

