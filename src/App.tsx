import React, { useState, useMemo, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  LayoutDashboard, 
  FileText,
  PlusCircle, 
  Bell, 
  Search, 
  MoreVertical,
  CheckCircle2,
  Clock,
  ChevronRight,
  BrainCircuit,
  MessageSquareWarning,
  EyeOff,
  Upload,
  UserCircle,
  BookOpen,
  LogOut,
  Lock,
  Menu,
  X,
  ShieldCheck,
  Send,
  MessageSquare,
  Trash2,
  AlertTriangle,
  Sparkles,
  Loader2,
  ShieldOff,
  Heart,
  Zap,
  Scale,
  Users,
  Users2,
  HeartHandshake,
  Sun,
  Moon,
  GraduationCap,
  Gavel,
  Smile,
  Handshake,
  Briefcase,
  MessageCircle,
  Lightbulb,
  Calendar,
  Check,
  BarChart3
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Conflict, Role, ConflictCategory, Priority, Status, User } from './types';
import { PDF_INSIGHTS, STRATEGY_CARDS, CONFLICT_SCENARIOS, PROJECT_HISTORY } from './constants';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('kg_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'conflicts' | 'register' | 'ai' | 'knowledge' | 'auth' | 'stats_reports'>('knowledge');
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('kg_user');
    if (saved) {
      const data = JSON.parse(saved);
      const thirtyOneDays = 31 * 24 * 60 * 60 * 1000;
      if (Date.now() - data.loginTimestamp < thirtyOneDays) {
        return data.user;
      } else {
        localStorage.removeItem('kg_user');
      }
    }
    return null;
  });
  const [conflicts, setConflicts] = useState<Conflict[]>(() => {
    const saved = localStorage.getItem('kg_conflicts');
    return saved ? JSON.parse(saved) : []; 
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedConflictForChat, setSelectedConflictForChat] = useState<Conflict | null>(null);

  const isAuthorized = currentUser?.role === 'HR/Mediator' || currentUser?.role === 'Admin';
  const userName = currentUser ? currentUser.username : 'Қонақ';

  useEffect(() => {
    localStorage.setItem('kg_conflicts', JSON.stringify(conflicts));
  }, [conflicts]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('kg_user', JSON.stringify({
        user: currentUser,
        loginTimestamp: Date.now()
      }));
    } else {
      localStorage.removeItem('kg_user');
    }
  }, [currentUser]);

  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('kg_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const stats = useMemo(() => {
    // Admins see all. Users see non-anonymous + their own.
    const visibleConflicts = isAuthorized 
      ? conflicts 
      : conflicts.filter(c => !c.isAnonymous || c.reporterId === currentUser?.username);
    
    return {
      total: visibleConflicts.length,
      pending: visibleConflicts.filter(c => c.status === 'Pending').length,
      resolved: visibleConflicts.filter(c => c.status === 'Resolved' || c.status === 'Closed').length,
      highRisk: visibleConflicts.filter(c => c.riskLevel > 70).length,
    };
  }, [conflicts, isAuthorized, currentUser]);

  const chartData = [
    { name: 'Педагогтар', value: conflicts.filter(c => c.category === 'Pedagogue-Pedagogue').length },
    { name: 'Оқушылар', value: conflicts.filter(c => c.category === 'Teacher-Student').length },
    { name: 'Ата-аналар', value: conflicts.filter(c => c.category === 'Teacher-Parent').length },
    { name: 'Этика', value: conflicts.filter(c => c.category === 'Professional Ethics').length },
  ];

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab('knowledge');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('auth');
  };

  const handleAddConflict = (newConflict: Conflict) => {
    const conflictWithReporter = { ...newConflict, reporterId: currentUser?.username || 'anonymous' };
    setConflicts(prev => [conflictWithReporter, ...prev]);
    setActiveTab('conflicts');
    
    if (Notification.permission === "granted") {
      new Notification("Кикілжің Guardian", {
        body: `Жаңа өтініш: ${newConflict.title}`,
        icon: "/favicon.ico"
      });
    }
  };

  const handleUpdateConflict = (updatedConflict: Conflict) => {
    setConflicts(prev => prev.map(c => c.id === updatedConflict.id ? updatedConflict : c));
  };

  const handleDeleteConflict = (id: string) => {
    setConflicts(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className={cn(
      "flex h-screen font-sans overflow-hidden relative transition-colors duration-500",
      theme === 'dark' ? "bg-black text-slate-100" : "bg-slate-50 text-slate-900"
    )}>
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Desktop */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-[100] w-64 border-r flex flex-col transition-all duration-300 lg:translate-x-0 lg:static lg:inset-auto shadow-2xl",
        theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 text-indigo-500">
              <ShieldCheck className="w-8 h-8" />
              <span className="text-xl font-bold tracking-tight uppercase">ТатуHUB</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className={cn(
              "lg:hidden p-2 transition-colors",
              theme === 'dark' ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-black"
            )}>
              <X size={20} />
            </button>
          </div>
          
          <nav className="space-y-1">
            <SidebarLink 
              icon={<BookOpen size={20} />} 
              label="Білім қоры" 
              theme={theme}
              active={activeTab === 'knowledge'} 
              onClick={() => { setActiveTab('knowledge'); setIsSidebarOpen(false); }} 
            />
            <SidebarLink 
              icon={<PlusCircle size={20} />} 
              label="Жаңа өтініш" 
              theme={theme}
              active={activeTab === 'register'} 
              onClick={() => { setActiveTab('register'); setIsSidebarOpen(false); }} 
            />
            <SidebarLink 
              icon={<FileText size={20} />} 
              label="Кикілжіңдер тізімі" 
              theme={theme}
              active={activeTab === 'conflicts'} 
              onClick={() => { setActiveTab('conflicts'); setIsSidebarOpen(false); }} 
            />
             <SidebarLink 
              icon={<BarChart3 size={20} />} 
              label="Статистикалық есептер" 
              theme={theme}
              active={activeTab === 'stats_reports'} 
              onClick={() => { setActiveTab('stats_reports'); setIsSidebarOpen(false); }} 
            />
            <SidebarLink 
              icon={<BrainCircuit size={20} />} 
              label="AI Кеңесші" 
              theme={theme}
              active={activeTab === 'ai'} 
              onClick={() => { setActiveTab('ai'); setIsSidebarOpen(false); }} 
            />
            {isAuthorized && (
              <>
                <SidebarLink 
                  icon={<LayoutDashboard size={20} />} 
                  label="Админ панелі" 
                  theme={theme}
                  active={activeTab === 'dashboard'} 
                  onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} 
                />
              </>
            )}
          </nav>
        </div>

        <div className={cn(
          "p-6 border-t",
          theme === 'dark' ? "border-white/5" : "border-slate-200"
        )}>
          {/* Theme Toggle */}
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={cn(
              "w-full flex items-center justify-between px-4 py-3 rounded-xl mb-6 transition-all duration-300 group",
              theme === 'dark' ? "bg-white/5 text-slate-400 hover:text-white" : "bg-slate-100 text-slate-600 hover:text-black"
            )}
          >
            <div className="flex items-center gap-3">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              <span className="text-xs font-bold uppercase tracking-widest">{theme === 'dark' ? 'Қараңғы' : 'Жарық'}</span>
            </div>
            <div className={cn(
              "w-8 h-4 rounded-full relative transition-colors",
              theme === 'dark' ? "bg-indigo-600" : "bg-slate-300"
            )}>
              <div className={cn(
                "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all duration-300",
                theme === 'dark' ? "left-4.5" : "left-0.5"
              )}></div>
            </div>
          </button>

          {currentUser ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  isAuthorized ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" : "bg-slate-800 text-slate-500"
                )}>
                  <UserCircle />
                </div>
                <div>
                  <p className="text-sm font-semibold truncate max-w-[140px]">{currentUser.username}</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">{currentUser.role === 'Admin' ? 'Директор' : currentUser.role === 'Psychologist' ? 'Психолог' : 'Мұғалім'}</p>
                </div>
              </div>
              
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 text-[10px] uppercase font-bold py-2 bg-rose-600/10 rounded-lg text-rose-400 hover:bg-rose-600/20 transition-colors"
                id="logout_button"
              >
                <LogOut size={12} /> Шығу
              </button>
            </div>
          ) : (
            <button 
              id="login_button"
              onClick={() => setActiveTab('auth')}
              className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-500 transition-all text-xs uppercase"
            >
              Кіру / Тіркелу
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 overflow-y-auto relative transition-colors duration-500",
        theme === 'dark' ? "bg-black" : "bg-slate-50"
      )}>
        <header className={cn(
          "sticky top-0 z-[90] backdrop-blur-2xl border-b px-4 lg:px-8 py-4 flex items-center justify-between",
          theme === 'dark' ? "bg-black/80 border-white/5" : "bg-white/80 border-slate-200"
        )}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className={cn(
                "p-2 lg:hidden transition-colors",
                theme === 'dark' ? "text-slate-400 hover:text-emerald-400" : "text-slate-500 hover:text-emerald-600"
              )}
            >
              <Menu size={24} />
            </button>
            <h1 className={cn(
              "text-lg lg:text-2xl font-black italic tracking-tighter uppercase",
              theme === 'dark' ? "text-slate-100" : "text-slate-900"
            )}>
              {activeTab === 'dashboard' && 'ТатуHUB: Админ Панелі'}
              {activeTab === 'conflicts' && 'Өтінімдер Тізілімі'}
              {activeTab === 'register' && 'Мәселені Тіркеу'}
              {activeTab === 'ai' && 'AI Психолог-Кеңесші'}
              {activeTab === 'knowledge' && 'ТатуHUB: Білім Порталы'}
              {activeTab === 'stats_reports' && 'Статистикалық есептер'}
            </h1>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Іздеу..." 
                className={cn(
                  "pl-10 pr-4 py-2 border-none rounded-full text-sm focus:ring-1 focus:ring-emerald-500 w-32 lg:w-64 transition-colors",
                  theme === 'dark' ? "bg-white/5 text-slate-100 placeholder:text-slate-500" : "bg-slate-100 text-slate-900 placeholder:text-slate-400"
                )}
              />
            </div>
            <button className={cn(
              "relative p-2 transition-colors",
              theme === 'dark' ? "text-slate-400 hover:text-emerald-400" : "text-slate-500 hover:text-emerald-600"
            )}>
              <Bell size={20} />
              <span className={cn(
                "absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2",
                theme === 'dark' ? "bg-rose-600 border-black" : "bg-rose-500 border-white"
              )}></span>
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'auth' && <AuthView onLogin={handleLogin} theme={theme} />}
              {activeTab === 'knowledge' && <KnowledgeBaseView theme={theme} />}
              {activeTab === 'register' && (
                currentUser ? (
                  <RegisterConflictView onComplete={handleAddConflict} theme={theme} />
                ) : (
                  <div className={cn(
                    "text-center py-20 rounded-[3rem] border p-12 transition-colors",
                    theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200 shadow-sm"
                  )}>
                    <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-6" />
                    <h2 className="text-2xl font-black italic mb-4">Авторизация қажет</h2>
                    <p className="text-slate-400 mb-8 max-w-sm mx-auto">Кикілжіңді тіркеу үшін жүйеге кіріңіз немесе тіркеліңіз.</p>
                    <button 
                      onClick={() => setActiveTab('auth')} 
                      className="bg-emerald-600 px-10 py-4 rounded-2xl font-bold hover:bg-emerald-500 transition-all text-sm uppercase tracking-widest text-white shadow-lg shadow-emerald-600/20"
                    >
                      Кіру бетіне өту
                    </button>
                  </div>
                )
              )}
              {activeTab === 'conflicts' && (
                <ConflictsListView 
                  conflicts={conflicts} 
                  isAuthorized={isAuthorized} 
                  currentUser={currentUser}
                  onUpdateConflict={handleUpdateConflict}
                  onDeleteConflict={handleDeleteConflict}
                  onOpenChat={setSelectedConflictForChat}
                  theme={theme}
                />
              )}
              
              {activeTab === 'ai' && <AIAnalyticsView theme={theme} />}

              {activeTab === 'stats_reports' && <StatsReportsView conflicts={conflicts} theme={theme} chartData={chartData} />}
              
              {isAuthorized && (
                <>
                  {activeTab === 'dashboard' && <DashboardView stats={stats} conflicts={conflicts} chartData={chartData} theme={theme} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Chat Modal */}
      <AnimatePresence>
        {selectedConflictForChat && (
          <ChatModal 
            conflict={selectedConflictForChat} 
            onClose={() => setSelectedConflictForChat(null)}
            isAuthorized={isAuthorized}
            userName={userName}
            onUpdateConflict={handleUpdateConflict}
            theme={theme}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ChatModal({ 
  conflict, 
  onClose, 
  isAuthorized, 
  userName,
  onUpdateConflict,
  theme
}: { 
  conflict: Conflict, 
  onClose: () => void,
  isAuthorized: boolean,
  userName: string,
  onUpdateConflict: (c: Conflict) => void,
  theme: 'dark' | 'light'
}) {
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState(conflict.chatHistory || []);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: isAuthorized ? 'admin' : 'user',
      senderName: userName,
      text: message,
      timestamp: new Date().toISOString()
    };

    const newHistory = [...history, newMessage];
    setHistory(newHistory);
    setMessage('');
    
    onUpdateConflict({
      ...conflict,
      chatHistory: newHistory
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className={cn(
            "absolute inset-0 backdrop-blur-md",
            theme === 'dark' ? "bg-slate-950/80" : "bg-slate-900/40"
        )}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={cn(
            "relative w-full max-w-2xl h-[600px] rounded-[2.5rem] border shadow-2xl flex flex-col overflow-hidden transition-colors duration-500",
            theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200 shadow-2xl"
        )}
      >
        <div className={cn(
            "p-6 border-b flex items-center justify-between transition-colors",
            theme === 'dark' ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-100"
        )}>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <MessageSquare size={20} />
            </div>
            <div>
              <h3 className={cn("text-base font-black italic tracking-tight", theme === 'dark' ? "text-slate-100" : "text-slate-900")}>{conflict.title}</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Психологпен чат</p>
            </div>
          </div>
          <button onClick={onClose} className={cn(
              "p-2 transition-colors",
              theme === 'dark' ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-black"
          )}>
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className={cn(
              "p-4 rounded-2xl border mb-6 font-medium italic text-xs",
              theme === 'dark' ? "bg-white/5 border-white/10 text-slate-400" : "bg-slate-50 border-slate-100 text-slate-500"
          )}>
            Бұл қауіпсіз кеңістік. Сіздің хабарламаларыңыз тек психологқа ғана көрінеді.
          </div>
          
          {history.length === 0 && (
            <div className="text-center py-10">
              <p className="text-slate-600 text-xs font-bold italic uppercase tracking-widest">Хабарламалар жоқ</p>
            </div>
          )}

          {history.map((msg) => (
            <div 
              key={msg.id} 
              className={cn(
                "flex flex-col max-w-[80%] space-y-1",
                msg.senderId === (isAuthorized ? 'admin' : 'user') ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest px-2">{msg.senderName}</span>
              <div 
                className={cn(
                  "px-4 py-3 rounded-2xl text-sm font-medium",
                  msg.senderId === (isAuthorized ? 'admin' : 'user') 
                    ? "bg-emerald-500 text-slate-950 rounded-tr-none shadow-lg shadow-emerald-500/10" 
                    : (theme === 'dark' 
                        ? "bg-white/5 text-slate-200 rounded-tl-none border border-white/10" 
                        : "bg-slate-100 text-slate-800 rounded-tl-none border border-slate-100 shadow-sm")
                )}
              >
                {msg.text}
              </div>
              <span className="text-[8px] font-medium text-slate-600 px-2 italic">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendMessage} className={cn(
            "p-6 border-t font-sans transition-colors",
            theme === 'dark' ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-100"
        )}>
          <div className="flex gap-4">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Хабарлама жазыңыз..."
              className={cn(
                  "flex-1 border rounded-2xl px-6 py-4 text-sm outline-none focus:border-emerald-500 transition-all font-medium",
                  theme === 'dark' ? "bg-white/5 border-white/10 text-slate-200" : "bg-white border-slate-200 text-slate-900 shadow-inner"
              )}
            />
            <button 
              type="submit"
              className="p-4 bg-emerald-500 text-slate-950 rounded-2xl hover:bg-emerald-400 transition-transform active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              <Send size={20} />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function SidebarLink({ icon, label, active, onClick, theme }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, theme: 'dark' | 'light' }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
        active 
          ? (theme === 'dark' ? "bg-emerald-600/10 text-emerald-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]" : "bg-emerald-50 text-emerald-600 shadow-sm")
          : (theme === 'dark' ? "text-slate-500 hover:bg-white/5 hover:text-slate-300" : "text-slate-500 hover:bg-slate-50 hover:text-black")
      )}
    >
      {icon}
      <span className={cn("text-xs font-bold uppercase tracking-widest transition-colors", active ? (theme === 'dark' ? "text-emerald-400" : "text-emerald-600") : "text-slate-500")}>{label}</span>
    </button>
  );
}

function AuthView({ onLogin, theme }: { onLogin: (user: User) => void, theme: 'dark' | 'light' }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    if (isRegister) {
      const users = JSON.parse(localStorage.getItem('kg_users') || '[]');
      if (users.find((u: any) => u.username === username)) {
        setError('Бұл логин бос емес');
        return;
      }
      const newUser = { username, password, role: 'Employee' };
      localStorage.setItem('kg_users', JSON.stringify([...users, newUser]));
      onLogin(newUser as any);
    } else {
      // Admin Login
      if (username === 'admin' && password === 'Edj09E89ed44') {
        onLogin({ username: 'Админ', role: 'Admin' });
        return;
      }
      // Psychologist Login
      if (username === 'psycho' && password === 'S58eA4dw#44hdas') {
        onLogin({ username: 'Гүлбағым Нұртазақызы', role: 'Psychologist' });
        return;
      }

      const users = JSON.parse(localStorage.getItem('kg_users') || '[]');
      const user = users.find((u: any) => u.username === username && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError('Қате логин немесе құпия сөз');
      }
    }
  };

  return (
    <div className={cn(
      "max-w-md mx-auto mt-12 p-10 rounded-[2.5rem] border shadow-2xl relative overflow-hidden transition-colors duration-500",
      theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200"
    )}>
      <div className="text-center mb-10">
        <h2 className={cn(
          "text-2xl font-black italic tracking-tight mb-2",
          theme === 'dark' ? "text-white" : "text-slate-900"
        )}>{isRegister ? 'Тіркелу' : 'Кіру'}</h2>
        <p className="text-slate-500 text-sm">{isRegister ? 'Жаңа аккаунт ашыңыз' : 'Өз аккаунтыңызға кіріңіз'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="text" 
          placeholder="Логин" 
          className={cn(
            "w-full px-5 py-4 rounded-2xl border outline-none focus:border-emerald-500 transition-all",
            theme === 'dark' ? "bg-white/5 border-white/10 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-900"
          )}
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <input 
          type="password" 
          placeholder="Құпия сөз" 
          className={cn(
            "w-full px-5 py-4 rounded-2xl border outline-none focus:border-emerald-500 transition-all",
            theme === 'dark' ? "bg-white/5 border-white/10 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-900"
          )}
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        
        {error && <p className="text-rose-500 text-[10px] font-bold uppercase tracking-widest">{error}</p>}

        <button 
          type="submit"
          className="w-full bg-emerald-600 py-4 rounded-2xl font-bold hover:bg-emerald-500 transition-all border border-emerald-400/20 text-white shadow-lg shadow-emerald-600/20"
        >
          {isRegister ? 'Тіркелу' : 'Кіру'}
        </button>

        <button 
          type="button"
          onClick={() => setIsRegister(!isRegister)}
          className="w-full text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-4"
        >
          {isRegister ? 'Аккаунтыңыз бар ма? Кіру' : 'Тіркелмегенсіз бе? Тіркелу'}
        </button>
      </form>
    </div>
  );
}

function DashboardView({ stats, conflicts, chartData, theme }: { stats: any, conflicts: Conflict[], chartData: any[], theme: 'dark' | 'light' }) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Барлық кикілжіңдер" value={stats.total} icon={<FileText className="text-indigo-400" />} color="indigo" theme={theme} />
        <StatCard label="Күтуде" value={stats.pending} icon={<Clock className="text-amber-400" />} color="amber" theme={theme} />
        <StatCard label="Шешілді" value={stats.resolved} icon={<CheckCircle2 className="text-indigo-400" />} theme={theme} color="indigo" />
        <StatCard label="Қауіпті" value={stats.highRisk} icon={<MessageSquareWarning className="text-rose-400" />} theme={theme} color="rose" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className={cn(
          "md:col-span-2 p-8 rounded-[2rem] border transition-colors duration-500",
          theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200 shadow-sm"
        )}>
          <h3 className={cn(
            "text-lg font-bold mb-6 uppercase tracking-widest text-[10px]",
            theme === 'dark' ? "text-slate-200" : "text-slate-500"
          )}>Санаттар талдауы</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? "#1e293b" : "#e2e8f0"} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: theme === 'dark' ? '#64748b' : '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f8fafc', opacity: 0.4 }}
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', borderRadius: '16px', border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0', color: theme === 'dark' ? '#f1f5f9' : '#0f172a' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={cn(
          "p-8 rounded-[2rem] border flex flex-col items-center transition-colors duration-500",
          theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200 shadow-sm"
        )}>
          <h3 className={cn(
            "text-lg font-bold mb-6 uppercase tracking-widest text-[10px] w-full",
            theme === 'dark' ? "text-slate-200" : "text-slate-500"
          )}>Жалпы ахуал</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366f1', '#4f46e5', '#f59e0b', '#ef4444'][index % 4]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center -mt-8">
            <span className="text-4xl font-black text-indigo-400">1.2</span>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Орташа деңгей</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function KnowledgeBaseView({ theme }: { theme: 'dark' | 'light' }) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldOff': return <ShieldOff size={24} />;
      case 'Heart': return <Heart size={24} />;
      case 'Zap': return <Zap size={24} />;
      case 'Scale': return <Scale size={24} />;
      case 'Users': return <Users size={24} />;
      case 'Users2': return <Users2 size={24} />;
      case 'HeartHandshake': return <HeartHandshake size={24} />;
      case 'Sun': return <Sun size={24} />;
      case 'Smile': return <Smile size={24} />;
      case 'Gavel': return <Gavel size={24} />;
      case 'MessageCircle': return <MessageCircle size={24} />;
      case 'Lightbulb': return <Lightbulb size={24} />;
      case 'Calendar': return <Calendar size={24} />;
      case 'Check': return <Check size={24} />;
      default: return <BookOpen size={24} />;
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Header section with decorative background */}
      <div className="relative p-12 lg:p-16 rounded-[4rem] overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-5xl lg:text-7xl font-black text-white italic tracking-tighter mb-6 leading-none">ТатуHUB</h2>
            <div className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-white text-[10px] font-black uppercase tracking-[0.3em] mb-6">
              Ресурстар мен Нұсқаулықтар
            </div>
            <p className="text-indigo-100 text-lg lg:text-xl font-medium max-w-xl leading-relaxed opacity-90">
              Мектептегі кикілжіңдерді шешудің заманауи әдістері, психологиялық кеңестер мен кәсіби этика нормалары.
            </p>
          </div>
          <div className="w-48 h-48 lg:w-64 lg:h-64 bg-white/10 backdrop-blur-2xl rounded-[3rem] border border-white/20 flex items-center justify-center shadow-inner group overflow-hidden">
             <div className="relative">
                <Lightbulb size={80} className="text-white opacity-40 group-hover:scale-125 transition-transform duration-700 blur-[2px]" />
                <Sparkles size={40} className="text-amber-300 absolute -top-4 -right-4 animate-bounce" />
             </div>
          </div>
        </div>
      </div>

      <section className="space-y-10">
         <div className="flex items-center gap-4 px-2">
            <div className="w-1 bg-indigo-500 h-10 rounded-full"></div>
            <div>
              <h3 className={cn(
                "text-3xl font-black italic tracking-tight transition-colors",
                theme === 'dark' ? "text-slate-100" : "text-slate-900"
              )}>Мектептегі кикілжіңдерді алдын алу және шешудің 5 стратегиясы</h3>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">Томас-Килманн моделі бойынша</p>
            </div>
         </div>

         <div className="grid grid-cols-1 gap-8 px-2">
            {STRATEGY_CARDS.map((strategy, idx) => (
              <motion.div 
                key={strategy.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={cn(
                  "p-10 lg:p-14 rounded-[4rem] border shadow-2xl relative overflow-hidden group hover:shadow-indigo-500/10 transition-all duration-700 cursor-default",
                  theme === 'dark' 
                    ? "bg-[#0a0a0b] border-white/5 text-slate-100" 
                    : `${strategy.color} text-slate-900`
                )}
              >
                <div className={cn(
                  "absolute top-0 right-0 w-[400px] h-[400px] rounded-full -mr-40 -mt-40 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-1000",
                  theme === 'dark' ? "bg-indigo-500" : "bg-white"
                )}></div>
                
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-7 space-y-8">
                    <div className="flex items-center gap-6">
                      <span className={cn(
                        "w-16 h-16 rounded-3xl flex items-center justify-center font-black text-2xl shadow-inner border transition-colors",
                        theme === 'dark' ? "bg-white/5 border-white/10 text-white" : "bg-black/5 border-black/5"
                      )}>
                        0{strategy.id}
                      </span>
                      <h3 className="text-3xl lg:text-4xl font-black italic tracking-tighter uppercase leading-none">
                        {strategy.title}
                      </h3>
                    </div>
                    
                    <div className="space-y-6">
                       <p className="font-extrabold text-2xl lg:text-3xl leading-tight opacity-90">{strategy.description}</p>
                       
                       <div className={cn(
                         "grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t",
                         theme === 'dark' ? "border-white/10" : "border-black/5"
                       )}>
                          <div className="space-y-3">
                            <p className="text-xs uppercase font-black opacity-40 tracking-[0.2em]">Қашан қолдану керек:</p>
                            <p className="font-bold text-lg leading-snug">{strategy.bestFor}</p>
                          </div>
                          <div className="space-y-3">
                            <p className="text-xs uppercase font-black opacity-40 tracking-[0.2em]">Мысалы:</p>
                            <p className={cn(
                                "font-bold italic text-lg leading-snug opacity-70 underline underline-offset-4",
                                theme === 'dark' ? "decoration-white/20" : "decoration-black/10"
                            )}>{strategy.example}</p>
                          </div>
                       </div>
                    </div>
                  </div>
                  
                  <div className="lg:col-span-5 flex justify-center lg:justify-end">
                    <div className="relative">
                      <div className={cn(
                        "w-48 h-48 lg:w-64 lg:h-64 rounded-[4rem] border flex items-center justify-center relative overflow-hidden group-hover:rotate-6 transition-all duration-700 shadow-inner",
                        theme === 'dark' ? "bg-white/5 border-white/10" : "bg-black/5 border-black/5"
                      )}>
                         <div className="text-current opacity-20 scale-[3] group-hover:scale-[4] transition-transform duration-1000">
                            {getIcon(strategy.icon as any)}
                         </div>
                         <div className="absolute inset-0 flex items-center justify-center">
                            <div className={cn(
                                "p-8 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border group-hover:scale-110 transition-transform duration-500",
                                theme === 'dark' ? "bg-white/10 border-white/20" : "bg-white/40 border-white/40"
                            )}>
                               {getIcon(strategy.icon as any)}
                            </div>
                         </div>
                      </div>
                      <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-indigo-500/20 rounded-full blur-xl animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
         </div>
      </section>

      <section className="space-y-10">
         <div className="flex items-center gap-4 px-2">
            <div className="w-1 bg-rose-500 h-10 rounded-full"></div>
            <div>
              <h3 className={cn(
                "text-3xl font-black italic tracking-tight",
                theme === 'dark' ? "text-slate-100" : "text-slate-900"
              )}>Жиі кездесетін кикілжің жағдайлары</h3>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">Графикалық нұсқаулықтар</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2">
            {CONFLICT_SCENARIOS.map((scenario, idx) => (
              <motion.div 
                key={scenario.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + (idx * 0.1) }}
                className={cn(
                  "p-12 rounded-[4rem] border shadow-2xl flex flex-col group hover:scale-[1.05] transition-all duration-700",
                  theme === 'dark' 
                    ? "bg-[#0a0a0b] border-white/5 text-slate-100" 
                    : `${scenario.color} text-slate-900`
                )}
              >
                <div className={cn(
                    "w-24 h-24 rounded-[2rem] backdrop-blur-3xl flex items-center justify-center mb-8 shadow-xl border group-hover:rotate-[15deg] transition-transform duration-500",
                    theme === 'dark' ? "bg-white/5 border-white/10" : "bg-white/20 border-white/20"
                )}>
                   <div className="scale-[2]">
                     {getIcon(scenario.icon as any)}
                   </div>
                </div>
                
                <h4 className="font-black text-2xl mb-4 leading-tight uppercase tracking-tighter italic">
                  {scenario.title}
                </h4>
                
                <p className="font-bold opacity-80 mb-8 leading-relaxed">
                  {scenario.description}
                </p>
 
                <div className={cn(
                    "mt-auto p-6 backdrop-blur-sm rounded-3xl border transition-colors",
                    theme === 'dark' ? "bg-white/5 border-white/10" : "bg-white/30 border-white/30"
                )}>
                   <div className="flex items-center gap-2 mb-3">
                      <Check className="text-indigo-500" size={16} strokeWidth={3} />
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Тиімді шешім:</p>
                   </div>
                   <p className="text-sm font-black italic tracking-tight">{scenario.solution}</p>
                </div>
              </motion.div>
            ))}
         </div>
      </section>

      <section className="space-y-10">
         <div className="flex items-center gap-4 px-2">
            <div className="w-1 bg-emerald-500 h-10 rounded-full"></div>
            <div>
              <h3 className={cn(
                "text-3xl font-black italic tracking-tight",
                theme === 'dark' ? "text-slate-100" : "text-slate-900"
              )}>Жобаның даму тарихы</h3>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">2 айлық жұмыс нәтижесі</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
            {PROJECT_HISTORY.map((item, idx) => (
              <div key={idx} className={cn(
                  "p-8 rounded-[2.5rem] border relative overflow-hidden group transition-all duration-500",
                  theme === 'dark' ? "bg-white/5 border-white/5 shadow-inner" : "bg-white border-slate-200 shadow-xl"
              )}>
                <div className="absolute top-0 right-0 p-4">
                  <span className="text-[10px] bg-emerald-600/20 text-emerald-500 px-3 py-1 rounded-full font-black uppercase tracking-widest">{item.status}</span>
                </div>
                <p className="text-emerald-500 font-black italic mb-2">{item.month}</p>
                <h4 className={cn(
                    "text-xl font-black mb-4 uppercase tracking-tighter",
                    theme === 'dark' ? "text-white" : "text-slate-900"
                )}>{item.phase}</h4>
                <p className={cn(
                    "text-sm leading-relaxed",
                    theme === 'dark' ? "text-slate-400" : "text-slate-600"
                )}>{item.details}</p>
              </div>
            ))}
         </div>
      </section>

      <section className="space-y-10">
         <div className="flex items-center gap-4 px-2">
            <div className="w-1 bg-amber-500 h-10 rounded-full"></div>
            <div>
              <h3 className={cn(
                "text-3xl font-black italic tracking-tight",
                theme === 'dark' ? "text-slate-100" : "text-slate-900"
              )}>Қосымша мәліметтер</h3>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">Пайдалы кеңестер мен нұсқаулықтар</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
            {PDF_INSIGHTS.map((insight, idx) => (
              <motion.div 
                key={insight.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + (idx * 0.1) }}
                className={cn(
                  "p-10 rounded-[3.5rem] flex flex-col group hover:scale-[1.03] transition-all duration-500 shadow-xl relative overflow-hidden border",
                  theme === 'dark' 
                    ? "bg-[#0a0a0b] border-white/5 text-slate-100" 
                    : `${insight.color} text-slate-900 border-white/5`
                )}
              >
                <div className={cn(
                    "absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700",
                    theme === 'dark' ? "bg-white/5" : "bg-white/40"
                )}></div>
                
                <div className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-sm border transition-transform duration-500 group-hover:rotate-12",
                    theme === 'dark' ? "bg-white/10 border-white/20" : "bg-white/40 border-white/40"
                )}>
                  {getIcon(insight.icon as any)}
                </div>
                
                <h4 className="font-black text-2xl mb-4 leading-tight uppercase tracking-tighter italic">
                  {insight.title}
                </h4>
                
                <p className="font-bold opacity-80 leading-relaxed">
                  {insight.content}
                </p>

                <div className={cn(
                    "mt-8 pt-6 border-t flex items-center justify-between",
                    theme === 'dark' ? "border-white/10" : "border-black/5"
                )}>
                   <div className="w-8 h-1 bg-current opacity-20 rounded-full"></div>
                   <div className="w-2 h-2 bg-current opacity-40 rounded-full"></div>
                </div>
              </motion.div>
            ))}
         </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, icon, color, theme }: { label: string, value: any, icon: React.ReactNode, color: string, theme: 'dark' | 'light' }) {
  const bgStyles = {
    indigo: theme === 'dark' ? 'bg-indigo-900/10 border-indigo-500/10' : 'bg-indigo-50 border-indigo-100',
    amber: theme === 'dark' ? 'bg-amber-900/10 border-amber-500/10' : 'bg-amber-50 border-amber-100',
    rose: theme === 'dark' ? 'bg-rose-900/10 border-rose-500/10' : 'bg-rose-50 border-rose-100',
  };
  return (
    <div className={cn(
      "p-8 rounded-[2rem] border shadow-sm flex items-start justify-between transition-colors duration-500",
      theme === 'dark' ? "bg-black" : "bg-white",
      bgStyles[color as keyof typeof bgStyles] || (theme === 'dark' ? 'border-white/5' : 'border-slate-100')
    )}>
      <div>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">{label}</p>
        <p className={cn(
          "text-3xl font-black tracking-tighter italic",
          theme === 'dark' ? "text-slate-100" : "text-slate-900"
        )}>{value}</p>
      </div>
      <div className={cn(
        "p-4 rounded-2xl shadow-inner",
        theme === 'dark' ? "bg-white/5" : "bg-slate-50",
        color === 'indigo' && "text-indigo-500"
      )}>
        {icon}
      </div>
    </div>
  );
}

