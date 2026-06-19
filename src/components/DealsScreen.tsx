/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Deal, Customer, DealStage, Note } from '../types';
import { Plus, ToggleLeft, ArrowRight, ArrowLeft, DollarSign, Calendar, Building2, Trash2, Edit2, Notebook, X, Kanban } from 'lucide-react';

interface DealsScreenProps {
  deals: Deal[];
  customers: Customer[];
  notes: Note[];
  userRole: string;
  userName: string;
  onAddDeal: (deal: Omit<Deal, 'id' | 'created_at'>) => void;
  onUpdateDeal: (id: string, updates: Partial<Deal>) => void;
  onDeleteDeal: (id: string) => void;
  onAddNote: (entity_type: 'customer' | 'lead' | 'deal', entity_id: string, text: string) => void;
  onDeleteNote: (id: string) => void;
}

export const DealsScreen: React.FC<DealsScreenProps> = ({
  deals,
  customers,
  notes,
  userRole,
  userName,
  onAddDeal,
  onUpdateDeal,
  onDeleteDeal,
  onAddNote,
  onDeleteNote
}) => {
  // Navigation / Modal States
  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // New note input
  const [newNoteText, setNewNoteText] = useState('');

  // Deal fields state
  const [formFields, setFormFields] = useState({
    customer_id: '',
    title: '',
    amount: 5000,
    stage: 'Lead' as DealStage,
    expected_close_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1050).toISOString().split('T')[0]
  });

  // Core Columns
  const PIPELINE_STAGES: DealStage[] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];

  const selectedDeal = useMemo(() => {
    return deals.find(d => d.id === activeDrawerId) || null;
  }, [deals, activeDrawerId]);

  const dealNotes = useMemo(() => {
    if (!activeDrawerId) return [];
    return notes.filter(n => n.entity_type === 'deal' && n.entity_id === activeDrawerId);
  }, [notes, activeDrawerId]);

  // Aggregate stats per column
  const columnMetrics = useMemo(() => {
    const list: Record<DealStage, { count: number; sum: number }> = {
      Lead: { count: 0, sum: 0 },
      Qualified: { count: 0, sum: 0 },
      Proposal: { count: 0, sum: 0 },
      Negotiation: { count: 0, sum: 0 },
      Won: { count: 0, sum: 0 },
      Lost: { count: 0, sum: 0 }
    };

    deals.forEach(d => {
      if (list[d.stage]) {
        list[d.stage].count++;
        list[d.stage].sum += d.amount;
      }
    });

    return list;
  }, [deals]);

  // Handlers
  const handleOpenAdd = () => {
    setFormFields({
      customer_id: customers[0]?.id || '',
      title: '',
      amount: 15000,
      stage: 'Lead',
      expected_close_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    setIsEditing(false);
    setShowAddModal(true);
  };

  const handleOpenEdit = (deal: Deal) => {
    setFormFields({
      customer_id: deal.customer_id,
      title: deal.title,
      amount: deal.amount,
      stage: deal.stage,
      expected_close_date: deal.expected_close_date
    });
    setIsEditing(true);
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && activeDrawerId) {
      onUpdateDeal(activeDrawerId, formFields);
    } else {
      onAddDeal(formFields);
    }
    setShowAddModal(false);
  };

  const handleStepStage = (dealId: string, current: DealStage, direction: 'forward' | 'backward') => {
    const currentIndex = PIPELINE_STAGES.indexOf(current);
    let nextStage: DealStage;
    if (direction === 'forward' && currentIndex < PIPELINE_STAGES.length - 1) {
      nextStage = PIPELINE_STAGES[currentIndex + 1];
      onUpdateDeal(dealId, { stage: nextStage });
    } else if (direction === 'backward' && currentIndex > 0) {
      nextStage = PIPELINE_STAGES[currentIndex - 1];
      onUpdateDeal(dealId, { stage: nextStage });
    }
  };

  const handleSelectStage = (dealId: string, stage: DealStage) => {
    onUpdateDeal(dealId, { stage });
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeDrawerId) return;
    onAddNote('deal', activeDrawerId, newNoteText);
    setNewNoteText('');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Remove this Deal from sales pipeline permanently?')) {
      onDeleteDeal(id);
      setActiveDrawerId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="deals-module-page">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl font-sans flex items-center gap-2">
            <Kanban className="w-5 h-5 text-indigo-650" />
            <span>Interactive Sales Pipeline</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Visual kanban board mapping deal graduation. Update statuses to recalculate won and lost quotas.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          disabled={customers.length === 0}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Register Sales Opportunity</span>
        </button>
      </div>

      {customers.length === 0 && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-250 text-amber-800 text-xs rounded-lg">
          Attention: You must create at least one Corporate Customer profile before structuring pipelines.
        </div>
      )}

      {/* KANBAN SCROLL TRACK */}
      <div className="overflow-x-auto pb-4 " id="kanban-scroller">
        <div className="flex gap-4 min-w-[1200px]" id="kanban-pipeline-columns">
          {PIPELINE_STAGES.map(stage => {
            const stageDeals = deals.filter(d => d.stage === stage);
            const metrics = columnMetrics[stage] || { count: 0, sum: 0 };
            
            // Render beautiful column headers dependent on stage
            const columnHeaderColors = {
              Lead: 'border-t-blue-500 bg-blue-50/50 dark:bg-blue-950/10',
              Qualified: 'border-t-violet-500 bg-violet-50/50 dark:bg-violet-950/10',
              Proposal: 'border-t-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/10',
              Negotiation: 'border-t-pink-500 bg-pink-50/50 dark:bg-pink-950/10',
              Won: 'border-t-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10',
              Lost: 'border-t-rose-500 bg-rose-50/50 dark:bg-rose-950/10'
            };

            const headingTextColor = {
              Lead: 'text-blue-700 dark:text-blue-400',
              Qualified: 'text-violet-700 dark:text-violet-400',
              Proposal: 'text-indigo-700 dark:text-indigo-400',
              Negotiation: 'text-pink-700 dark:text-pink-400',
              Won: 'text-emerald-700 dark:text-emerald-400',
              Lost: 'text-rose-700 dark:text-rose-400'
            };

            return (
              <div 
                key={stage} 
                className={`w-1/6 min-w-[220px] p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-col justify-start h-[550px] overflow-hidden ${columnHeaderColors[stage]}`}
              >
                {/* Stage Meta details */}
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800/80 mb-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
                    <span className={`${headingTextColor[stage]}`}>{stage}</span>
                    <span className="text-[10px] bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded-full text-zinc-650 dark:text-zinc-400">
                      {metrics.count}
                    </span>
                  </div>
                  <span className="font-extrabold text-zinc-900 dark:text-zinc-100">
                    ${metrics.sum.toLocaleString()}
                  </span>
                </div>

                {/* Sub-Card items */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1" id={`column-cards-${stage}`}>
                  {stageDeals.length === 0 ? (
                    <div className="h-24 rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-[10px] text-zinc-400 dark:text-zinc-500 font-sans text-center px-4">
                      No opportunities in {stage}
                    </div>
                  ) : (
                    stageDeals.map(deal => (
                      <div 
                        key={deal.id}
                        id={`deal-card-${deal.id}`}
                        className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg shadow-xs hover:border-zinc-400 dark:hover:border-zinc-700 hover:shadow-xs transition-all relative group"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start gap-1 justify-between">
                            <h4 
                              onClick={() => setActiveDrawerId(deal.id)}
                              className="font-bold text-zinc-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 text-xs tracking-tight cursor-pointer line-clamp-2"
                            >
                              {deal.title}
                            </h4>
                          </div>

                          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-tight">
                            <Building2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>{deal.customer_name}</span>
                          </div>

                          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs font-sans">
                            <span className="font-extrabold text-zinc-950 dark:text-zinc-100">
                              ${deal.amount.toLocaleString()}
                            </span>
                            <span className="text-[9px] text-zinc-400 font-mono flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-zinc-400" />
                              <span>{deal.expected_close_date}</span>
                            </span>
                          </div>

                          {/* Quick Interactive Slide Controls */}
                          <div className="pt-2 flex items-center justify-between gap-1 border-t border-zinc-150 dark:border-zinc-800/80 mt-1">
                            <button
                              disabled={stage === 'Lead'}
                              onClick={() => handleStepStage(deal.id, deal.stage, 'backward')}
                              className="p-1 rounded bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800/85 disabled:opacity-40"
                              title="Regression stage back"
                            >
                              <ArrowLeft className="w-3 h-3 text-zinc-500" />
                            </button>

                            {/* Dropdown switch shortcut */}
                            <select
                              className="text-[10px] bg-zinc-50 dark:bg-zinc-800 py-0.5 px-1 border border-zinc-200 dark:border-zinc-700 rounded text-zinc-650 dark:text-zinc-300"
                              value={deal.stage}
                              onChange={e => handleSelectStage(deal.id, e.target.value as DealStage)}
                            >
                              {PIPELINE_STAGES.map(st => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>

                            <button
                              disabled={stage === 'Lost'}
                              onClick={() => handleStepStage(deal.id, deal.stage, 'forward')}
                              className="p-1 rounded bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800/85 disabled:opacity-40"
                              title="Graduate pipeline stage"
                            >
                              <ArrowRight className="w-3 h-3 text-zinc-500" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DEAL DETAILS PANEL DRAWER */}
      {selectedDeal && (
        <div id="deal-detail-drawer" className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div onClick={() => setActiveDrawerId(null)} className="flex-1"></div>
          <div className="w-full max-w-sm h-full bg-white dark:bg-zinc-900 border-l border-zinc-250 dark:border-zinc-800 shadow-2xl flex flex-col justify-between">
            {/* Drawer Header */}
            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60 font-sans">
              <div className="flex items-center gap-2">
                <div className="p-2 h-10 w-10 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 dark:text-white text-xs sm:text-sm tracking-tight">{selectedDeal.title}</h3>
                  <p className="text-[10px] text-zinc-400">Sales pipeline contract</p>
                </div>
              </div>
              <button onClick={() => setActiveDrawerId(null)} className="p-1 text-zinc-400 hover:bg-zinc-100 rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Middle info list */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Deal opportunities metadata</h4>
                <div className="p-3 bg-zinc-50 dark:bg-zinc-800/40 border rounded-lg space-y-2">
                  <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-850">
                    <span className="text-zinc-500">Corporate Account</span>
                    <span className="font-semibold">{selectedDeal.customer_name}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-850">
                    <span className="text-zinc-500">Pipeline Stage</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedDeal.stage}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-100 dark:border-zinc-850">
                    <span className="text-zinc-500">Contract Value</span>
                    <span className="font-extrabold text-zinc-900 dark:text-zinc-100">${selectedDeal.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-zinc-500">Close Date Target</span>
                    <span className="font-semibold">{selectedDeal.expected_close_date}</span>
                  </div>
                </div>
              </div>

              {/* Notes within deal */}
              <div className="space-y-4 pt-4 border-t border-zinc-150 dark:border-zinc-800/80">
                <form onSubmit={handleCreateNote} className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Add Pipeline Memo</label>
                  <textarea
                    rows={2}
                    className="w-full text-xs p-2 bg-zinc-50 dark:bg-zinc-805 border border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white rounded-lg"
                    placeholder="Wrote down details from negotiation meetings..."
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <button type="submit" className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white font-semibold text-[10px] rounded cursor-pointer">
                      Save Memo
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {dealNotes.length === 0 ? (
                    <p className="text-[10px] text-zinc-400 text-center py-2">No custom memos associated with this opportunity contract.</p>
                  ) : (
                    dealNotes.map(n => (
                      <div key={n.id} className="p-2 bg-zinc-50 dark:bg-zinc-850 rounded border text-[11px]">
                        <p className="text-zinc-700 dark:text-zinc-300">{n.note}</p>
                        <div className="mt-1.5 flex justify-between text-[9px] text-zinc-400">
                          <span>Author: {n.created_by}</span>
                          <button type="button" onClick={() => onDeleteNote(n.id)} className="text-rose-500 hover:underline">Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="p-4 border-t border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex justify-between items-center text-xs">
              <span className="text-[10px] text-zinc-400">ID: {selectedDeal.id}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenEdit(selectedDeal)}
                  className="px-2.5 py-1 text-[11px] font-bold text-zinc-700 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-750 rounded"
                >
                  Edit details
                </button>
                {userRole === 'Admin' && (
                  <button
                    onClick={() => handleDelete(selectedDeal.id)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded cursor-pointer"
                  >
                    Delete Contract
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG MODAL: ADD / EDIT SALES OPPORTUNITY */}
      {showAddModal && (
        <div id="add-deal-modal-overlay" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 relative">
            <h3 className="text-base font-bold text-zinc-950 dark:text-white mb-4">
              {isEditing ? 'Modify Sales Deal' : 'Register Sales Opportunity'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Corporate Client Match</label>
                <select
                  required
                  disabled={isEditing}
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                  value={formFields.customer_id}
                  onChange={e => setFormFields({ ...formFields, customer_id: e.target.value })}
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.company_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Deal Title Name</label>
                <input
                  type="text"
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg font-semibold"
                  placeholder="Software License Server Provisioning"
                  value={formFields.title}
                  onChange={e => setFormFields({ ...formFields, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Valuation (Amount in USD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg text-sm font-bold"
                  value={formFields.amount}
                  onChange={e => setFormFields({ ...formFields, amount: Number(e.target.value) })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Pipeline Stage</label>
                  <select
                    className="w-full text-xs p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.stage}
                    onChange={e => setFormFields({ ...formFields, stage: e.target.value as DealStage })}
                  >
                    {PIPELINE_STAGES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Close Date Target</label>
                  <input
                    type="date"
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-lg"
                    value={formFields.expected_close_date}
                    onChange={e => setFormFields({ ...formFields, expected_close_date: e.target.value })}
                  />
                </div>
              </div>

              {/* Command controls */}
              <div className="pt-3 flex justify-end gap-3 border-t border-zinc-150 dark:border-zinc-800 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-650 dark:text-zinc-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Save Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
