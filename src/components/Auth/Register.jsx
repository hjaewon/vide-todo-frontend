import { useState } from 'react';
import { authAPI } from '../../api/auth';
import './Auth.css';

const Register = ({ onShowLogin }) => {
  const [formData, setFormData] = useState({
    userId: '',
    password: '',
    passwordConfirm: '',
    email: '',
    nickname: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingId, setCheckingId] = useState(false);
  const [idAvailable, setIdAvailable] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // ID 입력시 중복 확인 상태 초기화
    if (name === 'userId') {
      setIdAvailable(null);
    }
  };

  const checkUserIdAvailability = async () => {
    if (!formData.userId) {
      setError('아이디를 입력해주세요.');
      return;
    }

    setCheckingId(true);
    setError('');

    try {
      const response = await authAPI.checkUserId(formData.userId);
      console.log('중복 확인 응답:', response);
      
      // 라우터 응답에 따라 처리
      if (response.success && response.available) {
        setIdAvailable(true);
        setError('');
      } else {
        setIdAvailable(false);
        setError(response.message || '이미 존재하는 사용자 ID입니다');
      }
    } catch (err) {
      console.error('중복 확인 에러:', err);
      setIdAvailable(false);
      setError(err.response?.data?.message || 'ID 중복 확인 중 오류가 발생했습니다.');
    } finally {
      setCheckingId(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 유효성 검사
    if (!idAvailable) {
      setError('아이디 중복 확인을 해주세요.');
      return;
    }

    if (formData.password !== formData.passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.register({
        userId: formData.userId,
        password: formData.password,
        email: formData.email,
        nickname: formData.nickname,
      });

      if (response.success) {
        alert('회원가입이 완료되었습니다.');
        onShowLogin();
      } else {
        setError(response.message || '회원가입에 실패했습니다.');
      }
    } catch (err) {
      setError(err.response?.data?.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>할일 앱</h1>
        <h2>회원가입</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="userId">아이디</label>
            <div className="input-with-button">
              <input
                type="text"
                id="userId"
                name="userId"
                value={formData.userId}
                onChange={handleChange}
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={checkUserIdAvailability}
                disabled={checkingId || loading}
                className="btn-secondary"
              >
                {checkingId ? '확인중...' : '중복확인'}
              </button>
            </div>
            {idAvailable !== null && (
              <span className={idAvailable ? 'success-message' : 'error-message'}>
                {idAvailable ? '사용 가능한 아이디입니다.' : error}
              </span>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="password">비밀번호</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="passwordConfirm">비밀번호 확인</label>
            <input
              type="password"
              id="passwordConfirm"
              name="passwordConfirm"
              value={formData.passwordConfirm}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">이메일</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="nickname">닉네임</label>
            <input
              type="text"
              id="nickname"
              name="nickname"
              value={formData.nickname}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          {error && !idAvailable && <div className="error-message">{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '가입 중...' : '회원가입'}
          </button>
        </form>
        <div className="auth-links">
          <button onClick={onShowLogin} className="link-button">
            이미 계정이 있으신가요? 로그인
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;

