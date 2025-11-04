// 날짜를 YYYY-MM-DD 형식으로 변환
export const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// YYYY-MM-DD 형식의 문자열을 Date 객체로 변환
export const parseDate = (dateString) => {
  return new Date(dateString);
};

// 해당 월의 첫 날 구하기
export const getFirstDayOfMonth = (year, month) => {
  return new Date(year, month, 1);
};

// 해당 월의 마지막 날 구하기
export const getLastDayOfMonth = (year, month) => {
  return new Date(year, month + 1, 0);
};

// 해당 월의 달력 배열 생성 (이전/다음 월 포함)
export const generateCalendarDays = (year, month) => {
  const firstDay = getFirstDayOfMonth(year, month);
  const lastDay = getLastDayOfMonth(year, month);
  
  const firstDayOfWeek = firstDay.getDay(); // 0 (일요일) ~ 6 (토요일)
  const lastDate = lastDay.getDate();
  
  const days = [];
  
  // 이전 달 날짜들
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, prevMonthLastDay - i),
      isCurrentMonth: false,
    });
  }
  
  // 현재 달 날짜들
  for (let i = 1; i <= lastDate; i++) {
    days.push({
      date: new Date(year, month, i),
      isCurrentMonth: true,
    });
  }
  
  // 다음 달 날짜들 (6줄 완성을 위해)
  const remainingDays = 42 - days.length; // 6주 * 7일
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      date: new Date(year, month + 1, i),
      isCurrentMonth: false,
    });
  }
  
  return days;
};

// 오늘 날짜인지 확인
export const isToday = (date) => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

// 같은 날짜인지 확인
export const isSameDate = (date1, date2) => {
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};

