/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { CRMTask, TaskPriority, TaskStatus, Customer, Lead, Deal } from '../types';
import { Plus, CheckCircle2, Circle, AlertTriangle, Clock, Calendar, User, Trash2, Edit2, X, FileText, CheckCircle, Search } from 'lucide-react';

interface TasksScreenProps {
  tasks: CRMTask[];
  customers: Customer[];
  leads: Lead[];
  deals: Deal[];
  userRole: string;
  userName: string;
  onAddTask: (task: Omit<CRMTask, 'id' | 'created_at'>) => void;
  onUpdateTask: (id: string, updates: Partial<CRMTask>) => void;
  onDeleteTask: (id: string) => void;
}

export const TasksScreen: React.FC<TasksScreenProps> = ({
  tasks,
  customers,
  leads,
  deals,
  userRole,
  userName,
  onAddTask,
  onUpdateTask,
  onDeleteTask
}) => {
  // Filters & State indices
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  // Modal Dialogs
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form Fields
  const [formFields, setFormFields] = useState({
    title: '',
    description: '',
    priority: 'Medium' as TaskPriority,
    status: 'Pending' as TaskStatus,
    due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    assigned_to: userName,
    entity_type: 'customer' as 'customer' | 'lead' | 'deal',
    entity_id: ''
  });

  // Unique assignee names computation for filters
  const assignees = useMemo(() => {
    const list = tasks.map(t => t.assigned_to).filter(Boolean);
    return ['All', ...Array.from(new Set(list))];
  }, [tasks]);

  // Compute filtered tasks on state criteria
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'All' || t.assigned_to === assigneeFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter, assigneeFilter]);

  const selectedTask = useMemo(() => {
    return tasks.find(t => t.id === activeTaskId) || null;
  }, [tasks, activeTaskId]);

  // Handlers
  const handleOpenAdd = () => {
    setFormFields({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assigned_to: userName,
      entity_type: 'customer',
      entity_id: customers[0]?.id || ''
    });
    setIsEditing(false);
    setShowAddModal(true);
  };

  const handleOpenEdit = (task: CRMTask) => {
    setFormFields({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      due_date: task.due_date,
      assigned_to: task.assigned_to,
      entity_type: task.entity_type || 'customer',
      entity_id: task.entity_id || ''
    });
    setIsEditing(true);
    setActiveTaskId(task.id);
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Map selected entity relationship cache fields on submit
    let entity_name = '';
    if (formFields.entity_id) {
      if (formFields.entity_type === 'customer') {
        entity_name = customers.find(c => c.id === formFields.entity_id)?.company_name || '';
      } else if (formFields.entity_type === 'lead') {
        entity_name = leads.find(l => l.id === formFields.entity_id)?.company || '';
      } else if (formFields.entity_type === 'deal') {
        entity_name = deals.find(d => d.id === formFields.entity_id)?.title || '';
      }
    }

    const submissionData = {
      ...formFields,
      entity_name: entity_name || undefined
    };

    if (isEditing && activeTaskId) {
      onUpdateTask(activeTaskId, submissionData);
    } else {
      onAddTask(submissionData);
    }
    setShowAddModal(false);
  };

  const handleToggleTaskStatus = (task: CRMTask) => {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    onUpdateTask(task.id, { status: nextStatus });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Erase this follow-up CRM task?')) {
      onDeleteTask(id);
      setActiveTaskId(null);
    }
  };

  const getPriorityBadgeColor = (prio: TaskPriority) => {
    switch (prio) {
      case 'High': return 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-450';
      case 'Medium': return 'bg-amber-50 dark:bg-amber-950/30 text-amber-750 dark:text-amber-400';
      case 'Low': return 'bg-zinc-50 dark:bg-zinc-805 text-zinc-500 dark:text-zinc-400';
    }
  };

  return (
    <div className="space-y-6" id="tasks-module-page">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl font-sans">Task Management Checklist</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Map out follow-ups, calls, reviews, and client scheduling deliverables. Toggle checks to declare completions.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-xs hover:shadow-md transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Formulate Task</span>
        </button>
      </div>

      {/* FILTERS PANEL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl" id="tasks-filter-panel">
        {/* Search */}
        <div className="relative col-span-1 lg:col-span-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="w-full text-xs pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white focus:outline-hidden"
            placeholder="Search keywords..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 whitespace-nowrap">Status:</span>
          <select
            className="w-full text-xs px-2 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-white"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Priority */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 whitespace-nowrap">Priority:</span>
          <select
            className="w-full text-xs px-2 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-white"
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value as any)}
          >
            <option value="All">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Assignee */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 whitespace-nowrap">Assignee:</span>
          <select
            className="w-full text-xs px-2 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-white"
            value={assigneeFilter}
            onChange={e => setAssigneeFilter(e.target.value)}
          >
            {assignees.map(as => (
              <option key={as} value={as}>{as}</option>
            ))}
          </select>
        </div>
      </div>

      {/* TASKS LIST CONTAINER */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
        <div className="divide-y divide-zinc-100 dark:divide-zinc-850" id="tasks-list-records">
          {filteredTasks.length === 0 ? (
            <div className="py-16 text-center text-zinc-400 dark:text-zinc-555 font-medium text-xs">
              No tasks scheduled matching selected attributes. Use adding dialog to record new items.
            </div>
          ) : (
            filteredTasks.map(task => {
              const isCompleted = task.status === 'Completed';
              return (
                <div 
                  key={task.id} 
                  id={`task-item-${task.id}`}
                  className={`p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/25 transition-colors flex items-start gap-3.5 ${
                    isCompleted ? 'bg-zinc-50/30 dark:bg-zinc-950/10' : ''
                  }`}
                >
                  {/* Task Circle trigger */}
                  <button
                    onClick={() => handleToggleTaskStatus(task)}
                    className="p-1 text-zinc-400 hover:text-indigo-600 transition-colors cursor-pointer shrink-0 mt-0.5"
                    title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-55" />
                    ) : (
                      <Circle className="w-5 h-5 text-zinc-300 dark:text-zinc-700 hover:border-zinc-400" />
                    )}
                  </button>

                  {/* Mid Title & description */}
                  <div className="flex-1 min-w-0" onClick={() => setActiveTaskId(task.id)}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`text-xs sm:text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 cursor-pointer ${
                        isCompleted ? 'line-through text-zinc-400 dark:text-zinc-550' : ''
                      }`}>
                        {task.title}
                      </h4>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-tight ${getPriorityBadgeColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 ${
                        task.status === 'In Progress' ? 'text-blue-600 bg-blue-50/50 dark:bg-blue-950/20' : ''
                      }`}>
                        {task.status}
                      </span>
                    </div>

                    <p className={`text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-1 line-clamp-2 ${
                      isCompleted ? 'opacity-60' : ''
                    }`}>
                      {task.description}
                    </p>

                    {/* Timeline & relationships metadata tags */}
                    <div className="flex items-center gap-x-3.5 gap-y-1 flex-wrap text-[10px] text-zinc-400 dark:text-zinc-500 mt-2.5">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Due {new Date(task.due_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Rep: <strong>{task.assigned_to}</strong></span>
                      </div>
                      {task.entity_name && (
                        <div className="flex items-center gap-1 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 px-1.5 py-0.5 rounded text-[9px] font-semibold">
                          <FileText className="w-3 h-3 text-indigo-450" />
                          <span>Linked {task.entity_type}: {task.entity_name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions right items */}
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(task)}
                      className="p-1 px-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-indigo-600 transition-colors rounded-md"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {(userRole === 'Admin' || task.assigned_to === userName) && (
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="p-1 px-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-404 hover:text-rose-600 transition-colors rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* TASK DETAILS VIEW SIDE PANEL */}
      {selectedTask && (
        <div id="task-detail-drawer" className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div onClick={() => setActiveTaskId(null)} className="flex-1"></div>
          <div className="w-full max-w-sm h-full bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
                <h3 className="font-bold text-zinc-950 dark:text-white text-sm">Follow-up Task Specifications</h3>
                <button onClick={() => setActiveTaskId(null)} className="p-1 text-zinc-400 hover:bg-zinc-100 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <div>
                  <h4 className="font-extrabold text-zinc-900 dark:text-white text-base leading-tight">{selectedTask.title}</h4>
                  <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getPriorityBadgeColor(selectedTask.priority)}`}>
                    Priority: {selectedTask.priority}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Description memo</span>
                  <p className="text-zinc-650 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-850 p-2.5 rounded-lg border border-zinc-150 dark:border-zinc-800">
                    {selectedTask.description || 'No detailed instructions written.'}
                  </p>
                </div>

                <div className="space-y-2 p-3.5 border rounded-xl">
                  <div className="flex justify-between border-b py-1.5">
                    <span className="text-zinc-500">Lifecycle Status</span>
                    <span className="font-bold">{selectedTask.status}</span>
                  </div>
                  <div className="flex justify-between border-b py-1.5">
                    <span className="text-zinc-500">Assigned Deliverable Rep</span>
                    <span className="font-semibold">{selectedTask.assigned_to}</span>
                  </div>
                  <div className="flex justify-between border-b py-1.5">
                    <span className="text-zinc-500">Due Date Timer</span>
                    <span className="font-semibold text-zinc-900 dark:text-indigo-400">{selectedTask.due_date}</span>
                  </div>
                  {selectedTask.entity_name && (
                    <div className="flex justify-between py-1.5">
                      <span className="text-zinc-500">Connected {selectedTask.entity_type}</span>
                      <span className="font-semibold text-indigo-600 truncate max-w-[150px]">{selectedTask.entity_name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 p-4 -mx-6 -mb-6">
              <span className="text-[10px] text-zinc-400">ID: {selectedTask.id}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(selectedTask)}
                  className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded"
                >
                  Edit details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG MODAL: ADD / EDIT TASK */}
      {showAddModal && (
        <div id="add-task-modal-overlay" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 relative">
            <h3 className="text-base font-bold text-zinc-950 dark:text-white mb-4">
              {isEditing ? 'Modify Scheduled Task' : 'Configure New CRM Task'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Task Deliverable Title</label>
                <input
                  type="text"
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg font-semibold"
                  placeholder="Review security protocols with legal..."
                  value={formFields.title}
                  onChange={e => setFormFields({ ...formFields, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Detailed Description Memo</label>
                <textarea
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-805 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                  rows={2}
                  placeholder="State the core follow-up checklist..."
                  value={formFields.description}
                  onChange={e => setFormFields({ ...formFields, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Priority</label>
                  <select
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.priority}
                    onChange={e => setFormFields({ ...formFields, priority: e.target.value as TaskPriority })}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Due Date Target</label>
                  <input
                    type="date"
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.due_date}
                    onChange={e => setFormFields({ ...formFields, due_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Status</label>
                  <select
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.status}
                    onChange={e => setFormFields({ ...formFields, status: e.target.value as TaskStatus })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Assigned Executive</label>
                  <input
                    type="text"
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.assigned_to}
                    onChange={e => setFormFields({ ...formFields, assigned_to: e.target.value })}
                  />
                </div>
              </div>

              {/* Cross references linkage */}
              <div className="grid grid-cols-2 gap-4 p-2.5 bg-zinc-50 dark:bg-zinc-850 rounded-lg border border-dashed text-[11px]">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Link relationship</label>
                  <select
                    className="w-full p-1 bg-white dark:bg-zinc-800 border text-zinc-900 dark:text-white rounded"
                    value={formFields.entity_type}
                    onChange={e => setFormFields({ ...formFields, entity_type: e.target.value as any })}
                  >
                    <option value="customer">Corporate Customer</option>
                    <option value="lead">Pipeline Lead</option>
                    <option value="deal">Active Opportunist Deal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Select matching entity</label>
                  <select
                    className="w-full p-1 bg-white dark:bg-zinc-800 border text-zinc-900 dark:text-white rounded"
                    value={formFields.entity_id}
                    onChange={e => setFormFields({ ...formFields, entity_id: e.target.value })}
                  >
                    <option value="">-- select --</option>
                    {formFields.entity_type === 'customer' &&
                      customers.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)
                    }
                    {formFields.entity_type === 'lead' &&
                      leads.map(l => <option key={l.id} value={l.id}>{l.name} ({l.company})</option>)
                    }
                    {formFields.entity_type === 'deal' &&
                      deals.map(d => <option key={d.id} value={d.id}>{d.title}</option>)
                    }
                  </select>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-3 flex justify-end gap-3 border-t border-zinc-150 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-805 rounded-lg text-zinc-650 dark:text-zinc-350 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
