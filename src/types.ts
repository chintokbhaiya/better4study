export interface User {
  id: string;
  name: string;
  role: 'teacher' | 'student';
  email?: string;
  studentId?: string; // e.g. STU101
  password?: string;
}

export interface StudentProfile {
  id: string;      // maps to User.id
  studentId: string; // e.g. STU101
  name: string;
  phone: string;
  class: string;
  subject: string;
  joinedDate: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string; // targets studentProfile.studentId
  date: string;       // YYYY-MM-DD
  subject: string;
  topic: string;
  duration: number;   // in minutes
}

export interface MCQQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0-3
  explanation?: string;
}

export interface Exam {
  id: string;
  studentId: string;
  chapterName: string;
  subject: string;
  createdAt: string;
  questions: MCQQuestion[];
  isCompleted: boolean;
  score?: number;
  totalQuestions: number;
  improvementTips?: string; // Recommendation from Gemini API
  studentAnswers?: number[]; // indices of submitted answers
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  imageData: string; // Base64 image data
  mimeType: string;  // e.g. "image/png"
  uploadedAt: string;
}

export interface LocalDatabaseState {
  users: User[];
  students: StudentProfile[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  studyMaterials?: StudyMaterial[];
}
