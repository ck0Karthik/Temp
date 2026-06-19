/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Customer, Deal, Activity, Note, CustomerStatus } from '../types';
import { Plus, Search, Building2, Globe, Mail, Phone, MapPin, Trash2, Edit2, Notebook, X, Calendar, DollarSign, Activity as ActivityIcon } from 'lucide-react';

interface CustomersScreenProps {
  customers: Customer[];
  deals: Deal[];
  activities: Activity[];
  notes: Note[];
  userRole: string;
  userName: string;
  onAddCustomer: (cust: Omit<Customer, 'id' | 'created_at'>) => void;
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void;
  onDeleteCustomer: (id: string) => void;
  onAddNote: (entity_type: 'customer' | 'lead' | 'deal', entity_id: string, text: string) => void;
  onDeleteNote: (id: string) => void;
}

export const CustomersScreen: React.FC<CustomersScreenProps> = ({
  customers,
  deals,
  activities,
  notes,
  userRole,
  userName,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onAddNote,
  onDeleteNote
}) => {
  // Navigation & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerStatus>('All');
  const [industryFilter, setIndustryFilter] = useState('All');
  
  // Drawer & Form Dialog States
  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'activities' | 'deals'>('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Note text input
  const [newNoteText, setNewNoteText] = useState('');

  // Form Fields State
  const [formFields, setFormFields] = useState({
    company_name: '',
    contact_name: '',
    email: '',
    phone: '',
    industry: 'Technology',
    website: '',
    address: '',
    status: 'Active' as CustomerStatus,
    owner: userName
  });

  // Calculate distinct industries for filter dropdown
  const industries = useMemo(() => {
    const list = customers.map(c => c.industry).filter(Boolean);
    return ['All', ...Array.from(new Set(list))];
  }, [customers]);

  // Filters customers array on the fly
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchesSearch =
        c.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.contact_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesIndustry = industryFilter === 'All' || c.industry === industryFilter;

      return matchesSearch && matchesStatus && matchesIndustry;
    });
  }, [customers, searchTerm, statusFilter, industryFilter]);

  // Selected customer details parsed on ID select
  const selectedCustomer = useMemo(() => {
    return customers.find(c => c.id === activeDrawerId) || null;
  }, [customers, activeDrawerId]);

  // Customer Deals filtered by relationship
  const customerDeals = useMemo(() => {
    if (!activeDrawerId) return [];
    return deals.filter(d => d.customer_id === activeDrawerId);
  }, [deals, activeDrawerId]);

  // Customer communication history timeline filter
  const customerTimeline = useMemo(() => {
    if (!activeDrawerId) return [];
    return activities.filter(a => a.entity_type === 'customer' && a.entity_id === activeDrawerId);
  }, [activities, activeDrawerId]);

  // Customer Notes
  const customerNotes = useMemo(() => {
    if (!activeDrawerId) return [];
    return notes.filter(n => n.entity_type === 'customer' && n.entity_id === activeDrawerId);
  }, [notes, activeDrawerId]);

  // Handlers
  const handleOpenDrawer = (id: string) => {
    setActiveDrawerId(id);
    setActiveTab('overview');
    setIsEditing(false);
  };

  const handleOpenAdd = () => {
    setFormFields({
      company_name: '',
      contact_name: '',
      email: '',
      phone: '',
      industry: 'Technology',
      website: '',
      address: '',
      status: 'Active',
      owner: userName
    });
    setIsEditing(false);
    setShowAddModal(true);
  };

  const handleOpenEdit = (cust: Customer) => {
    setFormFields({
      company_name: cust.company_name,
      contact_name: cust.contact_name,
      email: cust.email,
      phone: cust.phone,
      industry: cust.industry,
      website: cust.website,
      address: cust.address,
      status: cust.status,
      owner: cust.owner
    });
    setIsEditing(true);
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && activeDrawerId) {
      onUpdateCustomer(activeDrawerId, formFields);
    } else {
      onAddCustomer(formFields);
    }
    setShowAddModal(false);
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeDrawerId) return;
    onAddNote('customer', activeDrawerId, newNoteText);
    setNewNoteText('');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you absolutely sure you want to delete this customer? This cannot be undone.')) {
      onDeleteCustomer(id);
      setActiveDrawerId(null);
    }
  };

  return (
    <div className="space-y-6" id="customers-module-page">
      {/* Header controls layout */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl font-sans">Corporate Customers</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Directory of converting business clients and account managers.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Corporate Customer</span>
        </button>
      </div>

      {/* FILTER SEARCH RIG */}
      <div className="flex flex-col md:flex-row gap-3 bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl" id="customers-filter-rig">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="w-full text-xs pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 rounded-lg border border-zinc-200 dark:border-zinc-750 text-zinc-900 dark:text-white focus:outline-hidden"
            placeholder="Search by company name, contact name, or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-505 dark:text-zinc-400 whitespace-nowrap">Status:</span>
          <select
            className="text-xs px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Industry */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-505 dark:text-zinc-400 whitespace-nowrap">Industry:</span>
          <select
            className="text-xs px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-100 dark:text-white"
            value={industryFilter}
            onChange={e => setIndustryFilter(e.target.value)}
          >
            {industries.map(ind => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
        </div>
      </div>

      {/* CUSTOMERS LIST DIRECTORY */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="customers-data-table">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 text-[10px] font-bold uppercase tracking-wider">
                <th className="px-5 py-3">Company Name</th>
                <th className="px-5 py-3">Key Contact</th>
                <th className="px-5 py-3">Industry</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Owner</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-xs">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-zinc-450 dark:text-zinc-500 font-medium">
                    No customers found matching filters. Adjust search query.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(cust => (
                  <tr 
                    key={cust.id} 
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-4 font-semibold text-zinc-900 dark:text-zinc-100" onClick={() => handleOpenDrawer(cust.id)}>
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-zinc-400 group-hover:text-indigo-500" />
                        <div>
                          <span>{cust.company_name}</span>
                          {cust.website && (
                            <span className="block text-[10px] font-normal text-zinc-400 dark:text-zinc-500 mt-0.5">{cust.website}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4" onClick={() => handleOpenDrawer(cust.id)}>
                      <div className="text-zinc-850 dark:text-zinc-200 font-medium">{cust.contact_name}</div>
                      <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">{cust.email}</div>
                    </td>
                    <td className="px-5 py-4 text-zinc-650 dark:text-zinc-300" onClick={() => handleOpenDrawer(cust.id)}>
                      {cust.industry}
                    </td>
                    <td className="px-5 py-4" onClick={() => handleOpenDrawer(cust.id)}>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        cust.status === 'Active' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' 
                          : cust.status === 'Pending'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                      }`}>
                        {cust.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-500 dark:text-zinc-450" onClick={() => handleOpenDrawer(cust.id)}>
                      {cust.owner}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(cust)}
                          className="p-1 px-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
                          title="Edit Customer Profile"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {userRole === 'Admin' && (
                          <button
                            onClick={() => handleDelete(cust.id)}
                            className="p-1 px-2 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 text-rose-600 transition-colors"
                            title="Delete Corporate Customer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DRAWER RIG: CUSTOMER DRILL-DOWN PANEL */}
      {selectedCustomer && (
        <div id="customer-profile-drawer" className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div onClick={() => setActiveDrawerId(null)} className="flex-1"></div>
          <div className="w-full max-w-xl h-full bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between">
            {/* Drawer Header */}
            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 dark:text-white text-base leading-tight">{selectedCustomer.company_name}</h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">Corporate Account Details</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveDrawerId(null)} 
                className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-400 dark:text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* TAB SELECTORS */}
            <div className="flex px-4 border-b border-zinc-150 dark:border-zinc-800 text-xs">
              {(['overview', 'notes', 'activities', 'deals'] as const).map(tab => (
                <button
                  key={tab}
                  className={`py-3 px-3.5 font-semibold capitalize border-b-2 -mb-px transition-colors cursor-pointer ${
                    activeTab === tab
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-300'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* MAIN DRAWER SCROLL CONTENT */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-4 text-xs font-sans" id="tab-cust-overview">
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-zinc-450 mb-1">Key Contact</span>
                      <p className="font-semibold text-zinc-850 dark:text-zinc-100">{selectedCustomer.contact_name}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-zinc-450 mb-1">Industry Sector</span>
                      <p className="font-semibold text-zinc-850 dark:text-zinc-100">{selectedCustomer.industry}</p>
                    </div>
                  </div>

                  <div className="space-y-3 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
                    <div className="flex items-center gap-2 text-zinc-650 dark:text-zinc-300">
                      <Mail className="w-4 h-4 text-zinc-400" />
                      <span>{selectedCustomer.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-650 dark:text-zinc-300">
                      <Phone className="w-4 h-4 text-zinc-400" />
                      <span>{selectedCustomer.phone}</span>
                    </div>
                    {selectedCustomer.website && (
                      <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                        <Globe className="w-4 h-4 text-zinc-400" />
                        <a href={selectedCustomer.website} target="_blank" rel="noreferrer" className="hover:underline">{selectedCustomer.website}</a>
                      </div>
                    )}
                    {selectedCustomer.address && (
                      <div className="flex items-start gap-2 text-zinc-650 dark:text-zinc-300">
                        <MapPin className="w-4 h-4 text-zinc-400 mt-0.5" />
                        <span>{selectedCustomer.address}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-wider text-zinc-450 mb-2">Account Lifecycle Settings</span>
                    <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Status</span>
                        <select
                          className="px-2 py-1 bg-zinc-50 dark:bg-zinc-800 rounded-md text-xs font-semibold"
                          value={selectedCustomer.status}
                          onChange={e => onUpdateCustomer(selectedCustomer.id, { status: e.target.value as CustomerStatus })}
                        >
                          <option value="Active">Active</option>
                          <option value="Pending">Pending</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Account Owner</span>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedCustomer.owner}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Created At</span>
                        <span className="text-zinc-400">{new Date(selectedCustomer.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: NOTES SECTION */}
              {activeTab === 'notes' && (
                <div className="space-y-4" id="tab-cust-notes">
                  {/* Notes Creator */}
                  <form onSubmit={handleCreateNote} className="space-y-2">
                    <textarea
                      className="w-full text-xs p-2.5 rounded-lg border bg-zinc-50 dark:bg-zinc-800/80 border-zinc-150 dark:border-zinc-700 text-zinc-950 dark:text-white"
                      placeholder="Type a corporate discussion note or action item..."
                      rows={3}
                      value={newNoteText}
                      onChange={e => setNewNoteText(e.target.value)}
                    ></textarea>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-[11px] font-semibold cursor-pointer"
                      >
                        Keep Memo
                      </button>
                    </div>
                  </form>

                  {/* Notes thread */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Discussion Memo Thread</h4>
                    {customerNotes.length === 0 ? (
                      <p className="text-xs text-zinc-450 dark:text-zinc-550 text-center py-6">No internal notes logged for this customer. Enter a note to start history logs.</p>
                    ) : (
                      customerNotes.map(n => (
                        <div key={n.id} className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg border border-zinc-150 dark:border-zinc-800/80 text-xs">
                          <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">{n.note}</p>
                          <div className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
                            <span>Author: <strong>{n.created_by}</strong></span>
                            <div className="flex items-center gap-2">
                              <span>{new Date(n.created_at).toLocaleString()}</span>
                              <button
                                type="button"
                                onClick={() => onDeleteNote(n.id)}
                                className="text-rose-500 hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: ACTIVITIES TIMELINE */}
              {activeTab === 'activities' && (
                <div className="space-y-4" id="tab-cust-activities">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Historical Interactions Timeline</h4>
                  {customerTimeline.length === 0 ? (
                    <p className="text-xs text-zinc-450 dark:text-zinc-550 text-center py-6">No historical interactions recorded for this customer.</p>
                  ) : (
                    <div className="flow-root">
                      <ul className="-mb-8 text-xs font-sans">
                        {customerTimeline.map((act, idx) => {
                          const isLast = idx === customerTimeline.length - 1;
                          return (
                            <li key={act.id} className="pb-6 relative">
                              {!isLast && (
                                <span className="absolute top-4 left-3 -ml-px h-full w-0.5 bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
                              )}
                              <div className="relative flex items-start space-x-2.5">
                                <div className="h-6 w-6 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 font-sans text-[10px] font-bold ring-4 ring-white dark:ring-zinc-900">
                                  {act.activity_type.charAt(0)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-zinc-800 dark:text-zinc-200 leading-tight">
                                    {act.description}
                                  </p>
                                  <span className="block text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">
                                    Rep: {act.created_by} • {new Date(act.created_at).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: DEALS */}
              {activeTab === 'deals' && (
                <div className="space-y-3" id="tab-cust-deals">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Linked Sales Deal opportunities</h4>
                  {customerDeals.length === 0 ? (
                    <p className="text-xs text-zinc-450 dark:text-zinc-550 text-center py-6">No sales deal pipeline contracts created for this customer.</p>
                  ) : (
                    customerDeals.map(deal => (
                      <div key={deal.id} className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-lg border border-zinc-150 dark:border-zinc-800 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <h5 className="font-semibold text-zinc-950 dark:text-white">{deal.title}</h5>
                          <span className="block text-[10px] text-zinc-400">Target close: {new Date(deal.expected_close_date).toLocaleDateString()}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-zinc-900 dark:text-indigo-400">${deal.amount.toLocaleString()}</p>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold">
                            {deal.stage}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Drawer Footer controls */}
            <div className="p-4 border-t border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500">ID: {selectedCustomer.id}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenEdit(selectedCustomer)}
                  className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-md text-xs font-semibold cursor-pointer"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG MODAL: ADD / EDIT CORPORATE CUSTOMER */}
      {showAddModal && (
        <div id="add-customer-modal-overlay" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 relative">
            <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-4">
              {isEditing ? 'Modify Corporate Profile' : 'Add Corporate Customer Account'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    placeholder="Corporation Inc"
                    value={formFields.company_name}
                    onChange={e => setFormFields({ ...formFields, company_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Key Contact Person Name</label>
                  <input
                    type="text"
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    placeholder="Full Name"
                    value={formFields.contact_name}
                    onChange={e => setFormFields({ ...formFields, contact_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Corporate Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    placeholder="info@company.com"
                    value={formFields.email}
                    onChange={e => setFormFields({ ...formFields, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Corporate Telephone</label>
                  <input
                    type="text"
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    placeholder="+1 (555) 123-456"
                    value={formFields.phone}
                    onChange={e => setFormFields({ ...formFields, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Industry Sector</label>
                  <select
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    value={formFields.industry}
                    onChange={e => setFormFields({ ...formFields, industry: e.target.value })}
                  >
                    <option value="Technology">Technology</option>
                    <option value="Software">Software</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Aerospace">Aerospace</option>
                    <option value="BioTech">BioTech</option>
                    <option value="Financial Services">Financial Services</option>
                    <option value="Retail">Retail</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Corporate Website</label>
                  <input
                    type="url"
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    placeholder="https://company.com"
                    value={formFields.website}
                    onChange={e => setFormFields({ ...formFields, website: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Headquarters Operations Address</label>
                <input
                  type="text"
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                  placeholder="Street, City, State, ZIP"
                  value={formFields.address}
                  onChange={e => setFormFields({ ...formFields, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Lifecycle Status</label>
                  <select
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    value={formFields.status}
                    onChange={e => setFormFields({ ...formFields, status: e.target.value as CustomerStatus })}
                  >
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Assigned Executive Owner</label>
                  <input
                    type="text"
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-950 dark:text-white"
                    value={formFields.owner}
                    onChange={e => setFormFields({ ...formFields, owner: e.target.value })}
                  />
                </div>
              </div>

              {/* Form buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-zinc-150 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
