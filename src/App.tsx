/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User, Customer, Lead, Deal, CRMTask, Note, Activity } from './types';
import {
  initializeCRM,
  getCustomers,
  getLeads,
  getDeals,
  getTasks,
  getNotes,
  getActivities,
  getCurrentUser,
  saveCurrentUser,
  getTheme,
  saveTheme,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  addLead,
  updateLead,
  deleteLead,
  convertLead,
  addDeal,
  updateDeal,
  deleteDeal,
  addTask,
  updateTask,
  deleteTask,
  addNote,
  deleteNote
} from './utils/storage';

import { AuthScreens } from './components/AuthScreens';
import { DashboardScreen } from './components/DashboardScreen';
import { CustomersScreen } from './components/CustomersScreen';
import { LeadsScreen } from './components/LeadsScreen';
import { DealsScreen } from './components/DealsScreen';
import { TasksScreen } from './components/TasksScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ThemeToggle } from './components/ThemeToggle';

import {
  Layers,
  LayoutDashboard,
  Users,
  Target,
  Rocket,
  CheckSquare,
  UserCircle,
  Menu,
  X,
  LogOut,
  ChevronRight
} from 'lucide-react';

export default function App() {
  // Database live arrays state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  // Navigation / UI Mode
  const [activeTab, setActiveTab] = useState<string>('Dashboard');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Initialize and load
  useEffect(() => {
    initializeCRM();
    reloadDatabase();

    const theme = getTheme();
    setIsDark(theme === 'dark');
    applyThemeClass(theme === 'dark');
  }, []);

  const reloadDatabase = () => {
    setCurrentUser(getCurrentUser());
    setCustomers(getCustomers());
    setLeads(getLeads());
    setDeals(getDeals());
    setTasks(getTasks());
    setNotes(getNotes());
    setActivities(getActivities());
  };

  const applyThemeClass = (dark: boolean) => {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleToggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    saveTheme(nextDark ? 'dark' : 'light');
    applyThemeClass(nextDark);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setActiveTab('Dashboard');
    reloadDatabase();
  };

  const handleLogout = () => {
    saveCurrentUser(null);
    setCurrentUser(null);
    reloadDatabase();
  };

  const handleSwitchUser = (user: User) => {
    saveCurrentUser(user);
    setCurrentUser(user);
    reloadDatabase();
  };

  // Explicit wrappers for CRUD actions to guarantee compile safety
  const handleAddCustomer = (cust: Omit<Customer, 'id' | 'created_at'>) => {
    addCustomer(cust, authorName);
    reloadDatabase();
  };
  const handleUpdateCustomer = (id: string, updates: Partial<Customer>) => {
    updateCustomer(id, updates, authorName);
    reloadDatabase();
  };
  const handleDeleteCustomer = (id: string) => {
    deleteCustomer(id, authorName);
    reloadDatabase();
  };

  const handleAddLead = (lead: Omit<Lead, 'id' | 'created_at'>) => {
    addLead(lead, authorName);
    reloadDatabase();
  };
  const handleUpdateLead = (id: string, updates: Partial<Lead>) => {
    updateLead(id, updates, authorName);
    reloadDatabase();
  };
  const handleDeleteLead = (id: string) => {
    deleteLead(id, authorName);
    reloadDatabase();
  };

  const handleAddDeal = (deal: Omit<Deal, 'id' | 'created_at'>) => {
    addDeal(deal, authorName);
    reloadDatabase();
  };
  const handleUpdateDeal = (id: string, updates: Partial<Deal>) => {
    updateDeal(id, updates, authorName);
    reloadDatabase();
  };
  const handleDeleteDeal = (id: string) => {
    deleteDeal(id, authorName);
    reloadDatabase();
  };

  const handleAddTask = (task: Omit<CRMTask, 'id' | 'created_at'>) => {
    addTask(task, authorName);
    reloadDatabase();
  };
  const handleUpdateTask = (id: string, updates: Partial<CRMTask>) => {
    updateTask(id, updates, authorName);
    reloadDatabase();
  };
  const handleDeleteTask = (id: string) => {
    deleteTask(id, authorName);
    reloadDatabase();
  };

  const handleAddNote = (entity_type: 'customer' | 'lead' | 'deal', entity_id: string, text: string) => {
    addNote(entity_type, entity_id, text, authorName);
    reloadDatabase();
  };
  const handleDeleteNote = (id: string) => {
    deleteNote(id, authorName);
    reloadDatabase();
  };

  const handleLeadConversion = (leadId: string, dealTitle: string, dealAmount: number, expectedCloseDate: string) => {
    convertLead(leadId, dealTitle, dealAmount, expectedCloseDate, authorName);
    reloadDatabase();
  };

  // Safe checks before render
  const authorName = currentUser?.name || 'System';

  // Sidebar Menu Items
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Customers', icon: Users, count: customers.length },
    { name: 'Leads', icon: Target, count: leads.filter(l => l.status !== 'Qualified' && l.status !== 'Lost').length },
    { name: 'Deals', icon: Rocket, count: deals.filter(d => d.stage !== 'Won' && d.stage !== 'Lost').length },
    { name: 'Tasks', icon: CheckSquare, count: tasks.filter(t => t.status !== 'Completed').length },
    { name: 'Profile', icon: UserCircle }
  ];

  // Auth Guard Screen Check
  if (!currentUser) {
    return <AuthScreens onLoginSuccess={handleLoginSuccess} isDark={isDark} />;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row transition-colors font-sans antialiased">
      {/* 1. SIDEBAR NAVIGATION */}
      <aside 
        id="crm-sidebar" 
        className="w-full md:w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shrink-0 z-40 md:sticky md:top-0 md:h-screen"
      >
        {/* Sidebar Header */}
        <div>
          <div className="p-5 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900/40">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 bg-indigo-600 text-white rounded-lg flex items-center justify-center shadow-md shadow-indigo-600/20">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-tight text-zinc-950 dark:text-white">Apex CRM</h1>
                <span className="text-[10px] text-zinc-400 font-medium">Workspace MVP</span>
              </div>
            </div>

            {/* Mobile burger button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation Links list */}
          <nav className={`p-4 space-y-1.5 md:block ${mobileMenuOpen ? 'block' : 'hidden'}`} id="sidebar-navigation">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  id={`nav-item-${item.name}`}
                  onClick={() => {
                    setActiveTab(item.name);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-l-2 border-indigo-600 pl-2.5 shadow-xs'
                      : 'text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer block */}
        <div className={`p-4 border-t border-zinc-100 dark:border-zinc-850 md:block ${mobileMenuOpen ? 'block' : 'hidden'}`} id="sidebar-footer">
          {/* Active User mini card */}
          <div className="flex items-center gap-3 p-2 bg-zinc-50 dark:bg-zinc-850 rounded-xl mb-4.5">
            <img
              src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-zinc-950 dark:text-white truncate">{currentUser.name}</h4>
              <span className="block text-[9px] text-indigo-600 dark:text-indigo-400 font-bold tracking-tight uppercase">{currentUser.role}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-1.5">
            <ThemeToggle isDark={isDark} onToggle={handleToggleTheme} />
            <button
              onClick={handleLogout}
              className="p-1 px-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-lg text-[10px] font-bold tracking-wider flex items-center gap-1 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. CHOSEN DETAIL CANVAS AREA */}
      <main className="flex-1 min-w-0 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6" id="dashboard-content-frame">
          {activeTab === 'Dashboard' && (
            <DashboardScreen
              customers={customers}
              leads={leads}
              deals={deals}
              activities={activities}
              isDark={isDark}
              onNavigate={tabName => setActiveTab(tabName)}
            />
          )}

          {activeTab === 'Customers' && (
            <CustomersScreen
              customers={customers}
              deals={deals}
              activities={activities}
              notes={notes}
              userRole={currentUser.role}
              userName={currentUser.name}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'Leads' && (
            <LeadsScreen
              leads={leads}
              notes={notes}
              userRole={currentUser.role}
              userName={currentUser.name}
              onAddLead={handleAddLead}
              onUpdateLead={handleUpdateLead}
              onDeleteLead={handleDeleteLead}
              onConvertLead={handleLeadConversion}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'Deals' && (
            <DealsScreen
              deals={deals}
              customers={customers}
              notes={notes}
              userRole={currentUser.role}
              userName={currentUser.name}
              onAddDeal={handleAddDeal}
              onUpdateDeal={handleUpdateDeal}
              onDeleteDeal={handleDeleteDeal}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'Tasks' && (
            <TasksScreen
              tasks={tasks}
              customers={customers}
              leads={leads}
              deals={deals}
              userRole={currentUser.role}
              userName={currentUser.name}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === 'Profile' && (
            <ProfileScreen
              currentUser={currentUser}
              onLogout={handleLogout}
              onSwitchUser={handleSwitchUser}
            />
          )}
        </div>
      </main>
    </div>
  );
}
