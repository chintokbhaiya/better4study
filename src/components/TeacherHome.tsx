import React, { useState, useRef } from 'react';
import { User, StudentProfile, AttendanceRecord, Exam, MCQQuestion, StudyMaterial } from '../types';
import { UserPlus, Calendar, Award, BookOpen, Clock, FileImage, Upload, ListFilter, Play, Trash, Check, Database, Sparkles, LogOut, FileText, CheckCircle2, ChevronRight, Eye, FolderOpen, Search } from 'lucide-react';

interface TeacherHomeProps {
  teacher: User;
  students: StudentProfile[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  studyMaterials: StudyMaterial[];
  onLogout: () => void;
  onAddStudent: (newStudent: StudentProfile, newUser: User) => void;
  onAddAttendance: (newRecord: AttendanceRecord) => void;
  onAddExam: (newExam: Exam) => void;
  onDeleteStudent: (studentId: string) => void;
  onDeleteAttendance: (attId: string) => void;
  onDeleteExam: (examId: string) => void;
  onAddStudyMaterial: (newMaterial: StudyMaterial) => void;
  onDeleteStudyMaterial: (id: string) => void;
}

// Solid High-Quality Bangladeshi School Physics Page Base64 to supply as standard presets
const PRESET_PAGES = [
  {
    title: "পদার্থবিজ্ঞান - কাজ ও শক্তি (অধ্যায় ৪)",
    desc: "গতির সাথে কাজের সম্পর্ক এবং ভর ও গতিশক্তি",
    // 1x1 clean slate placeholder to make uploading seamless
    data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    mime: "image/png"
  },
  {
    title: "গণিত - ত্রিকোণমিতি অনুপাত",
    desc: "ত্রিকোণমিতির মৌলিক সূত্ৰ ও মান",
    data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    mime: "image/png"
  }
];

export default function TeacherHome({
  teacher,
  students,
  attendance,
  exams,
  studyMaterials,
  onLogout,
  onAddStudent,
  onAddAttendance,
  onAddExam,
  onDeleteStudent,
  onDeleteAttendance,
  onDeleteExam,
  onAddStudyMaterial,
  onDeleteStudyMaterial
}: TeacherHomeProps) {
  
  // States
  const [activeTab, setActiveTab ] = useState<'students' | 'tracker' | 'exam' | 'analytics' | 'materials'>('students');
  const [selectedStudentForView, setSelectedStudentForView] = useState<StudentProfile | null>(null);
  const [selectedReviewExam, setSelectedReviewExam] = useState<Exam | null>(null);
  const [reviewingStudentName, setReviewingStudentName] = useState<string>('');

  // Study Materials Form States
  const [matTitle, setMatTitle] = useState('');
  const [matSubject, setMatSubject] = useState('পদার্থবিজ্ঞান');
  const [matChapter, setMatChapter] = useState('');
  const [matBase64, setMatBase64] = useState<string>('');
  const [matMime, setMatMime] = useState<string>('');
  const [matUploadSuccess, setMatUploadSuccess] = useState(false);
  const [matSearchQuery, setMatSearchQuery] = useState('');
  const [selectedPreviewMaterial, setSelectedPreviewMaterial] = useState<StudyMaterial | null>(null);

  const matFileInputRef = useRef<HTMLInputElement>(null);

  // Forms
  // Student Form
  const [newStuName, setNewStuName] = useState('');
  const [newStuClass, setNewStuClass] = useState('দশম শ্রেণী');
  const [newStuPhone, setNewStuPhone] = useState('');
  const [newStuSubject, setNewStuSubject] = useState('পদার্থবিজ্ঞান ও গণিত');
  const [createdCredentials, setCreatedCredentials] = useState<{ id: string; pass: string } | null>(null);

  // Attendance Form
  const [attStudentId, setAttStudentId] = useState(students[0]?.studentId || '');
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [attSubject, setAttSubject] = useState('পদার্থবিজ্ঞান');
  const [attDuration, setAttDuration] = useState(90);
  const [attTopic, setAttTopic] = useState('');
  const [showAttSuccess, setShowAttSuccess] = useState(false);

  // Exam Generator Form
  const [examStudentId, setExamStudentId] = useState(students[0]?.studentId || '');
  const [examSubject, setExamSubject] = useState('পদার্থবিজ্ঞান');
  const [examChapter, setExamChapter] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imageMime, setImageMime] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<MCQQuestion[]>([]);
  const [aiResponseStatus, setAiResponseStatus] = useState('');
  const [examPublished, setExamPublished] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handler: Register New Student
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName || !newStuPhone) {
      alert("অনুগ্রহ করে সকল তথ্য পূরণ করুন!");
      return;
    }

    // Generate unique ID
    const nextNum = students.length + 101;
    const nextStudentId = `STU${nextNum}`;
    const defaultPassword = "123456";

    const newStudent: StudentProfile = {
      id: `student-gen-${Date.now()}`,
      studentId: nextStudentId,
      name: newStuName,
      phone: newStuPhone,
      class: newStuClass,
      subject: newStuSubject,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    const newUser: User = {
      id: newStudent.id,
      name: newStuName,
      role: 'student',
      studentId: nextStudentId,
      password: defaultPassword
    };

    onAddStudent(newStudent, newUser);

    // Keep feedback credentials
    setCreatedCredentials({
      id: nextStudentId,
      pass: defaultPassword
    });

    // Reset Form
    setNewStuName('');
    setNewStuPhone('');
  };

  // Handler: Add Attendance
  const handleCreateAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attStudentId || !attTopic) {
      alert("অনুগ্রহ করে সম্পূর্ণ টপিক লিখে দিন!");
      return;
    }

    const newRecord: AttendanceRecord = {
      id: `att-gen-${Date.now()}`,
      studentId: attStudentId,
      date: attDate,
      subject: attSubject,
      topic: attTopic,
      duration: Number(attDuration)
    };

    onAddAttendance(newRecord);
    setShowAttSuccess(true);
    setAttTopic('');
    setTimeout(() => setShowAttSuccess(false), 4000);
  };

  // Process File Upload (Image or PDF) to Base64
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageMime(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
      
      const isPdf = file.type === "application/pdf";
      setAiResponseStatus(isPdf 
        ? `সফলভাবে PDF আপলোড হয়েছেঃ ${file.name}` 
        : `সফলভাবে ছবি আপলোড হয়েছেঃ ${file.name}`
      );
    }
  };

  // Trigger Preset Page select
  const handleSelectPresetPage = (preset: typeof PRESET_PAGES[0]) => {
    setImageBase64(preset.data);
    setImageMime(preset.mime);
    setImageFile(new File([], preset.title));
    setAiResponseStatus(`সিলেক্ট করা হয়েছেঃ ${preset.title}`);
  };

  // Call API to generate MCQs using Gemini
  const handleGenerateQuestions = async () => {
    if (!examChapter) {
      alert("অনুগ্রহ করে অধ্যায়ের নাম আগে লিখে দিন!");
      return;
    }

    setIsGenerating(true);
    setAiResponseStatus("এআই নোটের ছবি/PDF ও গাইড লাইন পড়তে শুরু করেছে...");
    setGeneratedQuestions([]);

    try {
      const response = await fetch('/api/gemini/generate-exam', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: imageBase64,
          mimeType: imageMime,
          chapterName: examChapter,
          subject: examSubject
        })
      });

      if (!response.ok) {
        throw new Error('Generating exam failed');
      }

      const data = await response.json();
      if (data && data.questions && Array.isArray(data.questions)) {
        setGeneratedQuestions(data.questions);
        setAiResponseStatus(data.isMock 
          ? "সাকসেস! (এআই ফলব্যাক ডেমো প্রশ্নপত্র জেনারেট সম্পন্ন)"
          : "অসাধারণ! Gemini AI সফলভাবে ফাইল/PDF থেকে ৩০টি এমসিকিউ প্রশ্ন বানিয়েছে।"
        );
      } else {
        throw new Error('Invalid quiz response formatting');
      }

    } catch (e) {
      console.error(e);
      setAiResponseStatus("প্রশ্ন তৈরির সময় ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsGenerating(false);
    }
  };

  // Publish exam to student
  const handlePublishExam = () => {
    if (generatedQuestions.length === 0) return;
    
    const newExam: Exam = {
      id: `exam-gen-${Date.now()}`,
      studentId: examStudentId,
      chapterName: examChapter,
      subject: examSubject,
      createdAt: new Date().toISOString(),
      questions: generatedQuestions,
      isCompleted: false,
      totalQuestions: generatedQuestions.length
    };

    onAddExam(newExam);
    setExamPublished(true);
    
    // Reset wizard
    setTimeout(() => {
      setExamPublished(false);
      setGeneratedQuestions([]);
      setImageFile(null);
      setImageBase64('');
      setExamChapter('');
    }, 4000);
  };

  const handleMaterialImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMatMime(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMatBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle || !matChapter || !matSubject || !matBase64) {
      alert("অনুগ্রহ করে বইয়ের পাতা বা স্ক্যান করা নোটের ছবিসহ সম্পূর্ণ তথ্য সিলেক্ট করুন!");
      return;
    }

    const newMaterial: StudyMaterial = {
      id: `mat-gen-${Date.now()}`,
      title: matTitle,
      subject: matSubject,
      chapter: matChapter,
      imageData: matBase64,
      mimeType: matMime || "image/png",
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    onAddStudyMaterial(newMaterial);
    setMatUploadSuccess(true);
    setMatTitle('');
    setMatChapter('');
    setMatBase64('');
    setMatMime('');
    if (matFileInputRef.current) matFileInputRef.current.value = '';
    setTimeout(() => setMatUploadSuccess(false), 3000);
  };

  return (
    <div id="teacher-dashboard" className="min-h-screen bg-slate-50 font-sans text-slate-800 shadow-xs">
      
      {/* Top sticky navbar */}
      <nav id="teacher-nav" className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-3">
              <span className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-lg select-none">
                S
              </span>
              <div>
                <span className="font-bold text-base block tracking-tight">শিক্ষক ড্যাশবোর্ড</span>
                <span className="text-[10px] text-indigo-600 font-semibold tracking-wider font-sans uppercase">TUITION CARE HUB</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">বর্তমান শিক্ষক</span>
                <span className="text-sm font-semibold text-slate-800">{teacher.name}</span>
              </div>
              <div className="w-9 h-9 bg-slate-200 rounded-full border-2 border-indigo-150"></div>
              <button
                id="teacher-logout"
                onClick={onLogout}
                className="inline-flex items-center space-x-1 text-xs text-red-650 hover:text-red-850 font-bold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>লগআউট</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main viewport Container */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Dashboard Left Navigation sidebar menu */}
          <div className="w-full md:w-64 shrink-0">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm sticky top-24 space-y-1">
              <div className="px-3 py-2 mb-2">
                <p className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-[2px]">
                  কুইক মেনু (Menus)
                </p>
              </div>
              
              <button
                id="menu-btn-students"
                onClick={() => {
                  setActiveTab('students');
                  setSelectedStudentForView(null);
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2.5 cursor-pointer ${
                  activeTab === 'students'
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>ছাত্র ও প্রোফাইল সমূহ</span>
              </button>

              <button
                id="menu-btn-tracker"
                onClick={() => setActiveTab('tracker')}
                className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2.5 cursor-pointer ${
                  activeTab === 'tracker'
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>ডে ট্র্যাকার যুক্ত করুন</span>
              </button>

              <button
                id="menu-btn-exam"
                onClick={() => {
                  setActiveTab('exam');
                  if (students.length > 0 && !examStudentId) {
                    setExamStudentId(students[0].studentId);
                  }
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2.5 cursor-pointer ${
                  activeTab === 'exam'
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>এআই পরীক্ষা জেনারেটর</span>
              </button>

              <button
                id="menu-btn-analytics"
                onClick={() => setActiveTab('analytics')}
                className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2.5 cursor-pointer ${
                  activeTab === 'analytics'
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>ফলাফল ও উপস্থিতি হিসেব</span>
              </button>

              <button
                id="menu-btn-materials"
                onClick={() => setActiveTab('materials')}
                className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2.5 cursor-pointer ${
                  activeTab === 'materials'
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                <span>স্টাডি ম্যাটেরিয়ালস CMS</span>
              </button>
            </div>
          </div>

          {/* Right Main viewport area */}
          <div className="flex-1">
            
            {/* View Tab 1: Students configuration and creation */}
            {activeTab === 'students' && (
              <div id="tab-content-students" className="space-y-6 animate-fade-in">
                
                {/* Back button of student dynamic profile review */}
                {selectedStudentForView ? (
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative animate-fade-in text-slate-800">
                    <button
                      id="back-list-btn"
                      onClick={() => setSelectedStudentForView(null)}
                      className="text-xs text-slate-500 hover:text-indigo-600 font-bold mb-4 inline-flex items-center space-x-1 cursor-pointer"
                    >
                      ← তালিকায় ফিরে যান
                    </button>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-5 mb-5 gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 bg-indigo-650 text-white rounded-xl flex items-center justify-center font-extrabold text-2xl uppercase shadow-sm">
                          {selectedStudentForView.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">{selectedStudentForView.name}</h3>
                          <p className="text-xs text-slate-500">{selectedStudentForView.class} • {selectedStudentForView.subject}</p>
                          <span className="text-[10px] tracking-wider font-mono font-bold bg-indigo-50 border border-indigo-150 text-indigo-750 rounded-md px-2 py-0.5 inline-block mt-1">
                            আইডিঃ {selectedStudentForView.studentId}
                          </span>
                        </div>
                      </div>

                      <button
                        id={`delete-student-${selectedStudentForView.id}`}
                        onClick={() => {
                          if (confirm(`আপনি কি নিশ্চিত যে ${selectedStudentForView.name} এর প্রোফাইল এবং সকল তথ্য মুছে দিতে চান?`)) {
                            onDeleteStudent(selectedStudentForView.studentId);
                            setSelectedStudentForView(null);
                          }
                        }}
                        className="bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 py-1.5 px-3 rounded-xl text-xs font-bold cursor-pointer transition-colors sm:self-center"
                      >
                        ছাত্র রিমুভ করুন
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      
                      {/* Attendance log inside specific student */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-extrabold text-xs uppercase tracking-[1.5px] text-slate-400">ব্যক্তিগত ডে ট্র্যাকার হিসেব</h4>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-mono font-semibold">মোটঃ {attendance.filter((a) => a.studentId === selectedStudentForView.studentId).length} দিন</span>
                        </div>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                          {attendance.filter((a) => a.studentId === selectedStudentForView.studentId).length === 0 ? (
                            <p className="text-slate-500 text-xs italic bg-slate-50 p-4 rounded-xl text-center border border-slate-100">এখনো কোনো দিনের উপস্থিতি যুক্ত করা হয়নি।</p>
                          ) : (
                            attendance
                              .filter((a) => a.studentId === selectedStudentForView.studentId)
                              .map((att) => (
                                <div key={att.id} className="bg-slate-50 rounded-xl p-3 border border-slate-150 flex items-start justify-between hover:bg-slate-100/50 transition-colors">
                                  <div>
                                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 rounded px-1.5 py-0.5 font-mono">{att.date}</span>
                                    <p className="text-xs font-bold text-slate-800 mt-1">{att.topic}</p>
                                    <span className="text-[10px] text-slate-500">{att.subject}</span>
                                  </div>
                                  <div className="shrink-0 flex items-center">
                                    <button
                                      id={`delete-att-${att.id}`}
                                      onClick={() => onDeleteAttendance(att.id)}
                                      className="text-slate-400 hover:text-red-600 text-xs font-bold px-1.5 py-1 cursor-pointer transition-colors hover:bg-red-50 rounded"
                                    >
                                      মুছুন
                                    </button>
                                  </div>
                                </div>
                              ))
                          )}
                        </div>
                      </div>

                      {/* Exams log inside specific student */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-extrabold text-xs uppercase tracking-[1.5px] text-slate-400">অধ্যায় ভিত্তিক কুইজসমূহ</h4>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-mono font-semibold">মোটঃ {exams.filter((e) => e.studentId === selectedStudentForView.studentId).length} টি</span>
                        </div>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                          {exams.filter((e) => e.studentId === selectedStudentForView.studentId).length === 0 ? (
                            <p className="text-slate-400 text-xs italic bg-slate-50 p-4 rounded-xl text-center border border-slate-100">কোনো কুইজ বা পরীক্ষা এখনও সেট করা হয়নি।</p>
                          ) : (
                            exams
                              .filter((e) => e.studentId === selectedStudentForView.studentId)
                              .map((ex) => (
                                <div key={ex.id} className="bg-slate-50 rounded-xl p-3 border border-slate-150 flex items-center justify-between hover:bg-slate-100/50 transition-colors">
                                  <div className="max-w-[65%]">
                                    <h5 className="text-xs font-bold text-slate-800 truncate">{ex.chapterName}</h5>
                                    <p className="text-[10px] text-slate-400">{ex.subject}</p>
                                    <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${
                                      ex.isCompleted ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                      {ex.isCompleted ? `সম্পূর্ণ (প্রাপ্তঃ ${ex.score}/${ex.totalQuestions})` : 'এখনো পরীক্ষা দেয়নি'}
                                    </span>
                                  </div>
                                  <div className="shrink-0 flex items-center space-x-1.5">
                                    {ex.isCompleted && (
                                      <button
                                        onClick={() => {
                                          setSelectedReviewExam(ex);
                                          setReviewingStudentName(selectedStudentForView.name);
                                        }}
                                        className="text-indigo-650 hover:text-indigo-850 bg-indigo-50 hover:bg-indigo-100 text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                                      >
                                        ভুল-ত্রুটি রিভিউ
                                      </button>
                                    )}
                                    <button
                                      id={`delete-exam-${ex.id}`}
                                      onClick={() => onDeleteExam(ex.id)}
                                      className="text-slate-400 hover:text-red-650 text-xs font-bold px-1.5 py-1 cursor-pointer transition-colors border border-transparent hover:border-slate-200 hover:bg-white rounded"
                                    >
                                      মুছুন
                                    </button>
                                  </div>
                                </div>
                              ))
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">ছাত্র ও প্রোফাইল সমূহ</h3>
                        <p className="text-xs text-slate-500">আপনার অধীনে অধ্যয়নরত সকল প্রাইভেট ছাত্রদের প্রোফাইল এখানে রয়েছে।</p>
                      </div>
                    </div>

                    {/* Standard Student profile cards list */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {students.map((stu) => {
                        const countDays = attendance.filter((a) => a.studentId === stu.studentId).length;
                        return (
                          <div
                            key={stu.id}
                            className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-sm transition-all flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-start justify-between">
                                <span className="text-[10px] font-bold font-mono text-indigo-700 bg-indigo-50 rounded px-2 py-0.5">
                                  {stu.studentId}
                                </span>
                                <span className="text-[11px] text-slate-500 font-semibold bg-slate-100 px-2 py-0.5 rounded-md">
                                  {stu.class}
                                </span>
                              </div>
                              <h4 className="text-base font-bold text-slate-900 mt-2">
                                {stu.name}
                              </h4>
                              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                                বিষয়ঃ {stu.subject}
                              </p>
                              <p className="text-xs text-slate-400 mt-0.5">
                                মোবাইলঃ {stu.phone}
                              </p>
                            </div>

                            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                              <span className="text-xs text-slate-600 font-medium">
                                পড়ানোর সেশনঃ <strong className="text-indigo-650">{countDays} দিন</strong>
                              </span>
                              
                              <button
                                id={`select-stu-${stu.studentId}`}
                                onClick={() => setSelectedStudentForView(stu)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-1.5 px-3.5 text-xs font-semibold shadow-xs hover:shadow-md transition-all inline-flex items-center space-x-1 cursor-pointer"
                              >
                                <span>প্রোফাইল খুলুন</span>
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Registration Card Form to add a student - satisfies Requirement 4 (login generation) */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mt-8">
                      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
                        <UserPlus className="w-5 h-5 text-indigo-600" />
                        <h4 className="font-extrabold text-sm text-slate-900">নতুন ছাত্র ভর্তি করান (Create student Profile)</h4>
                      </div>

                      <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleCreateStudent}>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">ছাত্রের নাম (বাংলা)</label>
                          <input
                            id="add-student-name"
                            type="text"
                            required
                            value={newStuName}
                            onChange={(e) => setNewStuName(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                            placeholder="যেমনঃ আব্দুর রহমান"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">কন্টাক্ট মোবাইল নম্বর</label>
                          <input
                            id="add-student-phone"
                            type="tel"
                            required
                            value={newStuPhone}
                            onChange={(e) => setNewStuPhone(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                            placeholder="যেমনঃ 017xxxxxxxx"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">শ্রেণী নির্বাচন</label>
                          <select
                            id="add-student-class"
                            value={newStuClass}
                            onChange={(e) => setNewStuClass(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="প্রথম শ্রেণী">প্রথম শ্রেণী</option>
                            <option value="দ্বিতীয় শ্রেণী">দ্বিতীয় শ্রেণী</option>
                            <option value="তৃতীয় শ্রেণী">তৃতীয় শ্রেণী</option>
                            <option value="চতুর্থ শ্রেণী">চতুর্থ শ্রেণী</option>
                            <option value="পঞ্চম শ্রেণী">পঞ্চম শ্রেণী</option>
                            <option value="ষষ্ঠ শ্রেণী">ষষ্ঠ শ্রেণী</option>
                            <option value="সপ্তম শ্রেণী">সপ্তম শ্রেণী</option>
                            <option value="অষ্টম শ্রেণী">অষ্টম শ্রেণী</option>
                            <option value="নবম শ্রেণী">নবম শ্রেণী</option>
                            <option value="দশম শ্রেণী">দশম শ্রেণী</option>
                            <option value="একাদশ শ্রেণী">একাদশ শ্রেণী</option>
                            <option value="দ্বাদশ শ্রেণী">দ্বাদশ শ্রেণী</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">পড়ানোর বিষয়সমূহ</label>
                          <input
                            id="add-student-subject"
                            type="text"
                            required
                            value={newStuSubject}
                            onChange={(e) => setNewStuSubject(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                            placeholder="যেমনঃ পদার্থবিজ্ঞান, রসায়ন, সাধারণ গণিত"
                          />
                        </div>

                        <div className="md:col-span-2 pt-2">
                          <button
                            id="add-student-submit"
                            type="submit"
                            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs hover:shadow-md"
                          >
                            ছাত্রের প্রোফাইল তৈরি করুন
                          </button>
                        </div>
                      </form>

                      {/* Display generated credentials for login information - Requirement 4 */}
                      {createdCredentials && (
                        <div id="credentials-popup" className="mt-5 bg-indigo-950 text-white p-5 rounded-2xl border border-indigo-800 shadow-lg animate-pulse">
                          <p className="text-xs font-bold text-indigo-200">🎉 ছাত্রের ড্যাশবোর্ড সফলভাবে তৈরি হয়েছে!</p>
                          <p className="text-xs text-slate-300 mt-1">নিম্নোক্ত আইডি ও পাসওয়ার্ড দিয়ে ছাত্র লগইন করতে পারবেঃ</p>
                          <div className="mt-3 bg-indigo-900/60 p-3 rounded-xl text-xs font-mono max-w-sm border border-indigo-800/40">
                            <p>🔑 <span className="text-indigo-300 font-semibold">স্টুডেন্ট আইডিঃ</span> <strong className="text-white bg-indigo-800 px-1.5 py-0.5 rounded ml-1 font-mono">{createdCredentials.id}</strong></p>
                            <p className="mt-2">🔒 <span className="text-indigo-300 font-semibold">লগইন পাসওয়ার্ডঃ</span> <strong className="text-white bg-indigo-800 px-1.5 py-0.5 rounded ml-1 font-mono">{createdCredentials.pass}</strong></p>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* View Tab 2: Day tracker form (Attendance registry) */}
            {activeTab === 'tracker' && (
              <div id="tab-content-tracker" className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-6">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 tracking-tight">ডে ট্র্যাকার যুক্ত করুন (Record Classroom Day)</h3>
                      <p className="text-[10px] text-slate-400">আজকে কতদিন পড়ালেম ও কোন বিষয় ক্লাস সম্পন্ন হলো তার স্পষ্ট এন্ট্রি দিন।</p>
                    </div>
                  </div>

                  {students.length === 0 ? (
                    <p className="text-slate-500 text-xs italic text-center py-4 border border-slate-100 bg-slate-50 rounded-xl">কোনো স্টুডেন্ট ডাটা নেই। দয়া করে আগে একজন স্টুডেন্ট তৈরি করুন।</p>
                  ) : (
                    <form className="space-y-4" onSubmit={handleCreateAttendance}>
                      
                      {showAttSuccess && (
                        <div id="att-success-alert" className="bg-green-50 text-green-700 border border-green-200 p-3 rounded-lg text-xs font-semibold text-center">
                          ✓ ডে ট্র্যাকারে ক্লাস আপডেট সফলভাবে সংরক্ষিত হয়েছে!
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">ছাত্র নির্বাচন করুন</label>
                          <select
                            id="att-student-select"
                            value={attStudentId}
                            onChange={(e) => setAttStudentId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {students.map((st) => (
                              <option key={st.id} value={st.studentId}>
                                {st.name} ({st.class})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">পড়ানোর তারিখ</label>
                          <input
                            id="att-date-input"
                            type="date"
                            required
                            value={attDate}
                            onChange={(e) => setAttDate(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">বিষয়</label>
                          <input
                            id="att-subject-input"
                            type="text"
                            required
                            value={attSubject}
                            onChange={(e) => setAttSubject(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="যেমনঃ পদার্থবিজ্ঞান ২য় পত্র, গণিত"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">পড়ানোর সময়কাল (মিনিটে)</label>
                          <select
                            id="att-duration-select"
                            value={attDuration}
                            onChange={(e) => setAttDuration(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="60">৬০ মিনিট (১ ঘন্টা)</option>
                            <option value="90">৯০ মিনিট (১.৫ ঘন্টা)</option>
                            <option value="120">১২০ মিনিট (২ ঘন্টা)</option>
                            <option value="150">১৫০ মিনিট (২.৫ ঘন্টা)</option>
                            <option value="180">১৮০ মিনিট (৩ ঘন্টা)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5 font-sans">পড়ানো অধ্যায় ও কার্যক্রমের বর্ণনা (Topic Description)</label>
                        <textarea
                          id="att-topic-input"
                          required
                          value={attTopic}
                          onChange={(e) => setAttTopic(e.target.value)}
                          rows={3}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                          placeholder="যেমনঃ অধ্যায় ৫ - তরল ও বায়বীয় পদার্থের চাপ, আর্কিমিডিসের সূত্রের গাণিতিক সমাধান..."
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          id="att-submit-btn"
                          type="submit"
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs hover:shadow-md"
                        >
                          ডে ট্র্যাকারে সেশন যোগ করুন
                        </button>
                      </div>

                    </form>
                  )}
                </div>
              </div>
            )}

            {/* View Tab 3: AI Chapter exam generator (Main Magic portal) */}
            {activeTab === 'exam' && (
              <div id="tab-content-exam" className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-6">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 tracking-tight">চ্যাপ্টার ওয়াইজ কুইজ জেনারেটর (Gemini AI Exam)</h3>
                      <p className="text-[10px] text-slate-400">গাইড বইয়ের স্ক্রিনশট বা ছবি আপলোড করুন, এআই নিজে নিজেই ডিজিটাল এমসিকিউ টেস্ট বানিয়ে দেবে।</p>
                    </div>
                  </div>

                  {students.length === 0 ? (
                    <p className="text-slate-500 text-xs italic text-center py-4 border border-slate-100 bg-slate-50 rounded-xl">কোনো স্টুডেন্ট ডাটা নেই। দয়া করে আগে একজন স্টুডেন্ট তৈরি করুন।</p>
                  ) : (
                    <div className="space-y-5">
                      
                      {examPublished && (
                        <div className="bg-green-150 text-green-800 p-3 rounded-xl text-xs text-center font-bold border border-green-200">
                          ✓ চমৎকার! কুইজটি সফলভাবে ছাত্রের পোর্টালে প্রকাশ করা হয়েছে।
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">ছাত্র নির্বাচন করুন</label>
                          <select
                            id="exam-student-select"
                            value={examStudentId}
                            onChange={(e) => setExamStudentId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {students.map((st) => (
                              <option key={st.id} value={st.studentId}>
                                {st.name} ({st.class})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">পরীক্ষার বিষয়</label>
                          <input
                            id="exam-subject-input"
                            type="text"
                            required
                            value={examSubject}
                            onChange={(e) => setExamSubject(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="যেমনঃ পদার্থবিজ্ঞান ১ম পত্র"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">অধ্যায়ের নাম (Chapter)</label>
                          <input
                            id="exam-chapter-input"
                            type="text"
                            required
                            value={examChapter}
                            onChange={(e) => setExamChapter(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="যেমনঃ কাজ, ক্ষমতা ও শক্তি"
                          />
                        </div>
                      </div>

                      {/* Photo/Textbook image/PDF uploading block */}
                      <div className="border border-dashed border-slate-300 rounded-2xl p-6 bg-slate-50 text-center relative hover:bg-slate-100/50 transition-colors">
                        {imageFile && imageMime === "application/pdf" ? (
                          <FileText className="w-10 h-10 text-rose-500 mx-auto mb-3" />
                        ) : (
                          <FileImage className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
                        )}
                        
                        {imageFile ? (
                          <p className="text-xs font-bold text-slate-850">
                            সিলেক্ট করা {imageMime === "application/pdf" ? "ডকুমেন্ট (PDF)" : "ইমেজ"}ঃ <span className="text-indigo-600 font-mono font-normal">{imageFile.name}</span>
                          </p>
                        ) : (
                          <>
                            <p className="text-xs font-bold text-slate-800">গাইড বই, নোটের ছবি অথবা PDF ডকুমেন্ট আপলোড করুন</p>
                            <p className="text-[10px] text-slate-400 mt-1">PNG, JPG, JPEG অথবা PDF ফাইল সমর্থিত</p>
                          </>
                        )}

                        <div className="mt-4">
                          <button
                            id="trigger-file-input"
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 py-1.5 px-4 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center space-x-1"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>কম্পিউটার/মোবাইল থেকে আপলোড</span>
                          </button>
                        </div>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </div>

                      {/* Multi-preset templates for quick assessment testing (Required for excellent UX) */}
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">বাস্তব পরীক্ষার জন্য ডেমো স্যাম্পল (Fast Run Templates)</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {PRESET_PAGES.map((pr, idx) => (
                            <button
                              id={`load-preset-${idx}`}
                              key={idx}
                              type="button"
                              onClick={() => handleSelectPresetPage(pr)}
                              className="text-left p-3.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-500 hover:shadow-xs transition-all flex items-center justify-between cursor-pointer"
                            >
                              <div>
                                <h5 className="text-xs font-bold text-slate-800">{pr.title}</h5>
                                <p className="text-[10px] text-slate-400">{pr.desc}</p>
                              </div>
                              <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md px-2 py-1">লোড করুন</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Display Action builder */}
                      {aiResponseStatus && (
                        <p className="text-xs text-indigo-700 bg-indigo-50 p-2.5 rounded-xl border border-indigo-100/50 font-medium">
                          🔔 {aiResponseStatus}
                        </p>
                      )}

                      <div className="pt-2">
                        <button
                          id="generate-exam-btn"
                          disabled={isGenerating}
                          type="button"
                          onClick={handleGenerateQuestions}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-350 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 text-white" />
                          <span>{isGenerating ? 'এআই গাইড পৃষ্ঠা স্ক্যান করে এমসিকিউ কুইজ বানাচ্ছে...' : 'এআই কুইজ জেনারেট করুন'}</span>
                        </button>
                      </div>

                      {/* Generated questions reviews list */}
                      {generatedQuestions.length > 0 && (
                        <div id="draft-exam-card" className="bg-slate-900 text-slate-100 rounded-2xl p-6 border border-slate-800 mt-6 shadow-xl">
                          <h4 className="font-extrabold text-base text-slate-105 flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
                            <Check className="w-5 h-5 text-emerald-400" />
                            <span>এআই জেনারেটেড কোশ্চেন শিট রিভিউ (Preview Test Key)</span>
                          </h4>

                          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                            {generatedQuestions.map((q, idx) => (
                              <div key={idx} className="bg-slate-850 p-4 rounded-xl border border-slate-800 text-xs">
                                <p className="font-bold text-slate-100 mb-2">প্রশ্ন {idx + 1}: {q.question}</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-300">
                                  {q.options.map((opt, oIdx) => (
                                    <div
                                      key={oIdx}
                                      className={`p-2 rounded-lg border ${
                                        oIdx === q.correctAnswerIndex
                                          ? 'border-emerald-600 bg-emerald-950/40 text-emerald-300 font-semibold'
                                          : 'border-slate-800 bg-slate-900/40 text-slate-300'
                                      }`}
                                    >
                                      {oIdx === q.correctAnswerIndex ? '✓ ' : '• '}{opt}
                                    </div>
                                  ))}
                                </div>
                                {q.explanation && (
                                  <p className="text-[10px] text-slate-400 mt-2 italic border-t border-slate-800/40 pt-1.5">
                                    💡 ব্যাখ্যাঃ {q.explanation}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
                            <button
                              id="publish-exam-btn"
                              type="button"
                              onClick={handlePublishExam}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-6 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1"
                            >
                              <span>এই ছাত্রের অ্যাকাউন্টে পরীক্ষাটি পাঠিয়ে দিন</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                </div>
              </div>
            )}

            {/* View Tab 4: Student performance analytics */}
            {activeTab === 'analytics' && (
              <div id="tab-content-analytics" className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-6">
                    <Award className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 tracking-tight">ছাত্রের পারফরম্যান্স ও রেজাল্ট বিশ্লেষণ</h3>
                      <p className="text-[10px] text-slate-400 font-sans">কার কী অগ্রগতি এবং কতটি ক্লাস হলো তার সামগ্রিক প্রতিবেদন।</p>
                    </div>
                  </div>

                  {students.length === 0 ? (
                    <p className="text-slate-500 text-xs italic text-center py-4 border border-slate-100 bg-slate-50 rounded-xl">কোনো স্টুডেন্ট ডাটা নেই।</p>
                  ) : (
                    <div className="space-y-6">
                      
                      {students.map((st) => {
                        const studentExams = exams.filter((e) => e.studentId === st.studentId);
                        const completedExams = studentExams.filter((e) => e.isCompleted);
                        const stuAttendance = attendance.filter((a) => a.studentId === st.studentId);
                        
                        // Calculated total taught minutes
                        const mins = stuAttendance.reduce((acc, curr) => acc + curr.duration, 0);

                        return (
                          <div key={st.id} className="border border-slate-200 rounded-xl p-5 hover:border-indigo-300 transition-all bg-slate-50/40">
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-4">
                              <div>
                                <h4 className="text-sm font-bold text-slate-900">{st.name} ({st.class})</h4>
                                <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">আইডিঃ {st.studentId} • {st.subject}</span>
                              </div>
                              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100/80 rounded-lg px-2.5 py-1">
                                পড়ানো হয়েছেঃ {stuAttendance.length} দিন ({(mins / 60).toFixed(1)} ঘন্টা)
                              </span>
                            </div>

                            {/* Completed Exams performance */}
                            <div className="space-y-2.5">
                              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">গত পরীক্ষার নম্বরপত্রঃ</h5>
                              
                              {completedExams.length === 0 ? (
                                <p className="text-[11px] text-slate-400 italic">এখনো কোনো পরীক্ষা সম্পন্ন করেননি।</p>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {completedExams.map((ex) => {
                                    const scorePct = ex.score && ex.totalQuestions ? (ex.score / ex.totalQuestions) * 100 : 0;
                                    let rateColor = "text-emerald-700 bg-emerald-50 border-emerald-250";
                                    if (scorePct < 50) {
                                      rateColor = "text-red-700 bg-red-50 border-red-250";
                                    } else if (scorePct < 80) {
                                      rateColor = "text-amber-700 bg-amber-50 border-amber-250";
                                    }

                                    return (
                                      <div key={ex.id} className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-2.5 shadow-2xs hover:shadow-xs transition-all">
                                        <div>
                                          <div className="flex items-center gap-1">
                                            <p className="text-xs font-bold text-slate-900">{ex.chapterName}</p>
                                            <span className="text-[8px] font-bold text-slate-450">({ex.questions.length}টি প্রশ্ন)</span>
                                          </div>
                                          <span className="text-[9px] text-slate-500">{ex.subject}</span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 md:mt-0">
                                          <div className={`text-[11px] font-mono font-bold tracking-tight border px-2 py-1 rounded-lg ${rateColor}`}>
                                            {ex.score} / {ex.totalQuestions} ({scorePct.toFixed(0)}%)
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => setSelectedReviewExam(ex)}
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-2 py-1.5 rounded-lg border border-indigo-200 cursor-pointer flex items-center gap-1 transition-all"
                                          >
                                            <Eye className="w-3.5 h-3.5" />
                                            <span>ভুলসমূহ দেখুন</span>
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                          </div>
                        );
                      })}

                    </div>
                  )}

                </div>
              </div>
            )}

            {/* View Tab 5: Study Materials CMS (Upload textbook pages and notes) */}
            {activeTab === 'materials' && (
              <div id="tab-content-materials" className="space-y-6 animate-fade-in text-slate-800">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-6">
                    <FolderOpen className="w-5 h-5 text-indigo-600 font-bold" />
                    <div>
                      <h3 className="font-extrabold text-base text-slate-800 tracking-tight">স্টাডি ম্যাটেরিয়ালস কনটেন্ট ম্যানেজমেন্ট (CMS)</h3>
                      <p className="text-[10px] text-slate-450 font-sans">বইয়ের পাতা বা স্ক্যান করা হ্যান্ডনোট আপলোড করে ক্যাটাগরি ও বিষয় অনুযায়ী চিরতরে সংরক্ষণ করুন।</p>
                    </div>
                  </div>

                  {/* Upload Material form */}
                  <form onSubmit={handleUploadMaterial} className="bg-slate-50/50 border border-slate-200 rounded-xl p-5 mb-8">
                    <h4 className="text-xs font-bold text-slate-900 mb-4 flex items-center gap-1.5">
                      <Upload className="w-4 h-4 text-indigo-600" />
                      নতুন বইয়ের পাতা বা স্ক্যানড নোটের ছবি যোগ করুন
                    </h4>

                    {matUploadSuccess && (
                      <div className="mb-4 bg-emerald-50 text-emerald-800 border border-emerald-250 rounded-xl p-3 text-xs font-semibold animate-pulse">
                        ✓ স্টাডি ম্যাটেরিয়ালটি সফলভাবে ক্যাটাগরি অনুযায়ী ডাটাবেজে সংরক্ষিত হয়েছে!
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">ম্যাটেরিয়ালের শিরোনাম</label>
                        <input
                          type="text"
                          value={matTitle}
                          onChange={(e) => setMatTitle(e.target.value)}
                          placeholder="যেমনঃ কাজ, শক্তি ও ক্ষমতা - পৃষ্ঠা ১২৩"
                          className="w-full bg-white border border-slate-250 p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-indigo-600 outline-hidden"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">শ্রেণী ও বিষয়</label>
                        <select
                          value={matSubject}
                          onChange={(e) => setMatSubject(e.target.value)}
                          className="w-full bg-white border border-slate-250 p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-indigo-600 outline-hidden"
                        >
                          <option value="পদার্থবিজ্ঞান">পদার্থবিজ্ঞান</option>
                          <option value="রসায়ন">রসায়ন</option>
                          <option value="গণিত">গণিত</option>
                          <option value="উচ্চতর গণিত">উচ্চতর গণিত</option>
                          <option value="ইংরেজি">ইংরেজি</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">অধ্যায়/চ্যাপ্টারের নাম</label>
                        <input
                          type="text"
                          value={matChapter}
                          onChange={(e) => setMatChapter(e.target.value)}
                          placeholder="যেমনঃ কাজ, ক্ষমতা ও শক্তি"
                          className="w-full bg-white border border-slate-250 p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-indigo-600 outline-hidden"
                          required
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">বইয়ের পাতা স্ক্যান কপি বা ছবি (JPG, PNG)</label>
                      <input
                        type="file"
                        ref={matFileInputRef}
                        onChange={handleMaterialImageChange}
                        accept="image/*"
                        className="hidden"
                      />
                      
                      {matBase64 ? (
                        <div className="border border-indigo-200 rounded-xl p-3 bg-indigo-50/20 flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <img src={matBase64} alt="Preview" className="w-10 h-10 object-cover rounded-md border border-slate-200" referrerPolicy="no-referrer" />
                            <div>
                              <p className="text-xs font-semibold text-slate-800">ছবি সিলেক্ট করা হয়েছে</p>
                              <p className="text-[10px] text-slate-500 font-mono">টাইপঃ {matMime}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setMatBase64('');
                              setMatMime('');
                              if (matFileInputRef.current) matFileInputRef.current.value = '';
                            }}
                            className="bg-rose-50 border border-rose-250 hover:bg-rose-100 text-rose-650 font-bold px-3 py-1 rounded-lg text-[10px] cursor-pointer"
                          >
                            মুছে দিন
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => matFileInputRef.current?.click()}
                          className="w-full border-2 border-dashed border-slate-250 hover:border-indigo-450 rounded-xl p-5 text-center bg-white cursor-pointer transition-colors"
                        >
                          <FileImage className="w-8 h-8 text-slate-400 mx-auto mb-1.5" />
                          <p className="text-xs font-semibold text-slate-705">ছবি সিলেক্ট করতে এখানে ক্লিক করুন</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">JPG / PNG সমর্থিত</p>
                        </button>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        স্টাডি ম্যাটেরিয়াল লাইব্রেরিতে যুক্ত করুন
                      </button>
                    </div>
                  </form>

                  {/* Stored Materials List */}
                  <div className="border border-slate-200 rounded-xl p-5">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-indigo-50 pb-4 mb-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">সংরক্ষণশালা লাইব্রেরি (Study Repository)</h4>
                        <p className="text-[10px] text-slate-550">মোট সংরক্ষিত অধ্যায়/আইটেম সংখ্যাঃ {studyMaterials.length} টি</p>
                      </div>

                      {/* Searches / Filters */}
                      <div className="flex items-center space-x-2 w-full md:w-auto">
                        <div className="relative flex-1 md:w-56">
                          <Search className="w-3.5 h-3.5 absolute top-3 left-3 text-slate-400" />
                          <input
                            type="text"
                            value={matSearchQuery}
                            onChange={(e) => setMatSearchQuery(e.target.value)}
                            placeholder="শিরোনাম বা অধ্যায়ের নাম চ্যাট সার্চ করুন..."
                            className="w-full bg-white border border-slate-250 pl-8 pr-3 py-2 rounded-lg text-xs outline-hidden focus:ring-1 focus:ring-indigo-600"
                          />
                        </div>
                      </div>
                    </div>

                    {studyMaterials.length === 0 ? (
                      <div className="text-center py-12 text-slate-500">
                        <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3 animate-pulse" />
                        <p className="text-xs font-bold">কোনো আপডেটেড স্টাডি ম্যাটেরিয়াল আপলোড করা নেই।</p>
                        <p className="text-[10px] text-slate-400 mt-1">উপরের ফর্ম ব্যবহার করে প্রথম হ্যান্ডনোট বা বইয়ের পাতার ছবি আপলোড করুন।</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {studyMaterials
                          .filter((m) => {
                            const query = matSearchQuery.toLowerCase();
                            return m.title.toLowerCase().includes(query) || m.chapter.toLowerCase().includes(query) || m.subject.toLowerCase().includes(query);
                          })
                          .map((material) => (
                            <div key={material.id} className="bg-white border border-slate-200 hover:border-indigo-350 transition-all rounded-xl p-4 flex gap-4">
                              <img src={material.imageData} alt="Material page" className="w-16 h-20 object-cover rounded-md border border-slate-200 shrink-0 select-none bg-slate-100" referrerPolicy="no-referrer" />
                              <div className="flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[9px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-150 px-1.5 py-0.5 rounded">
                                      {material.subject}
                                    </span>
                                    <span className="text-[9px] font-medium text-slate-450 font-mono">{material.uploadedAt}</span>
                                  </div>
                                  <h5 className="text-xs font-bold text-slate-900 mt-2 line-clamp-1">{material.title}</h5>
                                  <p className="text-[10px] text-slate-500 hover:text-slate-700 font-medium">অধ্যায়ঃ {material.chapter}</p>
                                </div>

                                <div className="flex items-center space-x-2 mt-3 pt-2.5 border-t border-slate-100">
                                  <button
                                    onClick={() => setSelectedPreviewMaterial(material)}
                                    className="bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>ছবি দেখুন</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      // Pre-fill quiz settings form
                                      setExamSubject(material.subject);
                                      setExamChapter(material.chapter);
                                      setImageBase64(material.imageData);
                                      setImageMime(material.mimeType);
                                      setImageFile(new File([], material.title));
                                      setGeneratedQuestions([]);
                                      // Switch Tab
                                      setActiveTab('exam');
                                    }}
                                    className="bg-indigo-600 border border-indigo-200 hover:bg-indigo-700 text-white px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>কুইজ বানান</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`আপনি কি নিশ্চিত যে এই ম্যাটেরিয়াল "${material.title}" মুছে ফেলবেন?`)) {
                                        onDeleteStudyMaterial(material.id);
                                      }
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded ml-auto cursor-pointer"
                                    title="মুছে দিন"
                                  >
                                    <Trash className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Preview Material fullscreen modal */}
            {selectedPreviewMaterial && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-xl w-full p-6 border border-slate-200 shadow-2xl relative text-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div>
                      <h4 className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded-md inline-block">
                        {selectedPreviewMaterial.subject} • {selectedPreviewMaterial.chapter}
                      </h4>
                      <h3 className="text-sm font-bold text-slate-900 mt-2">{selectedPreviewMaterial.title}</h3>
                    </div>
                    <button
                      onClick={() => setSelectedPreviewMaterial(null)}
                      className="text-slate-405 hover:text-slate-805 text-sm font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="max-h-[55vh] overflow-y-auto rounded-xl border border-slate-150 p-2 bg-slate-50 flex justify-center">
                    <img src={selectedPreviewMaterial.imageData} alt="Material book preview" className="max-w-full rounded-lg" referrerPolicy="no-referrer" />
                  </div>
                  <div className="mt-4 pt-3 flex justify-end">
                    <button
                      onClick={() => setSelectedPreviewMaterial(null)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      বন্ধ করুন
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Exam review full modal for teacher to inspect student's mistakes */}
            {selectedReviewExam && (
              <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-slate-200 shadow-2xl relative text-slate-800 flex flex-col max-h-[90vh]">
                  
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 shrink-0">
                    <div>
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-150 px-2.5 py-1 rounded-md uppercase tracking-wider">
                        ভুল ও সঠিক উত্তর বিশ্লেষণ পোর্টাল (Mistakes Review)
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 mt-2">
                        {selectedReviewExam.chapterName} ({selectedReviewExam.subject})
                      </h3>
                      <p className="text-[10px] text-slate-450 mt-1 font-mono">
                        মোট কুইজ প্রশ্নঃ {selectedReviewExam.totalQuestions} টি | প্রাপ্ত নম্বরঃ {selectedReviewExam.score} / {selectedReviewExam.totalQuestions}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedReviewExam(null)}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-705 border border-slate-200 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm cursor-pointer transition-colors"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
                    {selectedReviewExam.questions.map((q, qIdx) => {
                      const studentAnsIdx = selectedReviewExam.studentAnswers ? selectedReviewExam.studentAnswers[qIdx] : undefined;
                      const hasAnswered = studentAnsIdx !== undefined && studentAnsIdx !== null && studentAnsIdx !== -1;
                      const isCorrect = hasAnswered && studentAnsIdx === q.correctAnswerIndex;

                      return (
                        <div key={qIdx} className={`p-4 rounded-xl border ${isCorrect ? 'bg-emerald-50/20 border-emerald-150' : 'bg-rose-50/20 border-rose-150'} text-xs space-y-2.5`}>
                          <div className="flex items-start justify-between gap-3">
                            <h5 className="font-bold text-slate-900 flex-1">
                              प्रश्न {qIdx + 1}: {q.question}
                            </h5>
                            <div>
                              {isCorrect ? (
                                <span className="bg-emerald-100 text-emerald-800 border border-emerald-250 px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap">
                                  ✓ সঠিক উত্তর
                                </span>
                              ) : (
                                <span className="bg-rose-100 text-rose-800 border border-rose-250 px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap">
                                  ✗ ভুল উত্তর
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                            {q.options.map((opt, oIdx) => {
                              const isCorrectOption = oIdx === q.correctAnswerIndex;
                              const isStudentSelected = oIdx === studentAnsIdx;

                              let borderClass = 'border-slate-205 bg-white text-slate-705';
                              if (isCorrectOption) {
                                borderClass = 'border-emerald-500 bg-emerald-50/80 text-emerald-800 font-semibold';
                              } else if (isStudentSelected && !isCorrect) {
                                borderClass = 'border-rose-400 bg-rose-50/80 text-rose-805 font-medium';
                              }

                              return (
                                <div key={oIdx} className={`p-2.5 rounded-lg border text-[11px] flex items-center justify-between ${borderClass}`}>
                                  <span>
                                    {oIdx + 1}. {opt}
                                  </span>
                                  {isCorrectOption && (
                                    <span className="text-emerald-600 font-bold text-xs">✓</span>
                                  )}
                                  {isStudentSelected && !isCorrectOption && (
                                    <span className="text-rose-600 font-bold text-xs">✗</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex flex-col gap-1 text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-150 mt-1">
                            <div>
                              <span className="font-bold text-slate-700">ছাত্রের উত্তরঃ</span>{' '}
                              {hasAnswered ? (
                                <span className={isCorrect ? 'text-emerald-700 font-semibold' : 'text-rose-750 font-semibold'}>
                                  বিকল্প {studentAnsIdx! + 1} ({q.options[studentAnsIdx!]})
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">উত্তর দেওয়া হয়নি (Skipped)</span>
                              )}
                            </div>
                            {q.explanation && (
                              <p className="border-t border-slate-150 mt-1 pt-1 italic text-indigo-700">
                                💡 ব্যাখ্যাঃ {q.explanation}
                              </p>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex justify-end shrink-0">
                    <button
                      onClick={() => setSelectedReviewExam(null)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-755 border border-slate-200 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      রিভিউ বন্ধ করুন
                    </button>
                  </div>

                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
