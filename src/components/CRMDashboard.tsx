import React, { useState, useMemo, FormEvent } from 'react';
import { motion } from 'motion/react';
import { 
  Users, CreditCard, Clock, Search, ShieldAlert, Plus, Edit3, Trash2, 
  Check, Play, ArrowUpRight, TrendingUp, Filter, RefreshCw
} from 'lucide-react';
import { User, UserStatus } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';

interface CRMDashboardProps {
  userStatus: UserStatus;
  setUserStatus: (status: UserStatus) => void;
  currentDay: number;
  setCurrentDay: (day: number) => void;
}

// Initial mock database of users in Antonina's course
const initialUsers: User[] = [
  { id: '1', telegramId: '621401924', username: '@olena_koval', status: 'vip', joinDate: '2026-06-25', currentDay: 7, lastActive: 'Сьогодні, 14:22' },
  { id: '2', telegramId: '784012541', username: '@mariya_shvets', status: 'support', joinDate: '2026-06-28', currentDay: 4, lastActive: 'Сьогодні, 15:10' },
  { id: '3', telegramId: '982144211', username: '@kateryna_p', status: 'base', joinDate: '2026-07-01', currentDay: 2, lastActive: 'Вчора, 21:05' },
  { id: '4', telegramId: '412054211', username: '@tetiana_b', status: 'free', joinDate: '2026-07-02', currentDay: 1, lastActive: 'Сьогодні, 15:58' },
  { id: '5', telegramId: '542104921', username: '@iryna_melnyk', status: 'free', joinDate: '2026-06-30', currentDay: 1, lastActive: '3 дні тому' },
  { id: '6', telegramId: '321045922', username: '@natalia_k', status: 'base', joinDate: '2026-06-29', currentDay: 3, lastActive: 'Вчора, 09:30' },
  { id: '7', telegramId: '891045211', username: '@svitlana_r', status: 'support', joinDate: '2026-06-24', currentDay: 8, lastActive: 'Сьогодні, 11:15' }
];

