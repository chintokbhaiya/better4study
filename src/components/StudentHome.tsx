import React, { useState } from 'react';
import { StudentProfile, AttendanceRecord, Exam, MCQQuestion, StudyMaterial } from '../types';
import { Calendar, BookOpen, Clock, Award, CheckCircle, AlertTriangle, ChevronRight, LogOut, Check, X, FileText, RefreshCw, Lightbulb, Image, Eye, Download } from 'lucide-react';

interface StudentHomeProps {
  student: StudentProfile;
  attendance: AttendanceRecord[];
  exams: Exam[];
  studyMaterials: StudyMaterial[];
  onLogout: () => void;
  onSubmitExam: (examId: string, score: number, studentAnswers: number[], improvementTips: string) => void;
}

export default function StudentHome({ student, attendance, exams, studyMaterials = [], onLogout, onSubmitExam }: StudentHomeProps) {
  const [activeTab, setActiveTab] = useState<'attendance' | 'exams' | 'materials' | 'performance'>('attendance');
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showResultForExam, setShowResultForExam] = useState<Exam | null>(null);
  const [lightboxMaterial, setLightboxMaterial] = useState<StudyMaterial | null>(null);

  // Filter attendance for this student
  const studentAttendance = attendance
    .filter((a) => a.studentId === student.studentId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Filter exams for this student
  const studentExams = exams.filter((e) => e.studentId === student.studentId);

  // Total duration taught
  const totalMinutes = studentAttendance.reduce((acc, curr) => acc + curr.duration, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const startExam = (exam: Exam) => {
    setActiveExam(exam);
    setSelectedAnswers(new Array(exam.questions.length).fill(-1));
  };

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    setSelectedAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  };

  const submitExamAnswers = async () => {
    if (!activeExam) return;

    // Check if all answered
    if (selectedAnswers.includes(-1)) {
      alert("অনুগ্রহ করে সকল প্রশ্নের উত্তর দিন!");
      return;
    }

    setSubmitting(true);
    let correctCount = 0;
    activeExam.questions.forEach((q, idx) => {
      if (q.correctAnswerIndex === selectedAnswers[idx]) {
        correctCount++;
      }
    });

    try {
      // Call Gemini for custom improvement recommendation
      const response = await fetch('/api/gemini/evaluate-improvement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          examDetails: {
            subject: activeExam.subject,
            chapterName: activeExam.chapterName,
            questions: activeExam.questions,
            score: correctCount,
            totalQuestions: activeExam.questions.length
          },
          studentAnswers: selectedAnswers
        })
      });

      const data = await response.json();
      const tips = data.tips || `আপনার স্কোরঃ ${correctCount} / ${activeExam.questions.length}। আরও অনুশীলনের মাধ্যমে সাফল্য আসবে।`;
      
      onSubmitExam(activeExam.id, correctCount, selectedAnswers, tips);

      // Create updated representation to show in result screen immediately
      setShowResultForExam({
        ...activeExam,
        isCompleted: true,
        score: correctCount,
        studentAnswers: selectedAnswers,
        improvementTips: tips
      });

      setActiveExam(null);
    } catch (error) {
      console.error(error);
      onSubmitExam(activeExam.id, correctCount, selectedAnswers, "ভালো চেষ্টা করেছ! নিয়মিত অনুশীলনীগুলো রিভিশন করো এবং যেসব জায়গায় ভুল হয়েছে সেগুলো পাঠ্যবই থেকে আরেকবার ভালো করে দেখে নাও।");
      
      setShowResultForExam({
        ...activeExam,
        isCompleted: true,
        score: correctCount,
        studentAnswers: selectedAnswers,
        improvementTips: "ভালো চেষ্টা করেছ! নিয়মিত অনুশীলনীগুলো রিভিশন করো এবং যেসব জায়গায় ভুল হয়েছে সেগুলো পাঠ্যবই থেকে আরেকবার ভালো করে দেখে নাও।"
      });
      setActiveExam(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="student-dashboard" className="min-h-screen bg-slate-50 font-sans text-slate-800 shadow-xs pb-12">
      {/* Header Container */}
      <nav id="student-nav" className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-2.5">
              <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                S
              </span>
              <div>
                <span className="font-bold text-sm block text-slate-900">Tuition Care</span>
                <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">ছাত্র প্যানেল</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 border border-indigo-150 text-indigo-700 rounded-lg">
                আইডিঃ {student.studentId}
              </span>
              <button
                id="student-logout"
                onClick={onLogout}
                className="inline-flex items-center space-x-1.5 text-xs text-red-600 hover:text-red-800 font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>লগআউট</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Layout Area */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Profile overview card (Student info) */}
        <div id="student-profile-header" className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-2xl font-black shadow-xs">
              {student.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">{student.name}</h2>
              <p className="text-xs text-slate-500 mt-1 font-semibold bg-slate-100 px-2 py-0.5 rounded-md inline-block">
                {student.class} • {student.subject}
              </p>
              <p className="text-[11px] text-slate-400 mt-2">
                যোগদানের তারিখঃ {student.joinedDate}
              </p>
            </div>
          </div>

          {/* Quick Counter (Day Tracker info) */}
          <div className="flex gap-4">
            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 flex-1 md:flex-none text-center md:min-w-[125px]">
              <span className="block text-2xl font-black text-indigo-600">{studentAttendance.length}</span>
              <span className="text-[10px] text-slate-500 font-semibold">মোট পড়াশোনার দিন</span>
            </div>
            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 flex-1 md:flex-none text-center md:min-w-[125px]">
              <span className="block text-2xl font-black text-indigo-600">{totalHours}</span>
              <span className="text-[10px] text-slate-500 font-semibold">মোট ঘন্টা (Hours)</span>
            </div>
          </div>
        </div>

        {/* Dynamic Exam Modal/Window Cover */}
        {activeExam && (
          <div id="active-exam-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div id="active-exam-modal" className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 border border-slate-200 shadow-2xl">
              <div className="border-b border-slate-100 pb-4 mb-6">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded-md">
                  চলতি কুইজ পরীক্ষা
                </span>
                <h3 className="text-lg md:text-xl font-bold text-slate-900 mt-3">
                  অধ্যায়ঃ {activeExam.chapterName} ({activeExam.subject})
                </h3>
                <p className="text-xs text-slate-550 mt-1">
                  মোট প্রশ্নঃ {activeExam.questions.length} টি। প্রতিটি প্রশ্নের উত্তর দেওয়া বাধ্যতামূলক।
                </p>
              </div>

              {/* Questions Stream */}
              <div className="space-y-6">
                {activeExam.questions.map((q, qIdx) => (
                  <div key={qIdx} className="bg-slate-55/60 rounded-xl p-4 md:p-5 border border-slate-150">
                    <h4 className="text-sm font-bold text-slate-900 flex items-start">
                      <span className="bg-indigo-650 text-white w-5 h-5 rounded-md flex items-center justify-center text-[10px] mt-0.5 mr-2 shrink-0">
                        {qIdx + 1}
                      </span>
                      <span>{q.question}</span>
                    </h4>
                    
                    <div className="mt-4 grid grid-cols-1 gap-2.5">
                      {q.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleAnswerSelect(qIdx, oIdx)}
                          className={`w-full text-left px-4 py-3 rounded-xl text-xs border transition-all flex items-center justify-between cursor-pointer ${
                            selectedAnswers[qIdx] === oIdx
                              ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-sm'
                              : 'bg-white text-slate-805 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt}</span>
                          {selectedAnswers[qIdx] === oIdx && (
                            <Check className="w-4 h-4 text-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit panel */}
              <div className="mt-8 border-t border-slate-100 pt-6 flex justify-end space-x-3">
                <button
                  id="cancel-exam-btn"
                  onClick={() => {
                    if (confirm("আপনি কি নিশ্চিত যে পরীক্ষা বাতিল করবেন?")) {
                      setActiveExam(null);
                    }
                  }}
                  className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  বাতিল করুন
                </button>
                <button
                  id="submit-exam-btn"
                  disabled={submitting}
                  onClick={submitExamAnswers}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs hover:shadow-md"
                >
                  {submitting ? 'এআই টিউটর মূল্যায়ন করছে...' : 'উত্তরপত্র জমা দিন'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Results Overlay (If student wants details about their submission) */}
        {showResultForExam && (
          <div id="result-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div id="result-modal" className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 border border-slate-200 shadow-2xl">
              <div className="border-b border-slate-100 pb-4 mb-6 text-center">
                <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-md border border-emerald-150 inline-block font-mono">
                  সর্বশেষ পরীক্ষার ফলাফল
                </span>
                <h3 className="text-xl font-bold text-slate-905 mt-3">
                  অধ্যায়ঃ {showResultForExam.chapterName} ({showResultForExam.subject})
                </h3>
                <div className="flex items-center justify-center space-x-2.5 mt-4">
                  <div className="bg-slate-50 border border-slate-150 rounded-xl px-5 py-2">
                    <span className="text-[10px] text-slate-500 block font-semibold">মোট পেয়েছেন</span>
                    <span className="text-2xl font-black text-indigo-600">
                      {showResultForExam.score} / {showResultForExam.totalQuestions}
                    </span>
                  </div>
                  <div className="bg-slate-50 border border-slate-150 rounded-xl px-5 py-2">
                    <span className="text-[10px] text-slate-500 block font-semibold">সঠিক অনুপাত</span>
                    <span className="text-md font-bold text-slate-700 inline-block mt-1">
                      {showResultForExam.score && showResultForExam.totalQuestions 
                        ? `${((showResultForExam.score / showResultForExam.totalQuestions) * 100).toFixed(0)}%` 
                        : '০%'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tips for Student Improvement Section - Requirement 2b */}
              <div className="bg-indigo-950 text-slate-100 rounded-xl p-5 mb-6 border border-indigo-900 shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  <span>ইমপ্রুভমেন্ট গাইড ও এআই ফিডব্যাক</span>
                </h4>
                <div className="mt-3 text-xs leading-relaxed space-y-1.5 font-sans whitespace-pre-line text-slate-200">
                  {showResultForExam.improvementTips}
                </div>
              </div>

              {/* Reviewed questions feedback of student responses */}
              <h4 className="text-xs font-bold uppercase tracking-[1px] text-slate-400 mb-3">উত্তরপত্র পর্যালোচনা (Review Answer Key)</h4>
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
                {showResultForExam.questions.map((q, qIdx) => {
                  const selectedIdx = showResultForExam.studentAnswers?.[qIdx] ?? -1;
                  const isCorrect = selectedIdx === q.correctAnswerIndex;
                  return (
                    <div key={qIdx} className={`rounded-xl p-4 border text-xs ${
                      isCorrect ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100'
                    }`}>
                      <p className="font-bold text-slate-900 flex">
                        <span className="mr-1">{qIdx + 1}.</span> {q.question}
                      </p>
                      
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-700">
                        {q.options.map((opt, oIdx) => {
                          const isOptCorrect = oIdx === q.correctAnswerIndex;
                          const isOptSelected = oIdx === selectedIdx;

                          let btnClass = "bg-white border-slate-200 font-medium text-slate-705 p-2 rounded-lg border";
                          if (isOptCorrect) {
                            btnClass = "bg-emerald-100 border-emerald-250 font-semibold text-emerald-950 p-2 rounded-lg border flex items-center justify-between";
                          } else if (isOptSelected && !isCorrect) {
                            btnClass = "bg-rose-100 border-rose-250 font-semibold text-rose-955 p-2 rounded-lg border flex items-center justify-between";
                          }

                          return (
                            <div key={oIdx} className={btnClass}>
                              <span>{opt}</span>
                              {isOptCorrect && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                              {isOptSelected && !isCorrect && <X className="w-3.5 h-3.5 text-rose-700" />}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/50 text-[11px] text-slate-500 italic">
                          💡 ব্যাখ্যাঃ {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Closed Result modal */}
              <div className="mt-6 text-center">
                <button
                  id="close-result-modal"
                  onClick={() => setShowResultForExam(null)}
                  className="bg-indigo-600 text-white rounded-xl py-2 px-6 text-xs font-semibold hover:bg-indigo-700 transition-all cursor-pointer shadow-xs"
                >
                  ফলাফল পৃষ্ঠা বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Option Tabs for Student Dashboard */}
        <div className="flex border-b border-slate-200 mb-6 font-sans flex-wrap gap-y-1">
          <button
            id="tab-student-attendance"
            onClick={() => setActiveTab('attendance')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'attendance'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>ডে ট্র্যাকার</span>
          </button>

          <button
            id="tab-student-exams"
            onClick={() => setActiveTab('exams')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'exams'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>ডিজিটাল কুইজ ও পরীক্ষা ({studentExams.filter(e => !e.isCompleted).length})</span>
          </button>

          <button
            id="tab-student-materials"
            onClick={() => setActiveTab('materials')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'materials'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            <span>লেকচার ও শিট ({studyMaterials?.length || 0})</span>
          </button>

          <button
            id="tab-student-performance"
            onClick={() => setActiveTab('performance')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'performance'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>পারফরম্যান্স ট্র্যাকার ও এআই ফিডব্যাক</span>
          </button>
        </div>

        {/* Main Tabs view */}
        {activeTab === 'attendance' && (
          <div id="student-attendance-view" className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-extrabold text-base text-slate-900 tracking-tight">পড়ার দিনলিপি (Day Records)</h3>
              <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2.5 py-1 rounded">মোট সেশনঃ {studentAttendance.length} টি</span>
            </div>

            {studentAttendance.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500 shadow-xs">
                <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-semibold">এখনো কোনো উপস্থিতির দিন রেকর্ড করা হয়নি।</p>
                <p className="text-xs text-slate-400 mt-1">শিক্ষক ক্লাস নেওয়ার পর নতুন দিন যুক্ত করলে এখানে দেখতে পাবেন।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {studentAttendance.map((rec) => (
                  <div key={rec.id} className="bg-white rounded-xl p-5 border border-slate-200 hover:border-indigo-300 hover:shadow-xs transition-all flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 rounded px-2 py-0.5 font-mono">
                          {rec.date}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {rec.subject}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 mt-3">
                        {rec.topic}
                      </h4>
                    </div>
                    <div className="flex items-center space-x-1 text-indigo-700 bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-xs font-bold tracking-tight">{rec.duration} মিনিট</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'exams' && (
          <div id="student-exams-view" className="space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 tracking-tight">ডিজিটাল পরীক্ষা পোর্টাল (MCQ Test Portal)</h3>

            {studentExams.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500 shadow-xs">
                <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-semibold">কোনো পরীক্ষা সেট করা হয়নি।</p>
                <p className="text-xs text-slate-400 mt-1">শিক্ষক এআই-এর মাধ্যমে নতুন চ্যাপ্টার কুইজ তৈরি করলে তা এখানে চলে আসবে।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studentExams.map((ex) => (
                  <div key={ex.id} className="bg-white rounded-xl p-5 border border-slate-200 hover:border-indigo-350 hover:shadow-xs transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold tracking-wider font-mono px-2 py-0.5 bg-slate-100 rounded text-slate-600 uppercase">
                          {ex.subject}
                        </span>
                        {ex.isCompleted ? (
                           <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-150 flex items-center gap-1">
                             সম্পূর্ণ
                           </span>
                        ) : (
                           <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-150 animate-pulse">
                             চলতি পরীক্ষা (Live)
                           </span>
                        )}
                      </div>
                      
                      <h4 className="text-sm font-bold text-slate-900 mt-2 mb-1">
                        অধ্যায়ঃ {ex.chapterName}
                      </h4>
                      <p className="text-xs text-slate-500">
                        মোট কুইজ প্রশ্নঃ {ex.questions.length} টি
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      {ex.isCompleted ? (
                        <>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-semibold">প্রাপ্ত নম্বর</span>
                            <span className="text-sm font-black text-indigo-650">{ex.score} / {ex.totalQuestions}</span>
                          </div>
                          
                          <button
                            key={`btn-review-${ex.id}`}
                            onClick={() => setShowResultForExam(ex)}
                            className="bg-slate-100 text-slate-705 hover:bg-slate-200 hover:text-slate-900 border border-slate-200 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                          >
                            রিভিউ ও গাইড দেখুন
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] text-rose-500 font-semibold bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">সময়সীমা নেই</span>
                          
                          <button
                            id={`start-exam-${ex.id}`}
                            onClick={() => startExam(ex)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 px-4 rounded-lg text-xs font-bold transition-all inline-flex items-center space-x-1 cursor-pointer shadow-xs"
                          >
                            <span>পরীক্ষা দিন</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'materials' && (
          <div id="student-materials-view" className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-extrabold text-base text-slate-900 tracking-tight">লেকচার শিট ও স্টাডি ফাইল (Lecture Materials)</h3>
              <span className="text-xs text-slate-500 font-semibold bg-slate-150 text-slate-705 px-2.5 py-1 rounded">মোট ফাইলঃ {studyMaterials.length} টি</span>
            </div>

            {studyMaterials.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500 shadow-xs">
                <BookOpen className="w-12 h-12 mx-auto text-slate-350 mb-3" />
                <p className="text-sm font-semibold">কোনো লেকচার শিট বা ফাইল এখনও আপলোড করা হয়নি।</p>
                <p className="text-xs text-slate-400 mt-1">শিক্ষক কোনো ক্লাসের নোট বা সূত্রের ছবি আপলোড করলে তা এখানে চলে আসবে।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {studyMaterials.map((material) => (
                  <div key={material.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      {/* Image Preview Container */}
                      <div className="aspect-video bg-slate-100 relative group overflow-hidden border-b border-slate-100">
                        <img 
                          src={material.imageData} 
                          alt={material.title} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                          <button
                            onClick={() => setLightboxMaterial(material)}
                            className="p-2 bg-white text-slate-800 rounded-lg hover:bg-slate-100 text-[11px] font-bold flex items-center gap-1 shadow-sm cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>বড় করুন</span>
                          </button>
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 rounded px-1.5 py-0.5">
                            {material.subject}
                          </span>
                          <span className="text-[10px] text-slate-500 font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                            {material.chapter}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                          {material.title}
                        </h4>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-slate-50 mt-2 flex items-center justify-between">
                      <span className="text-[9px] text-slate-405 font-mono">
                        আপলোডঃ {new Date(material.uploadedAt).toLocaleDateString('bn-BD')}
                      </span>
                      <button
                        onClick={() => setLightboxMaterial(material)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>ফাইল ভিউ</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'performance' && (() => {
          const completed = studentExams.filter((e) => e.isCompleted);
          const totalExams = completed.length;
          const totalQ = completed.reduce((acc, curr) => acc + (curr.totalQuestions || 0), 0);
          const totalC = completed.reduce((acc, curr) => acc + (curr.score || 0), 0);
          const averageAcc = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;

          // Find weak / struggling exams (any exam with score < 80%)
          const strugglingExams = completed.filter((e) => {
            const ratio = e.score && e.totalQuestions ? (e.score / e.totalQuestions) * 100 : 0;
            return ratio < 80;
          });

          return (
            <div id="student-performance-view" className="space-y-6 animate-fade-in text-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 tracking-tight">আপনার পরীক্ষা ও পারফরম্যান্স লক বুক (Result Tracking Book)</h3>

              {totalExams === 0 ? (
                <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500 shadow-xs">
                  <Award className="w-12 h-12 mx-auto text-slate-350 mb-4 animate-bounce" />
                  <p className="text-sm font-black text-slate-800">এখনও কোনো পরীক্ষা সম্পন্ন করা হয়নি!</p>
                  <p className="text-xs text-slate-400 mt-1">পড়াশোনা শেষে শিক্ষক কুইজ এক্টিভেট করলে পরীক্ষা দিন, তারপর এখানে বিশদ এআই ইমপ্রুভমেন্ট চার্ট ও দুর্বলতা পর্যালোচনা পেয়ে যাবেন।</p>
                </div>
              ) : (
                <>
                  {/* Analytic Stats Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-405 block font-bold uppercase tracking-wider">সম্পূর্ণ কৃত কুইজ</span>
                        <span className="text-3xl font-black text-indigo-700 block mt-1">{totalExams} টি</span>
                        <span className="text-[10px] text-slate-400">সাফল্যের সাথে সমাপ্ত</span>
                      </div>
                      <span className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                        ✓
                      </span>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-405 block font-bold uppercase tracking-wider">গড় কুইজ নির্ভুলতা</span>
                        <span className="text-3xl font-black text-emerald-600 block mt-1">{averageAcc}% Accuracy</span>
                        <span className="text-[10px] text-slate-400">প্রশ্নের সঠিক উত্তরের অনুপাত</span>
                      </div>
                      <div className="w-12 h-12 rounded-full border-4 border-emerald-100 border-t-emerald-500 flex items-center justify-center text-[10px] font-extrabold text-emerald-600">
                        {averageAcc}%
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-405 block font-bold uppercase tracking-wider">দুর্বল টপিক সংখ্যা</span>
                        <span className="text-3xl font-black text-rose-650 block mt-1">{strugglingExams.length} টি অধ্যায়</span>
                        <span className="text-[10px] text-slate-400">যেসব বিষয়ে ৮০% এর কম পেয়েছেন</span>
                      </div>
                      <span className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-lg">
                        ⚠️
                      </span>
                    </div>
                  </div>

                  {/* Progressive Graphical chart for exams */}
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <h4 className="text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-3 mb-4 uppercase tracking-wider">পরীক্ষায় ক্রমানুযায়ী নম্বরের ওঠানামা (Score Progress Chart)</h4>
                    <div className="h-28 flex items-end justify-between gap-2.5 pt-4 px-2 bg-slate-50/50 rounded-xl border border-slate-100">
                      {completed.map((ex, idx) => {
                        const scorePct = ex.score && ex.totalQuestions ? (ex.score / ex.totalQuestions) * 100 : 0;
                        return (
                          <div key={ex.id} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                            {/* Hover Tooltip tooltip */}
                            <div className="absolute bottom-full mb-2 bg-slate-900 text-white rounded text-[10px] px-2.5 py-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                              প্রাপ্ত নম্বরঃ {ex.score}/{ex.totalQuestions} ({scorePct.toFixed(0)}%)
                            </div>
                            
                            <div className="w-full max-w-[28px] bg-slate-200 rounded-t-md relative flex items-end" style={{ height: '70px' }}>
                              <div 
                                className={`w-full rounded-t-md transition-all ${
                                  scorePct >= 80 ? 'bg-indigo-600' : scorePct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                }`} 
                                style={{ height: `${scorePct}%` }}
                              />
                            </div>
                            <span className="text-[9px] text-slate-500 font-bold block mt-2 text-center truncate w-full max-w-[45px]" title={ex.chapterName}>
                              {ex.chapterName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center space-x-4 mt-3 text-[10px] justify-center text-slate-450 font-semibold">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 bg-indigo-600 rounded"></span> উত্তম (৮০% বা তার বেশি)
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 bg-amber-500 rounded"></span> সন্তোষজনক (৫০% - ৭৯%)
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 bg-rose-500 rounded"></span> মনোযোগ প্রয়োজন (৫০% এর কম)
                      </span>
                    </div>
                  </div>

                  {/* Feedback Mechanism: struggling areas list - Requirement 1 */}
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h4 className="text-xs font-black uppercase tracking-[1px] text-slate-900 border-b border-indigo-50 pb-3 mb-5 flex items-center gap-2">
                      <span className="text-lg">🔍</span>
                      <span>দুর্বল ক্ষেত্র চিহ্নিতকরণ ও এআই ইমপ্রুভমেন্ট টিপস (Struggled Topics Identification)</span>
                    </h4>

                    {strugglingExams.length === 0 ? (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center text-emerald-800">
                        <p className="text-xs font-bold">🎉 দারুণ খবর! আপনি প্রতিটি কুইজে ৮০% বা তার বেশি পেয়ে অত্যন্ত চমৎকার দক্ষতা দেখিয়েছেন।</p>
                        <p className="text-[10px] text-emerald-600 mt-1">সবগুলো অধ্যায়ে আপনার সুস্পষ্ট দখল প্রশংসনীয়। এই গতি ধরে রাখুন!</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <p className="text-slate-500 text-xs leading-relaxed">
                          নিচের অধ্যায়গুলোতে অসচেতন কোশ্চেন সলিউশন বা রিডিং গ্যাপের কারণে তুলনামূলক কম নম্বর এসেছে। এআই টিউটর আপনার ভুলগুলোকে এভাবে চিহ্নিত করেছেঃ
                        </p>

                        {strugglingExams.map((ex) => {
                          // Find out which questions were answered wrong
                          const wrongQuestions = ex.questions.filter((q, qIdx) => {
                            const selected = ex.studentAnswers?.[qIdx];
                            return selected !== q.correctAnswerIndex;
                          });

                          return (
                            <div key={ex.id} className="border border-rose-100 rounded-2xl p-5 bg-rose-50/15">
                              <div className="flex justify-between items-start border-b border-rose-100/50 pb-3 mb-4">
                                <div>
                                  <span className="text-[9px] font-extrabold uppercase bg-rose-50 border border-rose-150 text-rose-700 px-2 py-0.5 rounded">
                                    {ex.subject}
                                  </span>
                                  <h5 className="text-sm font-bold text-slate-900 mt-2">অধ্যায়ঃ {ex.chapterName}</h5>
                                </div>
                                <div className="text-right">
                                  <span className="text-rose-600 font-bold block text-sm">স্কোরঃ {ex.score} / {ex.totalQuestions}</span>
                                  <span className="text-[10px] text-rose-455 block font-semibold">{wrongQuestions.length} টি প্রশ্নোত্তরে খটকা</span>
                                </div>
                              </div>

                              <div className="space-y-4">
                                {/* Wrong answers breakdown */}
                                <div>
                                  <h6 className="text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-2">ভুল উত্তর দেওয়া প্রশ্নাবলী পর্যালোচনাঃ</h6>
                                  <div className="space-y-2.5">
                                    {wrongQuestions.map((wq, wqIdx) => {
                                      const originalIdx = ex.questions.findIndex(q => q.question === wq.question);
                                      const wrongAnsIdx = ex.studentAnswers?.[originalIdx] ?? -1;
                                      
                                      return (
                                        <div key={wqIdx} className="bg-white rounded-xl p-3 border border-rose-100 text-xs">
                                          <p className="font-bold text-slate-800"><span className="text-rose-550">#</span> {wq.question}</p>
                                          <div className="mt-2 text-[10px] flex flex-wrap gap-2 text-slate-650">
                                            <span className="bg-rose-50 border border-rose-100 text-rose-700 px-2 py-0.5 rounded font-semibold">
                                              আপনার উত্তরঃ {wrongAnsIdx !== -1 ? wq.options[wrongAnsIdx] : 'উত্তর দেননি'}
                                            </span>
                                            <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-semibold">
                                              সঠিক উত্তরঃ {wq.options[wq.correctAnswerIndex]}
                                            </span>
                                          </div>
                                          {wq.explanation && (
                                            <p className="mt-2 text-[11px] text-slate-500 italic">💡 সাহায্যঃ {wq.explanation}</p>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Custom suggested tips */}
                                <div className="bg-indigo-950 text-slate-100 rounded-xl p-4 border border-indigo-900">
                                  <p className="text-[11px] font-bold border-b border-indigo-900/60 pb-1.5 mb-2 flex items-center gap-1.5 text-amber-300 uppercase tracking-widest">
                                    <span>✍️</span> এআই ইমপ্রুভমেন্ট গাইড পরামর্শঃ
                                  </p>
                                  <p className="text-xs leading-relaxed text-slate-200 whitespace-pre-line">
                                    {ex.improvementTips || "এই অধ্যায়ের মূল সূত্রের জায়গাগুলো আরেকবার বিশ্লেষণ করুন এবং শিক্ষককে সাহায্য করার জন্য অনুরোধ করতে পারেন।"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })()}
      </div>

      {/* Fullscreen Lightbox for Student Study Materials */}
      {lightboxMaterial && (
        <div id="material-lightbox" className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[100] flex flex-col justify-center items-center p-4">
          <div className="flex justify-between items-center w-full max-w-4xl text-white mb-4">
            <div>
              <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950/80 border border-indigo-800/80 px-2.5 py-1 rounded">
                {lightboxMaterial.subject} • {lightboxMaterial.chapter}
              </span>
              <h4 className="text-sm font-bold mt-1 text-slate-105">{lightboxMaterial.title}</h4>
            </div>
            <button
              onClick={() => setLightboxMaterial(null)}
              className="w-10 h-10 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-all cursor-pointer"
              title="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-2 flex items-center justify-center max-h-[72vh]">
            <img 
              src={lightboxMaterial.imageData} 
              alt={lightboxMaterial.title} 
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[70vh] object-contain rounded-xl"
            />
          </div>
          
          <div className="mt-5 flex space-x-3 text-xs">
            <button
              onClick={() => setLightboxMaterial(null)}
              className="bg-white/15 text-white hover:bg-white/25 px-6 py-2.5 rounded-xl font-bold cursor-pointer transition-all"
            >
              পড়া শেষ (ফিরে যান)
            </button>
            <a
              href={lightboxMaterial.imageData}
              download={`${lightboxMaterial.title}.png`}
              className="bg-indigo-600 text-white hover:bg-indigo-700 px-6 py-2.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>ফোনে সেভ করুন</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
