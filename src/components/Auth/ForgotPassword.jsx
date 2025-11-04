import { useState } from 'react';
import { authAPI } from '../../api/auth';
import './Auth.css';

const ForgotPassword = ({ onShowLogin }) => {
  const [step, setStep] = useState(1); // 1: 본인확인, 2: 비밀번호 변경
  const [formData, setFormData] = useState({
    userId: '',
    email: '',
    newPassword: '',
    newPasswordConfirm: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.verify({
        userId: formData.userId,
        email: formData.email,
      });

      if (response.success && response.verified) {
        setStep(2);
      } else {
        setError(response.message || '일치하는 사용자 정보가 없습니다.');
      }
    } catch (err) {
      setError(err.response?.data?.message || '본인 확인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.newPassword !== formData.newPasswordConfirm) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.changePassword({
        userId: formData.userId,
        email: formData.email,
        newPassword: formData.newPassword,
      });

      if (response.success) {
        alert('비밀번호가 성공적으로 변경되었습니다.');
        onShowLogin();
      } else {
        setError(response.message || '비밀번호 변경에 실패했습니다.');
      }
    } catch (err) {
      setError(err.response?.data?.message || '비밀번호 변경 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>할일 앱</h1>
        <h2>비밀번호 찾기</h2>
        
        {step === 1 ? (
          <form onSubmit={handleVerify}>
            <p className="info-text">가입시 입력한 아이디와 이메일을 입력해주세요.</p>
            <div className="form-group">
              <label htmlFor="userId">아이디</label>
              <input
                type="text"
                id="userId"
                name="userId"
                value={formData.userId}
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
            {error && <div className="error-message">{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '확인 중...' : '본인 확인'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleChangePassword}>
            <p className="info-text">새로운 비밀번호를 입력해주세요.</p>
            <div className="form-group">
              <label htmlFor="newPassword">새 비밀번호</label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label htmlFor="newPasswordConfirm">새 비밀번호 확인</label>
              <input
                type="password"
                id="newPasswordConfirm"
                name="newPasswordConfirm"
                value={formData.newPasswordConfirm}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '변경 중...' : '비밀번호 변경'}
            </button>
          </form>
        )}
        
        <div className="auth-links">
          <button onClick={onShowLogin} className="link-button">
            로그인으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