function ConflictsListView({ 
  conflicts, 
  isAuthorized, 
  currentUser,
  onUpdateConflict,
  onDeleteConflict,
  onOpenChat,
  theme
}: { 
  conflicts: Conflict[], 
  isAuthorized: boolean,
  currentUser: User | null,
  onUpdateConflict: (c: Conflict) => void,
  onDeleteConflict: (id: string) => void,
  onOpenChat: (c: Conflict) => void,
  theme: 'dark' | 'light'
}) {
  const filtered = isAuthorized 
    ? conflicts 
    : conflicts.filter(c => !c.isAnonymous || c.reporterId === currentUser?.username);
    
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleResponseSubmit = (conflictId: string, response: string) => {
    const conflict = conflicts.find(c => c.id === conflictId);
    if (conflict) {
      onUpdateConflict({
        ...conflict,
        response,
        status: 'In Review'
      });
      
      // Notify user via browser notification
      if (Notification.permission === "granted") {
        new Notification("Кикілжің Guardian", {
          body: `Психолог сіздің "${conflict.title}" өтінішіңізге жауап берді.`,
          icon: "/favicon.ico"
        });
      }
    }
  };

  return (
    <div className="space-y-4">
      {(!isAuthorized && currentUser) && (
        <div className={cn(
          "p-4 border rounded-2xl text-[10px] font-bold flex items-center gap-3 uppercase tracking-widest transition-colors",
          theme === 'dark' ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400" : "bg-emerald-50 border-emerald-100 text-emerald-600"
        )}>
          <BookOpen size={14} /> Жария Кикілжіңдер + Сіздің анонимді өтініштеріңіз көрсетілуде
        </div>
      )}
      {!currentUser && (
        <div className={cn(
          "p-4 border rounded-2xl text-[10px] font-bold flex items-center gap-3 uppercase tracking-widest transition-colors",
          theme === 'dark' ? "bg-rose-950/20 border-rose-900/30 text-rose-400" : "bg-rose-50 border-rose-100 text-rose-600"
        )}>
          <AlertTriangle size={14} /> Тек жария өтініштерді көру үшін жүйеге кіріңіз
        </div>
      )}

      <div className="space-y-4">
        {filtered.map((conflict) => (
          <div key={conflict.id} className={cn(
            "rounded-3xl border overflow-hidden transition-all shadow-sm",
            theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200"
          )}>
            <div 
              onClick={() => setExpandedId(expandedId === conflict.id ? null : conflict.id)}
              className={cn(
                "p-6 cursor-pointer transition-colors",
                theme === 'dark' ? "hover:bg-white/5" : "hover:bg-slate-50"
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {conflict.isAnonymous ? (
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                      theme === 'dark' ? "bg-white/5 text-slate-600" : "bg-slate-100 text-slate-400"
                    )}>
                      <EyeOff size={16} />
                    </div>
                  ) : (
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                      theme === 'dark' ? "bg-indigo-950/20 text-indigo-400 border border-indigo-500/10" : "bg-indigo-50 text-indigo-600"
                    )}>
                      <UserCircle size={20} />
                    </div>
                  )}
                  <div>
                    <h4 className={cn(
                      "text-sm font-bold",
                      theme === 'dark' ? "text-slate-100" : "text-slate-900"
                    )}>{conflict.title}</h4>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight mt-0.5">
                      {conflict.category} {conflict.reporterId === currentUser?.username && <span className="text-emerald-500 ml-2">(Менің өтінішім)</span>}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {isAuthorized && (
                    <button 
                      id={`delete-btn-${conflict.id}`}
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        onDeleteConflict(conflict.id); 
                      }}
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors group/delete relative"
                    >
                      <Trash2 size={16} />
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-rose-600 text-white text-[8px] font-bold px-2 py-1 rounded opacity-0 group-hover/delete:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                        Жою
                      </span>
                    </button>
                  )}
                  <span className="text-[10px] font-bold text-slate-600 hidden sm:block">
                    {new Date(conflict.createdAt).toLocaleDateString()}
                  </span>
                  <PriorityBadge priority={conflict.priority} theme={theme} />
                  <StatusBadge status={conflict.status} theme={theme} />
                  <ChevronRight className={cn("w-5 h-5 text-slate-600 transition-transform", expandedId === conflict.id && "rotate-90")} />
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expandedId === conflict.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6"
                >
                  <div className={cn(
                    "pt-4 border-t space-y-6",
                    theme === 'dark' ? "border-white/5" : "border-slate-100"
                  )}>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Сипаттама</p>
                      <p className={cn(
                        "text-sm leading-relaxed p-4 rounded-2xl border",
                        theme === 'dark' ? "text-slate-300 bg-white/5 border-white/5" : "text-slate-700 bg-slate-50 border-slate-100"
                      )}>{conflict.description}</p>
                    </div>

                    {conflict.response && (
                      <div className="animate-in fade-in slide-in-from-top-2">
                        <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">Психолог жауабы</p>
                        <p className={cn(
                          "text-sm leading-relaxed p-4 rounded-2xl border",
                          theme === 'dark' ? "text-emerald-100 bg-emerald-950/10 border-emerald-500/20" : "text-emerald-800 bg-emerald-50 border-emerald-100"
                        )}>{conflict.response}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-4">
                      {(conflict.response && (currentUser?.username === conflict.reporterId || isAuthorized)) ? (
                        <button 
                          onClick={(e) => { e.stopPropagation(); onOpenChat(conflict); }}
                          className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-slate-950 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/10"
                        >
                          <MessageSquare size={16} /> Психологпен чатты ашу
                        </button>
                      ) : (
                        currentUser?.username === conflict.reporterId && !conflict.response && (
                           <div className={cn(
                             "flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest italic cursor-not-allowed",
                             theme === 'dark' ? "bg-white/5 text-slate-500" : "bg-slate-100 text-slate-400"
                           )}>
                            Чат психолог жауап берген соң ашылады
                          </div>
                        )
                      )}

                      {isAuthorized && (
                        <div className={cn(
                          "w-full space-y-4 pt-4 border-t",
                          theme === 'dark' ? "border-white/5" : "border-slate-100"
                        )}>
                           <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest">Психологтың ресми жауабы</p>
                           <textarea 
                             className={cn(
                               "w-full border rounded-2xl p-4 text-sm outline-none focus:border-emerald-500 transition-all font-medium",
                               theme === 'dark' ? "bg-white/5 border-white/10 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-900"
                             )}
                             placeholder={conflict.response ? "Жауапты жаңарту..." : "Жауап жазыңыз..."}
                             defaultValue={conflict.response}
                             rows={4}
                           />
                           <button 
                             onClick={(e) => {
                               const textarea = (e.currentTarget.previousSibling as HTMLTextAreaElement);
                               handleResponseSubmit(conflict.id, textarea.value);
                             }}
                             className="px-6 py-3 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 transition-colors shadow-xl shadow-emerald-500/10"
                           >
                             Жауапты жіберу
                           </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className={cn(
            "p-16 text-center text-sm font-bold italic rounded-[2.5rem] border",
            theme === 'dark' ? "bg-white/5 border-white/5 text-slate-600" : "bg-white border-slate-100 text-slate-400"
          )}>
            Өтініштер табылған жоқ.
          </div>
        )}
      </div>
    </div>
  );
}

function RegisterConflictView({ onComplete, theme }: { onComplete: (conflict: Conflict) => void, theme: 'dark' | 'light' }) {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Workplace Culture' as ConflictCategory,
    priority: 'Medium' as Priority,
    description: '',
    isAnonymous: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newConflict: Conflict = {
      id: Math.random().toString(36).substr(2, 9),
      title: formData.title,
      category: formData.category,
      priority: formData.priority,
      status: 'Pending',
      isAnonymous: formData.isAnonymous,
      reporterId: 'user-1', // Will be overridden in parent
      description: formData.description,
      createdAt: new Date().toISOString(),
      riskLevel: Math.floor(Math.random() * 50) + 10,
    };
    onComplete(newConflict);
  };

  return (
    <div className={cn(
      "max-w-2xl mx-auto p-12 rounded-[3rem] border transition-colors shadow-2xl relative overflow-hidden",
      theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-100 shadow-xl"
    )}>
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl -mr-24 -mt-24"></div>
      
      <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
        <div className="mb-10">
          <h2 className={cn("text-3xl font-black mb-2 italic tracking-tight", theme === 'dark' ? "text-slate-100" : "text-slate-900")}>Даулы жағдайды тіркеу</h2>
          <p className="text-slate-500 text-sm font-medium">Жағдайды сипаттаңыз, біз оны шешуге көмектесеміз.</p>
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Өтініш атауы</label>
          <input 
            type="text" 
            required
            className={cn(
              "w-full px-6 py-5 rounded-2xl border transition-all outline-none font-bold",
              theme === 'dark' ? "bg-white/5 border-white/5 text-slate-100 placeholder:text-slate-600" : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
            )}
            placeholder="Мәселенің қысқаша түйіні..."
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Мәселе тараптары</label>
            <select 
              className={cn(
                "w-full px-6 py-5 rounded-2xl border outline-none font-bold appearance-none transition-all",
                theme === 'dark' ? "bg-white/5 border-white/5 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value as ConflictCategory})}
            >
              <option value="Pedagogue-Pedagogue">Педагогтар арасындағы</option>
              <option value="Teacher-Student">Мұғалім мен оқушы</option>
              <option value="Teacher-Parent">Мұғалім мен ата-ана</option>
              <option value="Professional Ethics">Кәсіби этика</option>
              <option value="Administrative">Әкімшілік мәселелер</option>
              <option value="Other">Басқа</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Маңыздылығы</label>
            <select 
              className={cn(
                "w-full px-6 py-5 rounded-2xl border outline-none font-bold appearance-none transition-all",
                theme === 'dark' ? "bg-white/5 border-white/5 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
              value={formData.priority}
              onChange={e => setFormData({...formData, priority: e.target.value as Priority})}
            >
              <option value="Low">Төмен (Кеңес қажет)</option>
              <option value="Medium">Орташа (Дау туындады)</option>
              <option value="High">Жоғары (Шұғыл шешім)</option>
              <option value="Critical">Өте жоғары (Этикалық бұзылу)</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Сипаттамасы</label>
          <textarea 
            rows={5}
            required
            className={cn(
              "w-full px-6 py-5 rounded-2xl border transition-all outline-none resize-none font-medium leading-relaxed",
              theme === 'dark' ? "bg-white/5 border-white/5 text-slate-100 placeholder:text-slate-600" : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400"
            )}
            placeholder="Жағдайды толық сипаттаңыз..."
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
          ></textarea>
        </div>

        <div className={cn(
          "flex items-center justify-between p-6 rounded-3xl border transition-colors",
          theme === 'dark' ? "bg-white/5 border-white/5 text-slate-100" : "bg-slate-50 border-slate-200"
        )}>
          <div className="flex items-center gap-4">
            <EyeOff className="text-indigo-500" />
            <div>
              <p className="text-sm font-black tracking-tight font-sans">Анонимді өтініш</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">Анонимділік сақталады</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setFormData({...formData, isAnonymous: !formData.isAnonymous})}
            className={cn(
              "w-14 h-7 rounded-full transition-all relative outline-none ring-offset-2 ring-indigo-500 focus:ring-2",
              formData.isAnonymous ? "bg-indigo-600 shadow-lg shadow-indigo-900/30" : "bg-slate-700"
            )}
          >
            <div className={cn(
              "absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300",
              formData.isAnonymous ? "left-8" : "left-1"
            )}></div>
          </button>
        </div>

        <div className={cn(
          "border-2 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center text-slate-500 hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all group cursor-pointer",
          theme === 'dark' ? "border-white/5 group-hover:text-indigo-400" : "border-slate-200"
        )}>
          <Upload size={32} className="mb-4 group-hover:text-indigo-500 transition-colors" />
          <p className="text-sm font-black uppercase tracking-widest group-hover:text-indigo-400 transition-colors">Файлдарды жүктеу</p>
          <p className="text-[10px] font-bold mt-2">Скриншоттар немесе хаттамалар</p>
        </div>

        <button 
          type="submit"
          className="w-full bg-indigo-600 text-white font-black py-5 rounded-[1.5rem] hover:bg-indigo-500 shadow-2xl shadow-indigo-900/30 transition-all active:scale-[0.98] uppercase tracking-[0.2em] italic"
        >
          Өтінішті жіберу
        </button>
      </form>
    </div>
  );
}

function AIAnalyticsView({ theme }: { theme: 'dark' | 'light' }) {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: (process.env as any).GEMINI_API_KEY });
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: "Сіз тәжірибелі мектеп психологы және медиаторсыз. Сіздің мақсатыңыз — педагогтарға мектептегі кикілжіңдерді шешуге көмектесу. Жауаптарыңызды тек қазақ тілінде, сыпайы, кәсіби және практикалық кеңестермен беріңіз. Токсиктікке жол бермеңіз.",
        }
      });
      setResponse(result.text || "Кешіріңіз, жауап алу кезінде қате кетті.");
    } catch (err) {
      console.error(err);
      setResponse("Жүйеге қосылу мүмкін болмады. API кілтін тексеріңіз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className={cn(
        "p-8 lg:p-12 rounded-[3.5rem] shadow-2xl overflow-hidden relative border transition-colors",
        theme === 'dark' ? "bg-black border-white/5" : "bg-indigo-800 border-indigo-500/20 text-white"
      )}>
        <BrainCircuit className="absolute -right-12 -bottom-12 w-80 h-80 opacity-10 rotate-12" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-500/20 backdrop-blur-xl rounded-full border border-indigo-500/30 mb-8">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">Педагогикалық AI Кеңесші v1.0</span>
          </div>
          <h2 className={cn("text-4xl font-black mb-4 italic tracking-tighter decoration-indigo-500 decoration-4 underline-offset-4", theme === 'dark' ? "text-white" : "text-white")}>Ақылды кеңесші</h2>
          <p className={cn("mb-10 leading-relaxed font-medium", theme === 'dark' ? "text-slate-400" : "text-indigo-100/80")}>
            Мектептегі кез келген жағдайды сипаттаңыз, біздің AI сізге медиация және психология тұрғысынан ең тиімді шешімді ұсынады.
          </p>

          <form onSubmit={handleConsult} className="relative group">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Жағдайды сипаттаңыз... (Мыс: Әріптесім менің жұмысымды оқушылар алдында сынға алды)"
              className={cn(
                "w-full border rounded-[2rem] px-8 py-6 pr-20 placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all min-h-[120px] resize-none",
                theme === 'dark' ? "bg-white/5 border-white/10 text-indigo-100" : "bg-slate-950/40 text-white backdrop-blur-3xl border-white/10"
              )}
            />
            <button 
              type="submit"
              disabled={loading}
              className="absolute bottom-4 right-4 p-4 bg-indigo-500 text-slate-950 rounded-2xl hover:bg-indigo-400 disabled:opacity-50 transition-all shadow-xl shadow-indigo-500/20"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
            </button>
          </form>
        </div>
      </div>

      <AnimatePresence>
        {response && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "border p-8 rounded-[3rem] shadow-sm relative overflow-hidden transition-colors",
              theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-indigo-500/10"
            )}
          >
             <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <BrainCircuit size={24} />
                </div>
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">AI Ұсынысы:</p>
                  <div className={cn("leading-relaxed font-medium text-lg whitespace-pre-wrap", theme === 'dark' ? "text-slate-200" : "text-slate-800")}>
                    {response}
                  </div>
                </div>
             </div>
             <button 
               onClick={() => setResponse('')}
               className="absolute top-6 right-6 p-2 text-slate-600 hover:text-white transition-colors"
             >
               <X size={20} />
             </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn(
        "p-8 rounded-[2.5rem] text-center border transition-colors",
        theme === 'dark' ? "bg-white/5 border-white/5" : "bg-indigo-950/10 border-indigo-500/5 text-slate-900 shadow-sm"
      )}>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">AI Кеңесші — бұл қосымша көмекші құрал. Шешім қабылдар алдында мектеп әкімшілігімен ақылдасыңыз.</p>
      </div>
    </div>
  );
}

