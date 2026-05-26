import React, { useState, useEffect } from 'react';
import { User, StudentProfile, AttendanceRecord, Exam, LocalDatabaseState, StudyMaterial } from './types';
import { INITIAL_DATABASE } from './initialData';
import LoginScreen from './components/LoginScreen';
import TeacherHome from './components/TeacherHome';
import StudentHome from './components/StudentHome';

export default function App() {
  const [database, setDatabase] = useState<LocalDatabaseState>(() => {
    try {
      const persisted = localStorage.getItem('tuition_care_db');
      if (persisted) {
        return JSON.parse(persisted);
      }
    } catch (e) {
      console.error("Local DB loading failed:", e);
    }
    return INITIAL_DATABASE;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('tuition_care_active_user');
      if (savedUser) {
        return JSON.parse(savedUser);
      }
    } catch (e) {
      console.error("Active user session loading failed:", e);
    }
    return null;
  });

  // Keep LocalStorage Synced
  useEffect(() => {
    localStorage.setItem('tuition_care_db', JSON.stringify(database));
  }, [database]);

  // Handle Login & logout session
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('tuition_care_active_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('tuition_care_active_user');
  };

  // State Mutator: Register student profile and credentials
  const handleAddStudent = (newStudent: StudentProfile, newUser: User) => {
    setDatabase((prev) => ({
      ...prev,
      students: [...prev.students, newStudent],
      users: [...prev.users, newUser]
    }));
  };

  // State Mutator: Register new teacher
  const handleAddTeacher = (newUser: User) => {
    setDatabase((prev) => ({
      ...prev,
      users: [...prev.users, newUser]
    }));
  };

  // State Mutator: Record teaching attendance session
  const handleAddAttendance = (newRecord: AttendanceRecord) => {
    setDatabase((prev) => ({
      ...prev,
      attendance: [...prev.attendance, newRecord]
    }));
  };

  // State Mutator: Append assigned quiz from Teacher
  const handleAddExam = (newExam: Exam) => {
    setDatabase((prev) => ({
      ...prev,
      exams: [...prev.exams, newExam]
    }));
  };

  // State Mutator: Delete Student profile matching student ID & their history
  const handleDeleteStudent = (studentId: string) => {
    setDatabase((prev) => ({
      ...prev,
      students: prev.students.filter((st) => st.studentId !== studentId),
      users: prev.users.filter((u) => u.studentId !== studentId),
      attendance: prev.attendance.filter((a) => a.studentId !== studentId),
      exams: prev.exams.filter((e) => e.studentId !== studentId)
    }));
  };

  // State Mutator: Delete attendance
  const handleDeleteAttendance = (attId: string) => {
    setDatabase((prev) => ({
      ...prev,
      attendance: prev.attendance.filter((a) => a.id !== attId)
    }));
  };

  // State Mutator: Delete exam
  const handleDeleteExam = (examId: string) => {
    setDatabase((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== examId)
    }));
  };

  // State Mutator: Add study material
  const handleAddStudyMaterial = (newMaterial: StudyMaterial) => {
    setDatabase((prev) => ({
      ...prev,
      studyMaterials: [...(prev.studyMaterials || []), newMaterial]
    }));
  };

  // State Mutator: Delete study material
  const handleDeleteStudyMaterial = (id: string) => {
    setDatabase((prev) => ({
      ...prev,
      studyMaterials: (prev.studyMaterials || []).filter((m) => m.id !== id)
    }));
  };

  // State Mutator: Submit Student Exam assessment with computed recommendation
  const handleSubmitExam = (examId: string, score: number, studentAnswers: number[], improvementTips: string) => {
    setDatabase((prev) => {
      const updatedExams = prev.exams.map((ex) => {
        if (ex.id === examId) {
          return {
            ...ex,
            isCompleted: true,
            score: score,
            studentAnswers: studentAnswers,
            improvementTips: improvementTips
          };
        }
        return ex;
      });
      return {
        ...prev,
        exams: updatedExams
      };
    });
  };

  // Router View dispatcher
  if (!currentUser) {
    return (
      <LoginScreen
        users={database.users}
        onLogin={handleLogin}
        onRegisterTeacher={handleAddTeacher}
        onRegisterStudent={handleAddStudent}
      />
    );
  }

  if (currentUser.role === 'teacher') {
    return (
      <TeacherHome
        teacher={currentUser}
        students={database.students}
        attendance={database.attendance}
        exams={database.exams}
        studyMaterials={database.studyMaterials || []}
        onLogout={handleLogout}
        onAddStudent={handleAddStudent}
        onAddAttendance={handleAddAttendance}
        onAddExam={handleAddExam}
        onDeleteStudent={handleDeleteStudent}
        onDeleteAttendance={handleDeleteAttendance}
        onDeleteExam={handleDeleteExam}
        onAddStudyMaterial={handleAddStudyMaterial}
        onDeleteStudyMaterial={handleDeleteStudyMaterial}
      />
    );
  }

  // Else, role is student
  const matchedStudent = database.students.find((st) => st.studentId === currentUser.studentId);
  
  if (!matchedStudent) {
    // Graceful fallback if student profile was deleted but session was retained
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 text-center">
        <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm max-w-sm">
          <p className="text-sm font-semibold text-zinc-800">আপনার ছাত্র প্রোফাইলটি ডিলীট করা হয়েছে।</p>
          <button
            onClick={handleLogout}
            className="mt-4 px-4 py-2 bg-zinc-950 text-white rounded-xl text-xs font-semibold"
          >
            ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <StudentHome
      student={matchedStudent}
      attendance={database.attendance}
      exams={database.exams}
      studyMaterials={database.studyMaterials || []}
      onLogout={handleLogout}
      onSubmitExam={handleSubmitExam}
    />
  );
}
