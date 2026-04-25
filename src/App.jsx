import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Students from './pages/Students.jsx'
import StudentProfile from './pages/StudentProfile.jsx'
import SF10 from './pages/SF10.jsx'
import Enrollment from './pages/Enrollment.jsx'
import EnrollmentApplications from './pages/EnrollmentApplications.jsx'
import EnrollmentDetails from './pages/EnrollmentDetails.jsx'
import Sections from './pages/Sections.jsx'
import SectionDetail from './pages/SectionDetail.jsx'
import Grades from './pages/Grades.jsx'
import Attendance from './pages/Attendance.jsx'
import Documents from './pages/Documents.jsx'
import SchoolYears from './pages/SchoolYears.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'
import Statistics from './pages/Statistics.jsx'
import ClassRecords from './pages/ClassRecords.jsx'
import ClassRecordReport from './pages/ClassRecordReport.jsx'
import Teachers from './pages/Teachers.jsx'
import TeacherDashboard from './pages/TeacherDashboard.jsx'
import TeacherGradeInput from './pages/TeacherGradeInput.jsx'
import TeacherClasses from './pages/TeacherClasses.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />

      <Route element={<DashboardLayout />}>
        {/* Registrar */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/students/:id" element={<StudentProfile />} />
        <Route path="/students/:id/sf10" element={<SF10 />} />
        <Route path="/enrollment" element={<Enrollment />} />
        <Route path="/enrollment/applications" element={<EnrollmentApplications />} />
        <Route path="/enrollment/details" element={<EnrollmentDetails />} />
        <Route path="/sections" element={<Sections />} />
        <Route path="/sections/:id" element={<SectionDetail />} />
        <Route path="/grades" element={<Grades />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/school-years" element={<SchoolYears />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/class-records" element={<ClassRecords />} />
        <Route path="/class-records/:reportId" element={<ClassRecordReport />} />
        <Route path="/teachers" element={<Teachers />} />
        <Route path="/settings" element={<Settings />} />

        {/* Teacher portal */}
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/teacher/grades" element={<TeacherGradeInput />} />
        <Route path="/teacher/classes" element={<TeacherClasses />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