function PriorityBadge({ priority, theme }: { priority: Priority, theme?: 'dark' | 'light' }) {
  const styles = {
    Low: theme === 'light' ? 'bg-indigo-100 text-indigo-600' : 'bg-indigo-900/40 text-indigo-400',
    Medium: theme === 'light' ? 'bg-indigo-200 text-indigo-700' : 'bg-indigo-900/40 text-indigo-300',
    High: theme === 'light' ? 'bg-amber-100 text-amber-600' : 'bg-amber-900/40 text-amber-400',
    Critical: theme === 'light' ? 'bg-rose-100 text-rose-600' : 'bg-rose-900/40 text-rose-400 ripple',
  };
  const labels: Record<Priority, string> = {
    Low: 'Төмен',
    Medium: 'Орташа',
    High: 'Жоғары',
    Critical: 'Шұғыл'
  };
  return <span className={cn("px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-[0.15em]", styles[priority])}>{labels[priority]}</span>;
}

function StatusBadge({ status, theme }: { status: Status, theme?: 'dark' | 'light' }) {
  const styles = {
    Pending: theme === 'light' ? 'bg-slate-100 text-slate-500 border border-slate-200' : 'bg-black/40 text-slate-500 border border-white/5',
    'In Review': theme === 'light' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/10',
    Mediation: theme === 'light' ? 'bg-teal-50 text-teal-600 border border-teal-100' : 'bg-teal-950/30 text-teal-400 border border-teal-500/10',
    Resolved: theme === 'light' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/20',
    Closed: theme === 'light' ? 'bg-slate-200 text-slate-600 border border-slate-300' : 'bg-black/60 text-slate-600 border border-white/5 font-normal',
  };

  const statusLabels: Record<Status, string> = {
    Pending: 'Күтуде',
    'In Review': 'Қаралуда',
    Mediation: 'Медиация',
    Resolved: 'Шешілді',
    Closed: 'Жабылды'
  };

  return (
    <div className={cn("px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2", styles[status])}>
      {status === 'Resolved' && <CheckCircle2 size={12} />}
      {status === 'Pending' && <Clock size={12} />}
      {statusLabels[status]}
    </div>
  );
}

