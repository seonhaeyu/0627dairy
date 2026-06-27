// app.js - 각 화면 전환 기능을 먼저 구현합니다.

document.addEventListener('DOMContentLoaded', () => {
    // 1. 네비게이션 화면 전환 로직
    const navButtons = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view');

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            // 모든 버튼에서 active 클래스 제거
            navButtons.forEach(btn => btn.classList.remove('active'));
            // 클릭된 버튼에 active 클래스 추가
            button.classList.add('active');

            // 타겟 화면 ID 가져오기
            const targetViewId = button.getAttribute('data-target');

            // 모든 화면 숨기기
            views.forEach(view => view.classList.add('hidden'));
            // 타겟 화면만 보이기
            document.getElementById(targetViewId).classList.remove('hidden');
        });
    });

    // 2. API 키 저장 로직 구현
    const settingsForm = document.getElementById('settings-form');
    const apiKeyInput = document.getElementById('api-key');
    const settingsStatusMsg = document.getElementById('settings-status-msg');

    // 처음에 저장된 키가 있다면 불러와서 화면에 표시합니다.
    const savedApiKey = localStorage.getItem('gemini_api_key');
    if (savedApiKey) {
        apiKeyInput.value = savedApiKey;
    }

    // 설정창에서 '저장하기' 버튼을 눌렀을 때 동작
    settingsForm.addEventListener('submit', (e) => {
        e.preventDefault(); // 화면 깜빡임(새로고침) 방지
        const key = apiKeyInput.value.trim();
        
        if (key) {
            // 브라우저의 localStorage에 비밀번호를 안전하게 저장합니다.
            localStorage.setItem('gemini_api_key', key);
            
            // 저장되었다는 안내 메시지를 띄워줍니다.
            settingsStatusMsg.textContent = '✅ API 키가 브라우저에 성공적으로 저장되었습니다.';
            settingsStatusMsg.style.color = '#48bb78';
            
            // 3초 뒤에 안내 메시지를 지웁니다.
            setTimeout(() => {
                settingsStatusMsg.textContent = '';
            }, 3000);
        }
    });

    // 3. 일기 폼 제출 및 Gemini API 연동
    const diaryForm = document.getElementById('diary-form');
    const aiResponseArea = document.getElementById('ai-response-area');
    const aiMessageContent = document.getElementById('ai-message-content');
    const submitDiaryBtn = document.getElementById('submit-diary-btn');

    diaryForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // 폼 제출 시 화면 새로고침 방지

        // API 키가 있는지 먼저 확인합니다.
        const apiKey = localStorage.getItem('gemini_api_key');
        if (!apiKey) {
            alert('설정 메뉴에서 Gemini API 키를 먼저 입력해주세요!');
            return;
        }

        // 학생이 입력한 데이터 가져오기
        const studentName = document.getElementById('student-name').value;
        const emotion = document.querySelector('input[name="emotion"]:checked').value;
        const diaryContent = document.getElementById('diary-content').value;
        const dateStr = new Date().toISOString();

        // 선생님 대시보드에서 볼 수 있도록 로컬 스토리지에 일기 데이터 저장
        const newDiary = {
            id: Date.now(),
            date: dateStr,
            name: studentName,
            emotion: emotion,
            content: diaryContent
        };
        
        let diaries = JSON.parse(localStorage.getItem('student_diaries') || '[]');
        diaries.push(newDiary);
        localStorage.setItem('student_diaries', JSON.stringify(diaries));

        // AI 답변을 기다리는 동안 버튼 상태 변경
        submitDiaryBtn.disabled = true;
        submitDiaryBtn.textContent = 'AI 선생님이 일기를 읽고 있어요...⏳';
        aiResponseArea.classList.add('hidden');

        try {
            // 구글 Gemini AI에게 보낼 프롬프트(명령어) 작성
            const prompt = `학생 이름: ${studentName}\n오늘 기분: ${emotion}\n일기 내용: ${diaryContent}\n\n위 내용을 바탕으로 학생에게 초등학교 선생님처럼 매우 다정하고 공감하는 말투로 2~3문장 정도의 따뜻한 답장을 써주세요.`;
            
            // Gemini API 호출 (REST 방식)
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            if (!response.ok) {
                throw new Error('API 호출 에러');
            }

            const data = await response.json();
            const aiReply = data.candidates[0].content.parts[0].text;

            // AI 선생님의 답변을 화면에 표시
            aiMessageContent.innerHTML = `<p>${aiReply.replace(/\n/g, '<br>')}</p>`;
            aiResponseArea.classList.remove('hidden');

        } catch (error) {
            console.error(error);
            alert('AI 선생님과 연결하는데 문제가 생겼어요. API 키를 다시 한번 확인해주세요.');
        } finally {
            // 작업이 끝나면 버튼 상태를 원래대로 복구
            submitDiaryBtn.disabled = false;
            submitDiaryBtn.textContent = '일기장 덮기 (AI 선생님께 보내기)';
        }
    });

    // 4. 교사 대시보드 렌더링 로직
    const dashboardStats = document.querySelector('.dashboard-stats');
    const diaryListContainer = document.getElementById('diary-list-container');
    const refreshDashboardBtn = document.getElementById('refresh-dashboard-btn');
    const clearAllBtn = document.getElementById('clear-all-btn');

    // 이모지에 따른 감정 텍스트 매핑
    const emotionLabels = {
        'happy': '😆 행복해요',
        'good': '🙂 좋아요',
        'soso': '😐 그저 그래요',
        'sad': '😢 슬퍼요',
        'angry': '😡 화나요'
    };

    function renderDashboard() {
        const diaries = JSON.parse(localStorage.getItem('student_diaries') || '[]');
        
        // 최신 일기가 위로 오도록 정렬
        diaries.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (diaries.length === 0) {
            diaryListContainer.innerHTML = '<p class="empty-msg" style="text-align:center; color:#718096; padding: 20px;">아직 작성된 일기가 없습니다.</p>';
            dashboardStats.innerHTML = '<p style="text-align:center; color:#718096;">데이터가 없습니다.</p>';
            return;
        }

        let listHtml = '';
        const emotionCounts = { happy: 0, good: 0, soso: 0, sad: 0, angry: 0 };

        diaries.forEach(diary => {
            // 통계 집계
            if (emotionCounts[diary.emotion] !== undefined) {
                emotionCounts[diary.emotion]++;
            }

            // 날짜 예쁘게 표시하기
            const dateObj = new Date(diary.date);
            const dateStr = `${dateObj.getFullYear()}년 ${dateObj.getMonth()+1}월 ${dateObj.getDate()}일 ${dateObj.getHours()}:${String(dateObj.getMinutes()).padStart(2, '0')}`;

            listHtml += `
                <div class="diary-card">
                    <div class="diary-header">
                        <span class="student-name">🧑‍🎓 ${diary.name}</span>
                        <span class="diary-date">${dateStr}</span>
                    </div>
                    <div class="diary-emotion">기분: ${emotionLabels[diary.emotion] || diary.emotion}</div>
                    <div class="diary-text">${diary.content.replace(/\n/g, '<br>')}</div>
                </div>
            `;
        });
        
        diaryListContainer.innerHTML = listHtml;

        // 감정 통계 화면에 그리기
        const total = diaries.length;
        let statsHtml = '<h3 style="margin-top:0; color:#dd6b20;">학생들의 감정 온도 🌡️</h3><div class="stats-container">';
        for (const [key, count] of Object.entries(emotionCounts)) {
            if (count > 0) {
                const percent = Math.round((count / total) * 100);
                statsHtml += `<div class="stat-item"><span>${emotionLabels[key]}</span> <strong>${count}명 (${percent}%)</strong></div>`;
            }
        }
        statsHtml += '</div>';
        dashboardStats.innerHTML = statsHtml;
    }

    // 네비게이션에서 '선생님 대시보드' 탭을 누르면 최신 데이터를 불러옵니다.
    const teacherBtn = document.querySelector('.nav-btn[data-target="teacher-view"]');
    teacherBtn.addEventListener('click', renderDashboard);

    // 대시보드 내의 '새로고침' 버튼 동작
    refreshDashboardBtn.addEventListener('click', renderDashboard);

    // 전체 삭제 버튼 동작
    clearAllBtn.addEventListener('click', () => {
        if (confirm('정말로 모든 학생의 일기 데이터를 삭제하시겠습니까? (이 작업은 되돌릴 수 없습니다!)')) {
            localStorage.removeItem('student_diaries');
            renderDashboard();
            alert('모든 데이터가 삭제되었습니다.');
        }
    });

});
