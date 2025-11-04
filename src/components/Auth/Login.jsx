import { useState } from 'react';
import { authAPI } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const Login = ({ onShowRegister, onShowForgotPassword }) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login({ userId, password });
      if (response.success) {
        login(response.data);
      } else {
        setError(response.message || '로그인에 실패했습니다.');
      }
    } catch (err) {
      console.error('로그인 에러:', err.response?.data);
      const errorMsg = err.response?.data?.message || '로그인 중 오류가 발생했습니다.';
      const errorDetail = err.response?.data?.error;
      
      if (errorDetail && errorDetail.includes('buffering timed out')) {
        setError('서버 데이터베이스 연결 오류입니다. 잠시 후 다시 시도해주세요.');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>할일 앱</h1>
        <h2>로그인</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="userId">아이디</label>
            <input
              type="text"
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">비밀번호</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
        <div className="auth-links">
          <button onClick={onShowRegister} className="link-button">
            회원가입
          </button>
          <span>|</span>
          <button onClick={onShowForgotPassword} className="link-button">
            비밀번호 찾기
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;