function StatsReportsView({ conflicts, theme, chartData }: { conflicts: Conflict[], theme: 'dark' | 'light', chartData: any[] }) {
  const reports = [
    { title: 'Айлық есеп', description: 'Соңғы 30 күндегі кикілжіңдер динамикасы', icon: <Calendar className="text-indigo-500" />, count: conflicts.length },
    { title: 'Этикалық мониторинг', description: 'Кәсіби этика нормаларының сақталуы', icon: <ShieldCheck className="text-emerald-500" />, count: conflicts.filter(c => c.category === 'Professional Ethics').length },
    { title: 'Тәуекелдер картасы', description: 'Жоғары қауіпті аймақтарды анықтау', icon: <AlertTriangle className="text-rose-500" />, count: conflicts.filter(c => c.riskLevel > 70).length },
  ];

  return (
    <div className="space-y-10">
      <div className={cn(
        "p-10 lg:p-14 rounded-[4rem] text-white shadow-2xl relative overflow-hidden transition-all duration-700 border border-white/10",
        theme === 'dark' ? "bg-[#0a0a0b]" : "bg-indigo-600"
      )}>
        <BarChart3 className="absolute -right-12 -bottom-12 w-80 h-80 opacity-10 rotate-12" />
        <div className="relative z-10">
           <h2 className="text-4xl lg:text-6xl font-black italic tracking-tighter mb-6 leading-none">Статистикалық <br/> есептер</h2>
           <p className="text-lg opacity-80 max-w-xl font-medium leading-relaxed">
             Платформадағы барлық деректердің кешенді талдауы. Мектептегі психологиялық ахуалды жақсартуға арналған нақты көрсеткіштер.
           </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {reports.map((report, idx) => (
          <div key={idx} className={cn(
            "p-8 rounded-[3rem] border transition-all duration-500 flex flex-col items-center text-center group",
            theme === 'dark' ? "bg-black/40 border-white/5 hover:bg-white/5 hover:border-white/10" : "bg-white border-slate-200 shadow-sm hover:shadow-xl"
          )}>
            <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-500">
               {report.icon}
            </div>
            <h4 className={cn("text-xl font-black italic tracking-tight mb-2 uppercase", theme === 'dark' ? "text-slate-100" : "text-slate-900")}>{report.title}</h4>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed px-4">{report.description}</p>
            <div className={cn("mt-auto w-full py-4 rounded-2xl text-2xl font-black italic", theme === 'dark' ? "bg-white/5 text-indigo-400" : "bg-slate-50 text-indigo-600")}>
               {report.count}
            </div>
          </div>
        ))}
      </div>

      <div className={cn(
        "p-8 lg:p-12 rounded-[4rem] border transition-all duration-500",
        theme === 'dark' ? "bg-[#0a0a0b] border-white/5" : "bg-white border-slate-200 shadow-xl"
      )}>
        <h3 className={cn("text-sm font-black uppercase tracking-[0.3em] mb-12 opacity-40", theme === 'dark' ? "text-slate-100" : "text-slate-900")}>Цифрлық талдау</h3>
        <div className="h-80 w-full">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={chartData}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? "#1e293b" : "#e2e8f0"} />
               <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontWeight: 600 }} />
               <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: theme === 'dark' ? '#64748b' : '#94a3b8' }} />
               <Tooltip 
                 cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f8fafc', opacity: 0.4 }}
                 contentStyle={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', borderRadius: '16px', border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0', color: theme === 'dark' ? '#f1f5f9' : '#0f172a' }}
               />
               <Bar dataKey="value" fill="#6366f1" radius={[12, 12, 0, 0]} barSize={60} />
             </BarChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
