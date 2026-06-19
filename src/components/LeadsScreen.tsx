/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Lead, LeadSource, LeadStatus, Note } from '../types';
import { Plus, Search, UserCheck, Star, Mail, Phone, ExternalLink, Trash2, Edit2, Notebook, X, RefreshCw, AlertCircle } from 'lucide-react';

interface LeadsScreenProps {
  leads: Lead[];
  notes: Note[];
  userRole: string;
  userName: string;
  onAddLead: (lead: Omit<Lead, 'id' | 'created_at'>) => void;
  onUpdateLead: (id: string, updates: Partial<Lead>) => void;
  onDeleteLead: (id: string) => void;
  onConvertLead: (leadId: string, dealTitle: string, dealAmount: number, expectedCloseDate: string) => void;
  onAddNote: (entity_type: 'customer' | 'lead' | 'deal', entity_id: string, text: string) => void;
  onDeleteNote: (id: string) => void;
}

export const LeadsScreen: React.FC<LeadsScreenProps> = ({
  leads,
  notes,
  userRole,
  userName,
  onAddLead,
  onUpdateLead,
  onDeleteLead,
  onConvertLead,
  onAddNote,
  onDeleteNote
}) => {
  // Search / Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | LeadSource>('All');

  // Modal / Drawer state
  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Notes state
  const [newNoteText, setNewNoteText] = useState('');

  // Conversion Form parameters
  const [convertForm, setConvertForm] = useState({
    dealTitle: '',
    dealAmount: 0,
    expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  // Lead Form Fields
  const [formFields, setFormFields] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    source: 'Website' as LeadSource,
    status: 'New' as LeadStatus,
    assigned_to: userName
  });

  // Computed filter arrays
  const filteredLeads = useMemo(() => {
    return leads.filter(l => {
      const matchesSearch =
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
      const matchesSource = sourceFilter === 'All' || l.source === sourceFilter;

      return matchesSearch && matchesStatus && matchesSource;
    });
  }, [leads, searchTerm, statusFilter, sourceFilter]);

  const selectedLead = useMemo(() => {
    return leads.find(l => l.id === activeDrawerId) || null;
  }, [leads, activeDrawerId]);

  const leadNotes = useMemo(() => {
    if (!activeDrawerId) return [];
    return notes.filter(n => n.entity_type === 'lead' && n.entity_id === activeDrawerId);
  }, [notes, activeDrawerId]);

  // Handlers
  const handleOpenAdd = () => {
    setFormFields({
      name: '',
      company: '',
      email: '',
      phone: '',
      source: 'Website',
      status: 'New',
      assigned_to: userName
    });
    setIsEditing(false);
    setShowAddModal(true);
  };

  const handleOpenEdit = (lead: Lead) => {
    setFormFields({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      status: lead.status,
      assigned_to: lead.assigned_to
    });
    setIsEditing(true);
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && activeDrawerId) {
      onUpdateLead(activeDrawerId, formFields);
    } else {
      onAddLead(formFields);
    }
    setShowAddModal(false);
  };

  const handleOpenConvert = () => {
    if (!selectedLead) return;
    setConvertForm({
      dealTitle: `${selectedLead.company} CRM implementation`,
      dealAmount: 30000,
      expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    setShowConvertModal(true);
  };

  const handleConvertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    onConvertLead(
      selectedLead.id,
      convertForm.dealTitle,
      convertForm.dealAmount,
      convertForm.expectedCloseDate
    );
    // Dismiss views
    setShowConvertModal(false);
    setActiveDrawerId(null);
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeDrawerId) return;
    onAddNote('lead', activeDrawerId, newNoteText);
    setNewNoteText('');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this active sales lead metadata?')) {
      onDeleteLead(id);
      setActiveDrawerId(null);
    }
  };

  return (
    <div className="space-y-6" id="leads-module-page">
      {/* Upper context strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl font-sans">Incoming Hot Leads</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Acquire contacts, qualify source attributes, and map conversion pipelines.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-xs hover:shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Capture Lead Card</span>
        </button>
      </div>

      {/* FILTER SEARCH RIG */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl" id="leads-filter-rig">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="w-full text-xs pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-hidden"
            placeholder="Search leads name or company..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">Status:</span>
          <select
            className="w-full text-xs px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-white"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified (Converted)</option>
            <option value="Lost">Lost</option>
          </select>
        </div>

        {/* Source */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">Source:</span>
          <select
            className="w-full text-xs px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-white"
            value={sourceFilter}
            onChange={e => setSourceFilter(e.target.value as any)}
          >
            <option value="All">All Lead Sources</option>
            <option value="Website">Website</option>
            <option value="Referral">Referral</option>
            <option value="Social Media">Social Media</option>
            <option value="Advertisement">Advertisement</option>
            <option value="Cold Calling">Cold Calling</option>
          </select>
        </div>
      </div>

      {/* LEADS GRID CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="leads-grid-container">
        {filteredLeads.length === 0 ? (
          <div className="col-span-full py-16 text-center text-zinc-400 dark:text-zinc-500 font-medium bg-white dark:bg-zinc-900 border rounded-xl">
            No potential leads match the selected active search filters.
          </div>
        ) : (
          filteredLeads.map(lead => (
            <div 
              key={lead.id} 
              id={`lead-card-${lead.id}`}
              className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs flex flex-col justify-between hover:border-indigo-500 dark:hover:border-indigo-500 transition-all hover:scale-[1.01]"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    lead.status === 'New' 
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400' 
                      : lead.status === 'Contacted'
                      ? 'bg-amber-50 dark:bg-amber-950/45 text-amber-700 dark:text-amber-400'
                      : lead.status === 'Qualified'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400'
                  }`}>
                    {lead.status === 'Qualified' ? 'Converted' : lead.status}
                  </span>
                  <span className="text-[10px] text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                    {lead.source}
                  </span>
                </div>

                <div className="mt-3.5 space-y-0.5">
                  <h4 className="font-bold text-zinc-900 dark:text-white text-sm tracking-tight">{lead.name}</h4>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">{lead.company}</p>
                </div>

                <div className="mt-4 space-y-2 text-[10px] text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{lead.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{lead.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-[10px] text-zinc-400">Owner: <strong>{lead.assigned_to}</strong></span>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => handleOpenEdit(lead)}
                    className="p-1 text-zinc-500 hover:text-indigo-600"
                    title="Edit Lead Card"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setActiveDrawerId(lead.id)}
                    className="px-2 py-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-750 dark:text-zinc-350 text-[10px] font-bold rounded flex items-center gap-1 cursor-pointer"
                  >
                    <span>Inspect</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* LEAD PROFILE DRAWER */}
      {selectedLead && (
        <div id="lead-profile-drawer" className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div onClick={() => setActiveDrawerId(null)} className="flex-1"></div>
          <div className="w-full max-w-md h-full bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between">
            {/* Drawer Header */}
            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 h-10 w-10 rounded-lg bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 dark:text-white text-base leading-tight">{selectedLead.name}</h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">{selectedLead.company}</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveDrawerId(null)} 
                className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-400 dark:text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scroll Container */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Core conversions panel */}
              {selectedLead.status !== 'Qualified' ? (
                <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-150 dark:border-indigo-900 space-y-3">
                  <div className="flex gap-2">
                    <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-indigo-950 dark:text-indigo-200 text-xs">Convert this Lead to Customer</h4>
                      <p className="text-[11px] text-zinc-500 dark:text-indigo-300 mt-1 leading-relaxed">
                        Transitioning this contact automatically marks card qualified, structures a customer account, and sets up a negotiable client sales opportunity.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleOpenConvert}
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Covert to Customer & Deal</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-150 dark:border-emerald-900 flex items-start gap-2.5">
                  <UserCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h4 className="font-bold text-emerald-950 dark:text-emerald-300 text-xs text-emerald-700">Converted Active Account</h4>
                    <p className="text-[10px] text-emerald-600 mt-1">This lead has successfully graduated out of incoming channels into our core Deals directory.</p>
                  </div>
                </div>
              )}

              {/* Lead specs list */}
              <div className="space-y-3.5 text-xs">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Lead Metadata Profiles</h4>
                <div className="space-y-2">
                  <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-500">Contact Email</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedLead.email}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-500">Contact phone</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedLead.phone}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-500">Ad Acquisition Source</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-105">{selectedLead.source}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-500">Lifecycle Status</span>
                    <span className="font-bold text-indigo-650 dark:text-indigo-400">{selectedLead.status}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-500">Account Owner</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedLead.assigned_to}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-zinc-500">Logged At</span>
                    <span className="text-zinc-400">{new Date(selectedLead.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Notes thread inside lead */}
              <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                <form onSubmit={handleCreateNote} className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Add Discussion Note</label>
                  <textarea
                    className="w-full text-xs p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white"
                    placeholder="Wrote requirements or left voice-memo details..."
                    rows={2}
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <button type="submit" className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-semibold cursor-pointer">
                      Save Memo
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {leadNotes.length === 0 ? (
                    <p className="text-[10px] text-zinc-400 text-center py-2">No internal lead notes recorded.</p>
                  ) : (
                    leadNotes.map(note => (
                      <div key={note.id} className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 border rounded-lg text-[11px] font-sans">
                        <p className="text-zinc-700 dark:text-zinc-300">{note.note}</p>
                        <div className="mt-2 flex justify-between text-[9px] text-zinc-400">
                          <span>By {note.created_by}</span>
                          <button type="button" onClick={() => onDeleteNote(note.id)} className="text-rose-500 hover:underline">Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Footer controls */}
            <div className="p-4 border-t border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex justify-between items-center">
              <span className="text-[10px] text-zinc-400">ID: {selectedLead.id}</span>
              <button
                type="button"
                onClick={() => handleDelete(selectedLead.id)}
                className="px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded cursor-pointer"
              >
                Delete Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG MODAL: ADD / EDIT LEAD */}
      {showAddModal && (
        <div id="add-lead-modal-overlay" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 relative">
            <h3 className="text-base font-bold text-zinc-950 dark:text-white mb-4">
              {isEditing ? 'Modify Lead Card' : 'Capture New Lead Profile'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Contact Name</label>
                <input
                  type="text"
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                  placeholder="Charles Xavier"
                  value={formFields.name}
                  onChange={e => setFormFields({ ...formFields, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Company / Organization name</label>
                <input
                  type="text"
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                  placeholder="Xavier Academy"
                  value={formFields.company}
                  onChange={e => setFormFields({ ...formFields, company: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Contact Email</label>
                  <input
                    type="email"
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    placeholder="charles@academy.com"
                    value={formFields.email}
                    onChange={e => setFormFields({ ...formFields, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    placeholder="+1 (555) 753-159"
                    value={formFields.phone}
                    onChange={e => setFormFields({ ...formFields, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Acquisition Source</label>
                  <select
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.source}
                    onChange={e => setFormFields({ ...formFields, source: e.target.value as LeadSource })}
                  >
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Advertisement">Advertisement</option>
                    <option value="Cold Calling">Cold Calling</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Assigned Rep Owner</label>
                  <input
                    type="text"
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.assigned_to}
                    onChange={e => setFormFields({ ...formFields, assigned_to: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Lifecycle Status</label>
                <select
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                  value={formFields.status}
                  onChange={e => setFormFields({ ...formFields, status: e.target.value as LeadStatus })}
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="pt-3 flex justify-end gap-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-650 dark:text-zinc-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG MODAL: CONVERT LEAD TO ACTIVE DEAL */}
      {showConvertModal && selectedLead && (
        <div id="convert-lead-modal-overlay" className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 relative">
            <h3 className="text-base font-bold text-zinc-950 dark:text-white mb-2 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-emerald-600" />
              <span>Qualify & Convert To Deal</span>
            </h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed mb-4">
              Setting custom sales targets. Our CRM will register <strong>{selectedLead.company}</strong> as an active Corporate Account.
            </p>

            <form onSubmit={handleConvertSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Deal Title Opportunity</label>
                <input
                  type="text"
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg font-semibold"
                  value={convertForm.dealTitle}
                  onChange={e => setConvertForm({ ...convertForm, dealTitle: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Contract Valuation (Amount in USD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg text-sm font-bold"
                  value={convertForm.dealAmount}
                  onChange={e => setConvertForm({ ...convertForm, dealAmount: Number(e.target.value) })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Expected Delivery Close Date</label>
                <input
                  type="date"
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                  value={convertForm.expectedCloseDate}
                  onChange={e => setConvertForm({ ...convertForm, expectedCloseDate: e.target.value })}
                />
              </div>

              {/* Control buttons */}
              <div className="pt-3 flex justify-end gap-3 border-t border-zinc-150 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowConvertModal(false)}
                  className="px-3.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-650 dark:text-zinc-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Confirm Graduation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