export default function CRMDashboard({
  userStatus,
  setUserStatus,
  currentDay,
  setCurrentDay
}: CRMDashboardProps) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newTelegramId, setNewTelegramId] = useState('');
  const [newStatus, setNewStatus] = useState<UserStatus>('free');

  // Cron automation logs simulation
  const [cronLogs, setCronLogs] = useState<string[]>([
    "[09:00:00] ⏳ Запуск щоденного планувальника розсилок (course_broadcast)...",
    "[09:00:02] ✅ Надіслано День 7 для @olena_koval (Пакет VIP). Встановлено наступний день: 8",
    "[09:00:03] ✅ Надіслано День 4 для @mariya_shvets (Пакет Супровід). Встановлено наступний день: 5",
    "[09:00:04] ✅ Надіслано День 2 для @kateryna_p (Пакет Базовий). Встановлено наступний день: 3",
    "[09:00:05] ✅ Надіслано День 3 для @natalia_k (Пакет Базовий). Встановлено наступний день: 4",
    "[09:00:06] ℹ️ Користувачів @tetiana_b, @iryna_melnyk пропущено (Статус: FREE/Безкоштовно). Надіслано нагадування про оплату.",
    "[09:00:07] 🎉 Щоденна розсилка успішно завершена. Оброблено 4 активних студентів."
  ]);

  const triggerCronSimulation = () => {
    const time = new Date().toLocaleTimeString();
    const newLogs = [
      `[${time}] ⏳ Початок ручного тестування розсилки занять для оплачених студентів...`,
      ...users.map(u => {
        if (u.status !== 'free') {
          if (u.currentDay < 8) {
            return `[${time}] ✅ [День ${u.currentDay}] надіслано користувачу ${u.username}. Наступний крок: День ${u.currentDay + 1}`;
          } else {
            return `[${time}] 🎓 Користувач ${u.username} вже повністю пройшов практикум (День 8)`;
          }
        } else {
          return `[${time}] 🔒 Користувач ${u.username} має безкоштовний статус. Надіслано оффер з вибором тарифу.`;
        }
      }),
      `[${time}] 🚀 Процес симуляції розсилки завершено успішно!`
    ];
    setCronLogs(prev => [...newLogs, ...prev.slice(0, 10)]);

    // Update active user states in our list
    setUsers(prev => prev.map(u => {
      if (u.status !== 'free' && u.currentDay < 8) {
        return { ...u, currentDay: u.currentDay + 1, lastActive: 'Сьогодні, щойно' };
      }
      return u;
    }));
  };

  const handleAddUser = (e: FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newTelegramId.trim()) return;

    const newUser: User = {
      id: Date.now().toString(),
      telegramId: newTelegramId.trim(),
      username: newUsername.trim().startsWith('@') ? newUsername.trim() : `@${newUsername.trim()}`,
      status: newStatus,
      joinDate: new Date().toISOString().split('T')[0],
      currentDay: 1,
      lastActive: 'Сьогодні, щойно'
    };

    setUsers(prev => [newUser, ...prev]);
    setNewUsername('');
    setNewTelegramId('');
    setNewStatus('free');
    setShowAddModal(false);
  };

  const handleDeleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const toggleUserStatus = (id: string, currentStatus: UserStatus) => {
    const statusSequence: UserStatus[] = ['free', 'base', 'support', 'vip'];
    const currIdx = statusSequence.indexOf(currentStatus);
    const nextStatus = statusSequence[(currIdx + 1) % statusSequence.length];
    
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        return { ...u, status: nextStatus, lastActive: 'Сьогодні, щойно' };
      }
      return u;
    }));
  };

  const incrementUserDay = (id: string, currentDayNum: number) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const nextDay = currentDayNum >= 8 ? 1 : currentDayNum + 1;
        return { ...u, currentDay: nextDay, lastActive: 'Сьогодні, щойно' };
      }
      return u;
    }));
  };

  // Recharts conversions over time
  const packageData = useMemo(() => {
    const counts = { free: 0, base: 0, support: 0, vip: 0 };
    users.forEach(u => {
      counts[u.status] = (counts[u.status] || 0) + 1;
    });

    return [
      { name: 'Free', value: counts.free, color: '#f43f5e' },
      { name: 'Base (20€)', value: counts.base, color: '#f59e0b' },
      { name: 'Support (125€)', value: counts.support, color: '#06b6d4' },
      { name: 'VIP (400€)', value: counts.vip, color: '#a855f7' }
    ];
  }, [users]);

  const salesRevenue = useMemo(() => {
    let total = 0;
    users.forEach(u => {
      if (u.status === 'base') total += 20;
      if (u.status === 'support') total += 125;
      if (u.status === 'vip') total += 400;
    });
    return total;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            u.telegramId.includes(searchQuery);
      const matchesFilter = statusFilter === 'all' || u.status === statusFilter;
      return matchesSearch && matchesFilter;
    });
  }, [users, searchQuery, statusFilter]);

  return (
    <div id="crm-dashboard-root" className="space-y-6 overflow-y-auto max-h-[calc(100vh-140px)] pr-2">
      
      {/* Top statistics widgets */}
      <div id="crm-stats-grid" className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Загальна виручка</span>
            <span className="text-2xl font-bold font-display text-white mt-1">{salesRevenue} €</span>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18% за поточний запуск</span>
            </div>
          </div>
          <div className="w-11 h-11 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center border border-emerald-500/20">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Охоплення лідів</span>
            <span className="text-2xl font-bold font-display text-white mt-1">{users.length} користувачів</span>
            <span className="text-[10px] text-slate-500 block mt-1">З них активних у боті: 100%</span>
          </div>
          <div className="w-11 h-11 bg-sky-500/10 text-sky-400 rounded-lg flex items-center justify-center border border-sky-500/20">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Конверсія продажів</span>
            <span className="text-2xl font-bold font-display text-white mt-1">
              {((users.filter(u => u.status !== 'free').length / users.length) * 100).toFixed(0)}%
            </span>
            <span className="text-[10px] text-amber-400 font-semibold block mt-1">Студентів курсу: {users.filter(u => u.status !== 'free').length}</span>
          </div>
          <div className="w-11 h-11 bg-amber-500/10 text-amber-400 rounded-lg flex items-center justify-center border border-amber-500/20">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Поточний етап курсу</span>
            <span className="text-2xl font-bold font-display text-white mt-1">День {currentDay}/8</span>
            <span className="text-[10px] text-purple-400 font-semibold block mt-1">Захист контенту: АКТИВОВАНО</span>
          </div>
          <div className="w-11 h-11 bg-purple-500/10 text-purple-400 rounded-lg flex items-center justify-center border border-purple-500/20">
            <Clock className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main CRM Workspace (Database and Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User database table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display font-semibold text-base text-white">Реєстр користувачів (Supabase Mock)</h3>
              <p className="text-xs text-slate-400">Перевірка статусів підписки та керування прогресом занять.</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-sky-500 hover:bg-sky-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all self-start"
            >
              <Plus className="w-4 h-4" />
              Додати користувача
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Пошук за юзернеймом чи Telegram ID..."
                className="w-full bg-slate-950 text-xs text-slate-300 rounded-lg pl-9 pr-4 py-2 border border-slate-800 focus:outline-none focus:border-slate-755 font-sans"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 text-xs text-slate-300 rounded-lg px-3 py-2 border border-slate-800 focus:outline-none focus:border-slate-700"
              >
                <option value="all">Усі статуси</option>
                <option value="free">Безкоштовні (Free)</option>
                <option value="base">Базовий (20€)</option>
                <option value="support">Супровід (125€)</option>
                <option value="vip">VIP (400€)</option>
              </select>
            </div>
          </div>

          {/* Database Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3 rounded-l-lg">Користувач / TG ID</th>
                  <th className="p-3">Дата реєстрації</th>
                  <th className="p-3">Статус доступу</th>
                  <th className="p-3">Прогрес курсу</th>
                  <th className="p-3 text-right rounded-r-lg font-semibold">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-500 italic">Користувачів не знайдено за фільтрами</td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="p-3 font-medium">
                        <div className="text-white font-mono">{u.username}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">ID: {u.telegramId}</div>
                      </td>
                      <td className="p-3 text-slate-400">{u.joinDate}</td>
                      <td className="p-3">
                        <button
                          onClick={() => toggleUserStatus(u.id, u.status)}
                          className={`px-2 py-1 rounded-full text-[10px] font-semibold transition-all border ${
                            u.status === 'free' 
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                              : u.status === 'base' 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                              : u.status === 'support' 
                              ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                              : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}
                        >
                          {u.status.toUpperCase()}
                        </button>
                      </td>
                      <td className="p-3">
                        {u.status === 'free' ? (
                          <span className="text-slate-500 italic">Закрито (Free)</span>
                        ) : (
                          <button
                            onClick={() => incrementUserDay(u.id, u.currentDay)}
                            className="text-slate-300 font-semibold bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded border border-slate-700 transition-all flex items-center gap-1"
                          >
                            <span>День {u.currentDay}</span>
                            <span className="text-[9px] text-slate-500">→</span>
                          </button>
                        )}
                      </td>
                      <td className="p-3 text-right space-x-1.5">
                        <button 
                          onClick={() => {
                            if (u.id === '4') { // simulate live user in simulator
                              setUserStatus(u.status);
                              setCurrentDay(u.currentDay);
                            } else {
                              alert(`Юзер ${u.username} обраний для симулятора! Перейдіть на вкладку Симулятор.`);
                              setUserStatus(u.status);
                              setCurrentDay(u.currentDay);
                            }
                          }}
                          className="text-sky-400 hover:text-sky-300 transition-all"
                          title="Тестувати в симуляторі"
                        >
                          Симулювати
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-rose-400 hover:text-rose-300 transition-all"
                          title="Видалити"
                        >
                          Видалити
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Analytics charts panel */}
        <div className="space-y-6">
          
          {/* Pie Chart of subscriptions */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="font-display font-semibold text-base text-white">Тарифи учасників</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={packageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {packageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff', fontSize: 11 }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-850">
              {packageData.map((p, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="truncate">{p.name}: {p.value} чол.</span>
                </div>
              ))}
            </div>
          </div>

          {/* APScheduler Background Task Monitoring */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
                <h3 className="font-display font-semibold text-base text-white">Робота планувальника</h3>
              </div>
              <button 
                onClick={triggerCronSimulation}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] px-2 py-1 rounded border border-slate-700 transition-all font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Запустити розсилку
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Симуляція роботи <b>APScheduler</b> для щоденного надсилання занять о 09:00 (Kyiv Time).
            </p>

            <div className="bg-slate-950 rounded-xl p-3 border border-slate-850 h-36 overflow-y-auto font-mono text-[9px] text-slate-300 space-y-2">
              {cronLogs.map((log, idx) => {
                let colorClass = 'text-slate-400';
                if (log.includes('✅')) colorClass = 'text-emerald-400';
                if (log.includes('⏳') || log.includes('Планувальник')) colorClass = 'text-amber-400';
                if (log.includes('🎓')) colorClass = 'text-sky-400';
                if (log.includes('🔒')) colorClass = 'text-rose-400';
                return (
                  <div key={idx} className={colorClass}>
                    {log}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Add User Modal Simulation */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="border-b border-slate-800 pb-3">
              <h4 className="font-display font-bold text-white text-base">Додати нового користувача</h4>
              <p className="text-xs text-slate-400">Створіть запис у системі для тестування.</p>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Юзернейм в Telegram</label>
                <input 
                  type="text" 
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="@username"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Telegram User ID</label>
                <input 
                  type="text" 
                  value={newTelegramId}
                  onChange={(e) => setNewTelegramId(e.target.value)}
                  placeholder="напр. 542019482"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Тарифний статус доступу</label>
                <select 
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as UserStatus)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="free">Безкоштовний (Free)</option>
                  <option value="base">Базовий (Base)</option>
                  <option value="support">Супровід (Support)</option>
                  <option value="vip">VIP Супровід</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-xs font-semibold transition-all"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2 rounded-lg text-xs font-semibold transition-all"
                >
                  Зберегти
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
