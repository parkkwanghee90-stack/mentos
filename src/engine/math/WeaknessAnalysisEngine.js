/**
 * 모의고사 취약단원 분석 및 맞춤형 보강 문제 생성 엔진
 */

export class WeaknessAnalysisEngine {
  /**
   * 학생의 오답 데이터를 기반으로 취약단원을 분석하고 보강 세트를 생성합니다.
   * @param {Array} examQuestions - 모의고사 전체 문제 객체 배열 (metadata 포함)
   * @param {Array} studentWrongIds - 학생이 틀린 문제의 ID 배열
   * @param {number} score - 학생의 점수 (0-100)
   * @returns {Object} { report, drillSet }
   */
  static analyzeAndGenerateDrill(examQuestions, studentWrongIds, score = 0) {
    const ALIAS_MAP = {
      '지수로그': '지수함수',
      '지수함수와 로그함수': '지수함수',
      '지수': '지수',
      '로그': '로그',
      '삼각함수': '삼각함수',
      '수열': '수열',
      '함수의 극한과 연속': '함수',
      '함수의 극한': '함수',
      '함수의 연속': '함수',
      '미분': '미분',
      '적분': '적분',
      '수열의 극한': '수열',
      '미분법': '미분',
      '적분법': '적분',
      '경우의 수': '순열과조합',
      '순열과 조합': '순열과조합',
      '확률': '확률',
      '통계': '통계'
    };

    const totalQuestions = examQuestions.length;
    const totalWrong = studentWrongIds.length;
    const accuracy = Math.round(((totalQuestions - totalWrong) / totalQuestions) * 100);

    // 1. 단원별, 레벨별, 유형별 통계 집계
    const stats = {
      byUnit: {},
      byLevel: {},
      byType: {}
    };

    examQuestions.forEach(q => {
      const isWrong = studentWrongIds.includes(q.id);
      
      const unitKey = q.weakConcept || q.concept?.[0] || q.problemType || q.unit || '기본단원';
      const mappedAlias = ALIAS_MAP[unitKey] || ALIAS_MAP[q.unit] || unitKey;
      
      // Unit stats
      if (!stats.byUnit[unitKey]) stats.byUnit[unitKey] = { total: 0, wrong: 0, alias: mappedAlias };
      stats.byUnit[unitKey].total++;
      if (isWrong) stats.byUnit[unitKey].wrong++;

      // Level stats
      if (!stats.byLevel[q.level]) stats.byLevel[q.level] = { total: 0, wrong: 0 };
      stats.byLevel[q.level].total++;
      if (isWrong) stats.byLevel[q.level].wrong++;

      // Type stats
      if (!stats.byType[q.problemType]) stats.byType[q.problemType] = { total: 0, wrong: 0 };
      stats.byType[q.problemType].total++;
      if (isWrong) stats.byType[q.problemType].wrong++;
    });

    // 오답률 계산
    Object.values(stats.byUnit).forEach(s => s.errorRate = s.wrong / s.total);
    Object.values(stats.byLevel).forEach(s => s.errorRate = s.wrong / s.total);
    Object.values(stats.byType).forEach(s => s.errorRate = s.wrong / s.total);

    // 2. 취약 단원 추출
    let weakUnits = Object.entries(stats.byUnit)
      .filter(([_, s]) => s.wrong > 0)
      .sort((a, b) => {
         const math1Aliases = ['지수', '로그', '지수함수', '삼각함수', '수열'];
         const aIsMath1 = math1Aliases.includes(a[1].alias) ? 1 : 0;
         const bIsMath1 = math1Aliases.includes(b[1].alias) ? 1 : 0;
         if (aIsMath1 !== bIsMath1) return bIsMath1 - aIsMath1; // 수학1 우선
         return b[1].wrong - a[1].wrong || b[1].errorRate - a[1].errorRate;
      })
      .map(([unit, s]) => ({ unit, alias: s.alias, wrong: s.wrong, total: s.total, errorRate: s.errorRate }));

    // 오답 개념이 많아도 핵심 약점 단원 최대 3개만 선택
    const topN = 3;
    const topWeakUnits = weakUnits.slice(0, topN);

    let drillStrategy = 'NORMAL';
    let targetLevel = 3;

    // 난이도 규칙
    if (score < 50) {
      targetLevel = 2;
      drillStrategy = 'EASY';
    } else if (score < 80) {
      targetLevel = 3;
      drillStrategy = 'NORMAL';
    } else {
      targetLevel = 4;
      drillStrategy = 'HARD';
    }

    // 3. 보강 문제(Drill) 생성
    const drillSet = [];
    topWeakUnits.forEach(wu => {
      // 각 단원 5문제 고정
      const problemLevels = [targetLevel, targetLevel, targetLevel, targetLevel, targetLevel];

      drillSet.push({
        unit: wu.unit,
        alias: wu.alias,
        drillQuestions: problemLevels.map((lvl, idx) => ({
          drillId: `drill_${wu.alias}_${lvl}_${idx}`,
          unit: wu.unit,
          alias: wu.alias,
          level: lvl,
          type: '보강문제',
          tag: '자동생성'
        }))
      });
    });

    // 유형별 가장 많이 틀린 1위 찾기 (리포트용)
    const topWeakType = Object.entries(stats.byType)
      .filter(([_, s]) => s.wrong > 0)
      .sort((a, b) => b[1].wrong - a[1].wrong)[0];

    const report = {
      accuracy,
      totalWrong,
      stats,
      topWeakUnits,
      topWeakType: topWeakType ? topWeakType[0] : '없음',
      drillStrategy
    };

    return { report, drillSet };
  }
}
