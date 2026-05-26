import React, { useState, useEffect } from 'react';
import { User, StudentProfile } from '../types';
import { 
  BookOpen, 
  Award, 
  CheckCircle2, 
  KeyRound, 
  Database, 
  ArrowRight, 
  Sparkles, 
  UserPlus, 
  ArrowLeft, 
  Lock, 
  Mail, 
  Phone, 
  GraduationCap, 
  Bookmark, 
  ShieldCheck,
  CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginScreenProps {
  users: User[];
  onLogin: (user: User) => void;
  onRegisterTeacher?: (user: User) => void;
  onRegisterStudent?: (newStudent: StudentProfile, newUser: User) => void;
}

export default function LoginScreen({ users, onLogin, onRegisterTeacher, onRegisterStudent }: LoginScreenProps) {
  const [activeTab, setActiveTab] = useState<'teacher' | 'student'>('teacher');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Login State
  const [email, setEmail] = useState('teacher@gmail.com');
  const [studentId, setStudentId] = useState('STU101');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Teacher Registration State
  const [tRegName, setTRegName] = useState('');
  const [tRegEmail, setTRegEmail] = useState('');
  const [tRegPassword, setTRegPassword] = useState('');
  const [tRegConfirmPassword, setTRegConfirmPassword] = useState('');

  // Student Registration State
  const [sRegName, setSRegName] = useState('');
  const [sRegStudentId, setSRegStudentId] = useState('');
  const [sRegPhone, setSRegPhone] = useState('');
  const [sRegClass, setSRegClass] = useState('দশম শ্রেণী');
  const [sRegSubject, setSRegSubject] = useState('পদার্থবিজ্ঞান ও গণিত');
  const [sRegPassword, setSRegPassword] = useState('');
  const [sRegConfirmPassword, setSRegConfirmPassword] = useState('');

  // Auto-generate a unique Student ID suggestions when entering student registration
  useEffect(() => {
    if (isRegistering && activeTab === 'student') {
      const studentUsers = users.filter(u => u.role === 'student');
      let maxNum = 100;
      studentUsers.forEach(u => {
        if (u.studentId && u.studentId.toUpperCase().startsWith('STU')) {
          const num = parseInt(u.studentId.slice(3), 10);
          if (!isNaN(num) && num > maxNum) {
            maxNum = num;
          }
        }
      });
      setSRegStudentId(`STU${maxNum + 1}`);
    }
  }, [isRegistering, activeTab, users]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    let foundUser: User | undefined;

    if (activeTab === 'teacher') {
      foundUser = users.find(
        (u) => u.role === 'teacher' && u.email?.toLowerCase().trim() === email.toLowerCase().trim()
      );
    } else {
      foundUser = users.find(
        (u) => u.role === 'student' && u.studentId?.toUpperCase().trim() === studentId.toUpperCase().trim()
      );
    }

    if (foundUser) {
      if (foundUser.password === password) {
        onLogin(foundUser);
      } else {
        setError('পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে পুনরায় যাচাই করুন।');
      }
    } else {
      if (activeTab === 'teacher') {
        setError('এই ইমেইলের কোনো শিক্ষক প্রোফাইল পাওয়া যায়নি। অনুগ্রহ করে নতুন অ্যাকাউন্ট তৈরি করুন।');
      } else {
        setError('এই আইডি সম্পন্ন কোনো ছাত্র প্রোফাইল পাওয়া যায়নি। নতুন হয়ে থাকলে রেজিস্টার করুন।');
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (activeTab === 'teacher') {
      // Validate Teacher fields
      if (!tRegName.trim() || !tRegEmail.trim() || !tRegPassword) {
        setError('অনুগ্রহ করে সবগুলো ঘর সঠিকভাবে পূরণ করুন।');
        return;
      }
      if (tRegPassword !== tRegConfirmPassword) {
        setError('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।');
        return;
      }
      if (tRegPassword.length < 4) {
        setError('পাসওয়ার্ড অন্তত ৪ অক্ষরের হতে হবে।');
        return;
      }
      // Check if email already taken
      const isEmailTaken = users.some(u => u.role === 'teacher' && u.email?.toLowerCase() === tRegEmail.toLowerCase().trim());
      if (isEmailTaken) {
        setError('এই ইমেইল অ্যাড্রেসটি দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা আছে।');
        return;
      }

      // Create new Teacher user
      const newTeacherUser: User = {
        id: `teacher-${Date.now()}`,
        name: tRegName.trim(),
        role: 'teacher',
        email: tRegEmail.toLowerCase().trim(),
        password: tRegPassword
      };

      if (onRegisterTeacher) {
        onRegisterTeacher(newTeacherUser);
        setSuccess('টিচার প্রোফাইল রেজিস্ট্রেশন সফল হয়েছে! নিচের ফর্মে এখনই লগইন করুন।');
        setEmail(newTeacherUser.email || '');
        setPassword(newTeacherUser.password || '');
        setIsRegistering(false);
        // Clear inputs
        setTRegName('');
        setTRegEmail('');
        setTRegPassword('');
        setTRegConfirmPassword('');
      } else {
        setError('রেজিস্ট্রেশন সেবা সাময়িকভাবে বন্ধ আছে।');
      }
    } else {
      // Validate Student fields
      if (!sRegName.trim() || !sRegStudentId.trim() || !sRegPhone.trim() || !sRegPassword) {
        setError('অনুগ্রহ করে সবগুলো ঘর সটিকভাবে পূরণ করুন।');
        return;
      }
      if (sRegPassword !== sRegConfirmPassword) {
        setError('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।');
        return;
      }
      if (sRegPassword.length < 4) {
        setError('পাসওয়ার্ড অন্তত ৪ অক্ষরের হতে হবে।');
        return;
      }

      const formattedID = sRegStudentId.toUpperCase().trim();
      // Check if student ID already taken
      const isIdTaken = users.some(u => u.role === 'student' && u.studentId?.toUpperCase() === formattedID);
      if (isIdTaken) {
        setError(`আইডি "${formattedID}" ইতিমধ্যে নিবন্ধিত রয়েছে। অন্য আইডি ব্যবহার করুন।`);
        return;
      }

      const newStudentUser: User = {
        id: `student-${Date.now()}`,
        name: sRegName.trim(),
        role: 'student',
        studentId: formattedID,
        password: sRegPassword
      };

      const newStudentProfile: StudentProfile = {
        id: newStudentUser.id,
        studentId: formattedID,
        name: sRegName.trim(),
        phone: sRegPhone.trim(),
        class: sRegClass,
        subject: sRegSubject,
        joinedDate: new Date().toISOString().split('T')[0]
      };

      if (onRegisterStudent) {
        onRegisterStudent(newStudentProfile, newStudentUser);
        setSuccess(`আইডি ${formattedID} দিয়ে স্টুডেন্ট প্রোফাইল সফলভাবে তৈরি হয়েছে! এখনই লগইন করুন।`);
        setStudentId(formattedID);
        setPassword(sRegPassword);
        setIsRegistering(false);
        // Clear inputs
        setSRegName('');
        setSRegPhone('');
        setSRegPassword('');
        setSRegConfirmPassword('');
      } else {
        setError('স্টুডেন্ট রেজিস্ট্রেশন সেবা সাময়িকভাবে বন্ধ আছে।');
      }
    }
  };

  return (
    <div id="login-container" className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-300 antialiased selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[640px]">
        
        {/* Left column: Showcase Feature Panel (Non-AI Handcrafted Aesthetic Vibe) */}
        <div className="md:col-span-5 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle design grid pattern overlay to look handmade */}
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
          
          <div className="relative z-10">
            {/* Custom Brand Logo */}
            <div className="flex items-center space-x-3 mb-10">
              <div className="w-10 h-10 bg-indigo-505 bg-white/10 backdrop-blur-md text-white rounded-2xl flex items-center justify-center border border-white/20 shadow-inner">
                <BookOpen className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white block">Tuition Care</span>
                <span className="block text-[9px] text-indigo-400 font-bold tracking-widest uppercase font-mono">Precision LMS & Tracking</span>
              </div>
            </div>

            {/* Custom crafted feature showcase lines - making it look real-world crafted */}
            <div className="space-y-6">
              <div className="border-l-2 border-indigo-500 pl-4 py-1">
                <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest font-mono">০১. ড্যাশবোর্ড ট্র্যাকার</h3>
                <p className="text-sm font-semibold text-slate-100 mt-1">পড়াশোনার সময় ও উপস্থিতি ট্র্যাকিং</p>
                <p className="text-[11px] text-slate-350 mt-1 leading-relaxed">শিক্ষক কত সময় পড়ালেন, কোন বিষয় কতটুকু অধ্যায়ন হলো তার দৈনিক খতিয়ান ও মাসিক চার্ট প্রস্তুত করুন নিমেষেই।</p>
              </div>

              <div className="border-l-2 border-indigo-500 pl-4 py-1">
                <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest font-mono">০২. এআই কুইজ জেনারেটর</h3>
                <p className="text-sm font-semibold text-slate-100 mt-1">বইয়ের পাতা স্ক্যান করে সৃজনশীল পরীক্ষা</p>
                <p className="text-[11px] text-slate-350 mt-1 leading-relaxed">বই বা হ্যান্ডনোটের ছবি আপলোড করলেই অ্যাডভান্সড এআই লাইভ MCQ এবং ব্যাখ্যামূলক পরীক্ষা পেপার রূপান্তর করে দেয়।</p>
              </div>

              <div className="border-l-2 border-indigo-500 pl-4 py-1">
                <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest font-mono">০৩. ডিস্টার্বেন্স-ফ্রি লার্নিং</h3>
                <p className="text-sm font-semibold text-slate-100 mt-1">শিক্ষার্থীদের জন্য এআই ইমপ্রুভমেন্ট গাইড</p>
                <p className="text-[11px] text-slate-350 mt-1 leading-relaxed">প্রতিটি ভুল উত্তরের জন্য শিক্ষার্থীদের জন্য এআই গাইডেন্স এবং স্বয়ংক্রিয় প্রিপারেশন রোডম্যাপ জেনারেট করে দেয়।</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>লোকাল এনক্রিপ্টেড ডাটাবেজ</span>
            </div>
            <span className="font-mono text-zinc-400">v1.4.0</span>
          </div>
        </div>

        {/* Right column: Interactive Authentication Forms Card */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-slate-50/50">
          
          <div className="w-full max-w-md mx-auto">
            {/* Header Messages */}
            <div className="mb-6">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                {isRegistering ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'অফলাইন পোর্টালে স্বাগত'}
              </h2>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {isRegistering 
                  ? 'আপনার সঠিক তথ্য প্রদান করে Tuition Care পোর্টালে যুক্ত হোন।' 
                  : 'ডিফল্ট অ্যাকাউন্ট অথবা আপনার নতুন রেজিস্ট্রিকৃত আইডি দিয়ে লগইন করুন।'
                }
              </p>
            </div>

            {/* Error & Success UI messages */}
            {error && (
              <div id="auth-error-alert" className="mb-5 bg-rose-50 text-rose-700 p-3 rounded-xl border border-rose-200 text-xs font-bold">
                ⚠️ {error}
              </div>
            )}

            {success && (
              <div id="auth-success-alert" className="mb-5 bg-emerald-50 text-emerald-800 p-3.5 rounded-xl border border-emerald-200 text-xs font-semibold flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* Tabs for Teacher and Student selection */}
            <div className="flex space-x-1.5 p-1 bg-slate-200/60 rounded-xl mb-6">
              <button
                id="tab-teacher"
                type="button"
                onClick={() => {
                  setActiveTab('teacher');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center space-x-1.5 ${
                  activeTab === 'teacher'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>টিচার অ্যাকাউন্ট</span>
              </button>
              
              <button
                id="tab-student"
                type="button"
                onClick={() => {
                  setActiveTab('student');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center justify-center space-x-1.5 ${
                  activeTab === 'student'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-indigo-500" />
                <span>স্টুডেন্ট অ্যাকাউন্ট</span>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {!isRegistering ? (
                /* --- LOGIN FORM SUBMISSION VIEW --- */
                <form key="login-form" className="space-y-4 font-sans" onSubmit={handleLoginSubmit}>
                  {activeTab === 'teacher' ? (
                    <div>
                      <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                        টিচার ইমেইল ایڈ্রেস
                      </label>
                      <div className="relative">
                        <input
                          id="teacher-email-input"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-9 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-all text-slate-800 font-semibold"
                          placeholder="teacher@gmail.com"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                        {email === 'teacher@gmail.com' && (
                          <div className="absolute right-3 top-3.5 text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold uppercase">
                            ডিফল্ট
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                        স্টুডেন্ট আইডি (Student ID)
                      </label>
                      <div className="relative">
                        <input
                          id="student-id-input"
                          type="text"
                          required
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          className="w-full pl-9 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-all text-slate-800 font-semibold"
                          placeholder="যেমনঃ STU101, STU102"
                        />
                        <Bookmark className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                        {(studentId === 'STU101' || studentId === 'STU102') && (
                          <div className="absolute right-3 top-3.5 text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">
                            ডিফল্ট
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                      পাসওয়ার্ড (Password)
                    </label>
                    <div className="relative">
                      <input
                        id="login-password-input"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-all text-slate-800 font-semibold"
                        placeholder="******"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                      {password === '123456' && (
                        <span className="absolute right-3 top-3.5 text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-semibold">
                          123456
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    id="login-submit-btn"
                    type="submit"
                    className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-md hover:shadow-lg"
                  >
                    <span>পোর্টাল লগইন করুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Toggle registration mode */}
                  <div className="text-center pt-4 border-t border-slate-200 mt-4">
                    <p className="text-xs text-slate-500">
                      কোনো অ্যাকাউন্ট নেই?{' '}
                      <button
                        id="go-to-register-btn"
                        type="button"
                        onClick={() => {
                          setIsRegistering(true);
                          setError('');
                        }}
                        className="text-indigo-600 font-bold hover:text-indigo-800 underline focus:outline-none cursor-pointer"
                      >
                        নতুন অ্যাকাউন্ট রেজিস্টার করুন
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                /* --- REGISTRATION FORM VIEW --- */
                <form key="register-form" className="space-y-4 font-sans" onSubmit={handleRegisterSubmit}>
                  
                  {activeTab === 'teacher' ? (
                    // --- TEACHER SIGNUP FORM ---
                    <>
                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                          হ্যান্ড অন নাম (Full Name)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={tRegName}
                            onChange={(e) => setTRegName(e.target.value)}
                            className="w-full pl-9 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="যেমনঃ আজহারুল ইসলাম"
                          />
                          <Bookmark className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                          টিচার অফিসিয়াল ইমেইল
                        </label>
                        <div className="relative">
                          <input
                            type="email"
                            required
                            value={tRegEmail}
                            onChange={(e) => setTRegEmail(e.target.value)}
                            className="w-full pl-9 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="যেমনঃ computer@gamil.com"
                          />
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            পাসওয়ার্ড
                          </label>
                          <input
                            type="password"
                            required
                            value={tRegPassword}
                            onChange={(e) => setTRegPassword(e.target.value)}
                            className="w-full px-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="অন্তত ৪ অক্ষরের"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            রি-টাইপ পাসওয়ার্ড
                          </label>
                          <input
                            type="password"
                            required
                            value={tRegConfirmPassword}
                            onChange={(e) => setTRegConfirmPassword(e.target.value)}
                            className="w-full px-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="পুনরায় টাইপ করুন"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    // --- STUDENT SIGNUP FORM ---
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            স্টুডেন্ট নাম
                          </label>
                          <input
                            type="text"
                            required
                            value={sRegName}
                            onChange={(e) => setSRegName(e.target.value)}
                            className="w-full px-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="নিজেস্ব নাম"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            স্টুডেন্ট আইডি (অটো জেনারেটেড)
                          </label>
                          <input
                            type="text"
                            required
                            value={sRegStudentId}
                            onChange={(e) => setSRegStudentId(e.target.value)}
                            className="w-full px-3 py-3 bg-indigo-50/40 border border-indigo-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-indigo-900 font-bold font-mono text-center"
                            placeholder="যেমনঃ STU103"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            মোবাইল নাম্বার
                          </label>
                          <div className="relative">
                            <input
                              type="tel"
                              required
                              value={sRegPhone}
                              onChange={(e) => setSRegPhone(e.target.value)}
                              className="w-full pl-9 pr-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                              placeholder="যেমনঃ 01712xxxxxx"
                            />
                            <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-4" />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            শ্রেণী বা ক্লাস
                          </label>
                          <select
                            value={sRegClass}
                            onChange={(e) => setSRegClass(e.target.value)}
                            className="w-full px-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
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
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                          অধ্যয়নের প্রধান বিষয়
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={sRegSubject}
                            onChange={(e) => setSRegSubject(e.target.value)}
                            className="w-full pl-9 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="যেমনঃ পদার্থবিজ্ঞান ও উচ্চতর গণিত"
                          />
                          <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            পাসওয়ার্ড
                          </label>
                          <input
                            type="password"
                            required
                            value={sRegPassword}
                            onChange={(e) => setSRegPassword(e.target.value)}
                            className="w-full px-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="অন্তত ৪ অক্ষরের"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-450 tracking-wider mb-1.5">
                            রি-টাইপ পাসওয়ার্ড
                          </label>
                          <input
                            type="password"
                            required
                            value={sRegConfirmPassword}
                            onChange={(e) => setSRegConfirmPassword(e.target.value)}
                            className="w-full px-3 py-3 bg-white border border-slate-250 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 text-slate-800 font-semibold"
                            placeholder="পুনরায় টাইপ করুন"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <button
                    id="register-submit-btn"
                    type="submit"
                    className="w-full py-3 px-4 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-md hover:shadow-lg"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>নতুন অ্যাকাউন্ট রেজিস্টার করুন</span>
                  </button>

                  {/* Back to login option */}
                  <div className="text-center pt-4 border-t border-slate-200 mt-4">
                    <button
                      id="go-to-login-btn"
                      type="button"
                      onClick={() => {
                        setIsRegistering(false);
                        setError('');
                      }}
                      className="text-indigo-600 font-bold hover:text-indigo-800 flex items-center justify-center mx-auto space-x-1 focus:outline-none cursor-pointer text-xs"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>লগইন ফর্মে ফিরে যান</span>
                    </button>
                  </div>
                </form>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>
    </div>
  );
}
