// src/engine/homeworkEngine.js

// src/engine/homeworkEngine.js

export const HomeworkEngine = {
  run: async ({ teacherId, subject, grade, rank, homeworkType, image }) => {
    
    const now = new Date().toISOString();
    let effectiveSubject = subject || '영어';

    // 1. 제출 상태 디버그 출력
    console.log(`[HOMEWORK SUBMIT]
teacher=${teacherId}
subject=${effectiveSubject}
imageUploaded=true`);

    // 제출 기록 스키마 생성
    const submissionData = {
      studentId: 'student_001',
      teacherId,
      subject: effectiveSubject,
      homeworkId: `hw_${Date.now()}`,
      homeworkType: homeworkType || 'reading',
      imageUrl: image ? "uploaded_photo.jpg" : null,
      submittedAt: now,
      status: "submitted"
    };

    // 2. 공통 딜레이 (모의 체점 - OCR 등)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 3. 가상의 채점 기준치
    const readingScore = Math.floor(Math.random() * 20) + 70;
    const vocabScore = Math.floor(Math.random() * 20) + 70;
    const totalScore = Math.round((readingScore + vocabScore) / 2);

    let wrongParts = [];
    let feedback = "";
    if (vocabScore < 80) {
      wrongParts.push("핵심 어휘 부분");
      feedback = "단어 철자 및 의미 숙지 보완 필요";
    } else if (readingScore < 80) {
      wrongParts.push("시제");
      feedback = "문장 내 시제 해석 능력 보완 필요";
    } else {
      wrongParts.push("일부 구문");
      feedback = "전반적으로 우수하나 구조 파악 약간 보완 필요";
    }

    const checkData = {
      readingScore,
      vocabScore,
      totalScore,
      wrongParts,
      feedback,
      checkedAt: new Date().toISOString()
    };

    // 4. 로컬 DB 통합 저장 (다음 수업 연동용)
    const resultData = { ...submissionData, ...checkData };
    const pastHomeworks = JSON.parse(localStorage.getItem('mentos_homework_results') || '[]');
    pastHomeworks.push(resultData);
    localStorage.setItem('mentos_homework_results', JSON.stringify(pastHomeworks));

    // 5. 학부모 푸시 발송
    const joinedWrongs = wrongParts.join('와(과) ');
    const parentMsg = `오늘 ${effectiveSubject} 숙제가 제출되었고 검사까지 완료되었습니다.\n점수는 ${totalScore}점이며, ${joinedWrongs} 보완이 필요합니다.`;
    
    console.log(`[HOMEWORK CHECK]
ocrSuccess=true
score=${totalScore}
feedbackGenerated=true
parentPushSent=true`);
    console.log('[PUSH → 학부모]', parentMsg);

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('[멘토스 OS 숙제 알림]', { body: `숙제 검사 완료! ${totalScore}점`, icon: '/favicon.ico' });
    }

    return resultData;
  }
};

// 미제출 스케줄러 (모의 함수)
export const checkUnsubmittedHomeworks = () => {
  console.log('[PUSH → 학생] 숙제가 아직 제출되지 않았습니다.');
};

// 뒤로 호환성을 위해 기존 processHomeworkSubmission도 감싸줍니다
export const processHomeworkSubmission = async (args) => {
  return await HomeworkEngine.run({
    teacherId: args.teacherId,
    subject: args.subject,
    grade: '고1',
    rank: '3등급',
    homeworkType: 'reading',
    image: args.imageFile
  });
};
