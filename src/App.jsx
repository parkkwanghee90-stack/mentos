import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Diagnosis from "./pages/Diagnosis";
import TeacherSelect from "./pages/TeacherSelect";
import Classroom from "./pages/Classroom";
import Dashboard from "./pages/Dashboard";
import LessonTest from "./pages/LessonTest";
import { AppProvider } from "./context/AppContext";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TeacherSelect />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/teacher" element={<TeacherSelect />} />
          <Route path="/class" element={<Classroom />} />
          <Route path="/test" element={<LessonTest />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/test-eng" element={<ClassroomWrapper subject="english" />} />
          <Route path="/test-math" element={<ClassroomWrapper subject="math" />} />
          <Route path="/test-sci" element={<ClassroomWrapper subject="physics" />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

import { useLocation } from 'react-router-dom';
function ClassroomWrapper({ subject }) {
  const location = useLocation();
  location.state = { subject, level: 'F', grade: '고1' };
  return <Classroom />;
}
