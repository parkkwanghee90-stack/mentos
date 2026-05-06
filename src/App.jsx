import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "@/pages/Landing";
import Diagnosis from "@/pages/Diagnosis";
import TeacherSelect from "@/pages/TeacherSelect";
import GradeSelect from "@/pages/GradeSelect";

import EnglishClassroomScreen from "@/pages/EnglishClassroom";
import ScienceClassroomScreen from "@/pages/ScienceClassroom";
import MathClassroomScreen from "@/pages/MathClassroom";
import MathClassroomMobile from "@/pages/MathClassroom_Mobile";
import MathClassroom_h_math4 from "@/pages/Math_h_math4";
import MathClassroom_h_math6 from "@/pages/Math_h_math6";
import HomeworkList from "@/pages/HomeworkList";
import HomeworkDetail from "@/pages/HomeworkDetail";
import HomeworkMathBox from "@/pages/HomeworkMathBox";
import Dashboard from "@/pages/Dashboard";
import ParentDashboard from "@/pages/ParentDashboard";

// Auth & Gate
import LoginGate from "@/components/auth/LoginGate";

// Mock Exam
import MentosMockExam from "@/pages/MentosMockExam";
import LessonTest from "@/pages/LessonTest";
import { AppProvider } from "@/context/AppContext";
import { initStudentProfile } from "@/engine/studentProfileEngine";

/**
 * MathResponsiveRoute: 
 * 화면 너비에 따라 모바일/데스크탑 버전을 스위칭하는 게이트
 */
function MathResponsiveRoute() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = width <= 768;

  if (isMobile) {
    console.log("📱 RENDER: MathClassroom_Mobile (모바일 전용 UI)");
    return <MathClassroomMobile />;
  } else {
    console.log("💻 RENDER: MathClassroom (데스크탑 표준 UI)");
    return <MathClassroomScreen />;
  }
}

export default function App() {
  useEffect(() => {
    initStudentProfile();
  }, []);

  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GradeSelect />} />
          <Route path="/landing" element={<Landing />} />
          {/* <Route path="/diagnosis" element={<Diagnosis />} /> */}
          {/* <Route path="/teacher" element={<TeacherSelect />} /> */}
          <Route path="/grade-select" element={<GradeSelect />} />
          
          <Route path="/class/english" element={<EnglishClassroomScreen />} />
          <Route path="/class/science" element={<ScienceClassroomScreen />} />
          
          {/* 수학 교실: 반응형 게이트 적용 */}
          <Route path="/class/math/h_math4" element={<MathClassroom_h_math4 />} />
          <Route path="/class/math/h_math6" element={<MathClassroom_h_math6 />} />
          <Route path="/class/math" element={<MathResponsiveRoute />} />
          <Route path="/class/math/:teacherId" element={<MathResponsiveRoute />} />
          
          <Route path="/test" element={<LessonTest />} />
          <Route path="/class/mock-exam" element={<MentosMockExam />} />
          
          {/* 로그인 필수 라우트: LoginGate 적용 */}
          <Route path="/dashboard" element={<LoginGate required={true}><Dashboard /></LoginGate>} />
          <Route path="/parent/dashboard" element={<LoginGate required={true}><ParentDashboard /></LoginGate>} />
          <Route path="/homework" element={<LoginGate required={true}><HomeworkList /></LoginGate>} />
          
          <Route path="/homework/:hwId" element={<HomeworkDetail />} />
          <Route path="/homework/math/:homeworkId" element={<HomeworkMathBox />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

