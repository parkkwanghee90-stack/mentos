import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Landing from "@/pages/Landing";
import Diagnosis from "@/pages/Diagnosis";
import TeacherSelect from "@/pages/TeacherSelect";

import EnglishClassroomScreen from "@/pages/EnglishClassroom";
import ScienceClassroomScreen from "@/pages/ScienceClassroom";
import MathClassroomScreen from "@/pages/MathClassroom";
import MathClassroom_h_math4 from "@/pages/Math_h_math4";
import MathClassroom_h_math6 from "@/pages/Math_h_math6";
import HomeworkList from "@/pages/HomeworkList";
import HomeworkDetail from "@/pages/HomeworkDetail";
import Dashboard from "@/pages/Dashboard";

// Mock Exam
import MentosMockExam from "@/pages/MentosMockExam";
import LessonTest from "@/pages/LessonTest";
import { AppProvider } from "@/context/AppContext";
import { initStudentProfile } from "@/engine/studentProfileEngine";


export default function App() {
  useEffect(() => {
    initStudentProfile();
  }, []);

  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TeacherSelect />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/teacher" element={<TeacherSelect />} />
          
          <Route path="/class/english" element={<EnglishClassroomScreen />} />
          <Route path="/class/science" element={<ScienceClassroomScreen />} />
          <Route path="/class/math/h_math4" element={<MathClassroom_h_math4 />} />
          <Route path="/class/math/h_math6" element={<MathClassroom_h_math6 />} />
          <Route path="/class/math" element={<MathClassroomScreen />} />
          <Route path="/class/math/:teacherId" element={<MathClassroomScreen />} />
          
          <Route path="/test" element={<LessonTest />} />
          <Route path="/class/mock-exam" element={<MentosMockExam />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/homework" element={<HomeworkList />} />
          <Route path="/homework/:hwId" element={<HomeworkDetail />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
