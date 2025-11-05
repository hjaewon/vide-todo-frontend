import { useState, useEffect } from 'react';
import { memosAPI } from '../../api/memos';
import './Memo.css';

const Memo = ({ isVisible, onToggle }) => {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    loadMemo();
  }, []);

  const loadMemo = async () => {
    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        console.error('사용자 정보가 없습니다.');
        return;
      }

      const response = await memosAPI.getMemo(user.userId);
      if (response.success && response.data) {
        setContent(response.data.content || '');
      }
    } catch (error) {
      console.error('메모 로드 실패:', error);
    }
  };

  const saveMemo = async (contentToSave) => {
    setIsSaving(true);
    try {
      // 로그인한 사용자 정보 가져오기
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        console.error('사용자 정보가 없습니다.');
        return;
      }

      console.log('메모 저장 시작:', contentToSave);
      const response = await memosAPI.saveMemo(user.userId, contentToSave || content);
      console.log('메모 저장 응답:', response);
      
      if (response.success) {
        setLastSaved(new Date());
      } else {
        console.error('메모 저장 실패:', response.message);
        alert('메모 저장에 실패했습니다: ' + response.message);
      }
    } catch (error) {
      console.error('메모 저장 에러:', error);
      alert('메모 저장에 실패했습니다: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e) => {
    setContent(e.target.value);
  };

  useEffect(() => {
    // 자동 저장 (5초마다)
    if (content === '') return; // 빈 내용은 저장하지 않음
    
    const timer = setTimeout(() => {
      saveMemo(content);
    }, 5000);

    return () => clearTimeout(timer);
  }, [content]);

  // isVisible이 false면 null 반환 (버튼은 MainPage에서 렌더링)
  if (!isVisible) {
    return null;
  }

  return (
    <div className="memo-container">
      <div className="memo-header">
        <h3>메모장</h3>
        <div className="memo-actions">
          {lastSaved && (
            <span className="last-saved">
              마지막 저장: {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <button onClick={() => saveMemo(content)} disabled={isSaving} className="save-btn">
            {isSaving ? '저장 중...' : '저장'}
          </button>
          <button onClick={onToggle} className="close-btn">
            ✕
          </button>
        </div>
      </div>
      <textarea
        className="memo-textarea"
        value={content}
        onChange={handleChange}
        placeholder="메모를 입력하세요..."
      />
    </div>
  );
};

export default Memo;

