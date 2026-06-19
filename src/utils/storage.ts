/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Customer, Lead, Deal, CRMTask, Note, Activity, User, DealStage, LeadStatus, TaskStatus, CustomerStatus } from '../types';
import {
  INITIAL_USERS,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_DEALS,
  INITIAL_TASKS,
  INITIAL_NOTES,
  INITIAL_ACTIVITIES
} from '../data/mockData';

const KEYS = {
  USERS: 'apex_crm_users',
  CUSTOMERS: 'apex_crm_customers',
  LEADS: 'apex_crm_leads',
  DEALS: 'apex_crm_deals',
  TASKS: 'apex_crm_tasks',
  NOTES: 'apex_crm_notes',
  ACTIVITIES: 'apex_crm_activities',
  CURRENT_USER: 'apex_crm_current_user',
  THEME: 'apex_crm_theme'
};

export function initializeCRM(): void {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem(KEYS.CUSTOMERS)) {
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
  }
  if (!localStorage.getItem(KEYS.LEADS)) {
    localStorage.setItem(KEYS.LEADS, JSON.stringify(INITIAL_LEADS));
  }
  if (!localStorage.getItem(KEYS.DEALS)) {
    localStorage.setItem(KEYS.DEALS, JSON.stringify(INITIAL_DEALS));
  }
  if (!localStorage.getItem(KEYS.TASKS)) {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(INITIAL_TASKS));
  }
  if (!localStorage.getItem(KEYS.NOTES)) {
    localStorage.setItem(KEYS.NOTES, JSON.stringify(INITIAL_NOTES));
  }
  if (!localStorage.getItem(KEYS.ACTIVITIES)) {
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
  }
  if (!localStorage.getItem(KEYS.CURRENT_USER)) {
    // Default to Admin John Doe
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(INITIAL_USERS[0]));
  }
  if (!localStorage.getItem(KEYS.THEME)) {
    localStorage.setItem(KEYS.THEME, 'light');
  }
}

// Low-level Getters
export function getUsers(): User[] {
  return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
}

export function getCustomers(): Customer[] {
  return JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
}

export function getLeads(): Lead[] {
  return JSON.parse(localStorage.getItem(KEYS.LEADS) || '[]');
}

export function getDeals(): Deal[] {
  return JSON.parse(localStorage.getItem(KEYS.DEALS) || '[]');
}

export function getTasks(): CRMTask[] {
  return JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
}

export function getNotes(): Note[] {
  return JSON.parse(localStorage.getItem(KEYS.NOTES) || '[]');
}

export function getActivities(): Activity[] {
  const list: Activity[] = JSON.parse(localStorage.getItem(KEYS.ACTIVITIES) || '[]');
  // Sort descending by date
  return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function getCurrentUser(): User | null {
  const user = localStorage.getItem(KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
}

export function saveCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }
}

export function getTheme(): 'light' | 'dark' {
  return (localStorage.getItem(KEYS.THEME) as 'light' | 'dark') || 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(KEYS.THEME, theme);
}

// System Log / Activity Recorder
export function logActivity(
  entity_type: 'customer' | 'lead' | 'deal' | 'system',
  entity_id: string | undefined,
  entity_name: string | undefined,
  activity_type: Activity['activity_type'],
  description: string,
  created_by: string
): Activity {
  const activities = getActivities();
  const newActivity: Activity = {
    id: 'act-' + Date.now() + Math.random().toString(36).substr(2, 4),
    entity_type,
    entity_id,
    entity_name,
    activity_type,
    description,
    created_by,
    created_at: new Date().toISOString()
  };
  localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify([newActivity, ...activities]));
  return newActivity;
}

// CUSTOMERS OPERATIONS
export function addCustomer(cust: Omit<Customer, 'id' | 'created_at'>, authorName: string): Customer {
  const customers = getCustomers();
  const newCustomer: Customer = {
    ...cust,
    id: 'cust-' + Date.now(),
    created_at: new Date().toISOString()
  };
  customers.push(newCustomer);
  localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
  logActivity('customer', newCustomer.id, newCustomer.company_name, 'Creation', `Created customer profile for ${newCustomer.company_name}`, authorName);
  return newCustomer;
}

export function updateCustomer(id: string, updates: Partial<Customer>, authorName: string): Customer {
  const customers = getCustomers();
  const index = customers.findIndex(c => c.id === id);
  if (index === -1) throw new Error('Customer not found');
  
  const original = customers[index];
  const updated = { ...original, ...updates };
  customers[index] = updated;
  localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));

  // Determine what changed for high fidelity activity feed logs
  let changesList: string[] = [];
  if (updates.status && updates.status !== original.status) {
    changesList.push(`status changed to ${updates.status}`);
  }
  if (updates.contact_name && updates.contact_name !== original.contact_name) {
    changesList.push(`contact changed to ${updates.contact_name}`);
  }
  if (updates.company_name && updates.company_name !== original.company_name) {
    changesList.push(`company name changed to ${updates.company_name}`);
  }
  
  const desc = changesList.length > 0
    ? `Updated customer ${updated.company_name} (${changesList.join(', ')})`
    : `Updated profile details for customer ${updated.company_name}`;

  logActivity('customer', id, updated.company_name, 'Status Change', desc, authorName);
  return updated;
}

export function deleteCustomer(id: string, authorName: string): void {
  const customers = getCustomers();
  const target = customers.find(c => c.id === id);
  if (!target) return;
  const filtered = customers.filter(c => c.id !== id);
  localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(filtered));
  logActivity('customer', id, target.company_name, 'Status Change', `Deleted customer ${target.company_name}`, authorName);

  // Clean cascading deals & notes if desired, or keep orphan identifiers
}

// LEADS OPERATIONS
export function addLead(leadData: Omit<Lead, 'id' | 'created_at'>, authorName: string): Lead {
  const leads = getLeads();
  const newLead: Lead = {
    ...leadData,
    id: 'lead-' + Date.now(),
    created_at: new Date().toISOString()
  };
  leads.push(newLead);
  localStorage.setItem(KEYS.LEADS, JSON.stringify(leads));
  logActivity('lead', newLead.id, newLead.company, 'Creation', `Logged incoming hot lead: ${newLead.name} (${newLead.company})`, authorName);
  return newLead;
}

export function updateLead(id: string, updates: Partial<Lead>, authorName: string): Lead {
  const leads = getLeads();
  const index = leads.findIndex(l => l.id === id);
  if (index === -1) throw new Error('Lead not found');

  const original = leads[index];
  const updated = { ...original, ...updates };
  leads[index] = updated;
  localStorage.setItem(KEYS.LEADS, JSON.stringify(leads));

  let statusText = '';
  if (updates.status && updates.status !== original.status) {
    statusText = ` (moved status to ${updates.status})`;
  }

  logActivity('lead', id, updated.company, 'Status Change', `Updated lead card details for ${updated.name}${statusText}`, authorName);
  return updated;
}

export function deleteLead(id: string, authorName: string): void {
  const leads = getLeads();
  const target = leads.find(l => l.id === id);
  if (!target) return;
  const filtered = leads.filter(l => l.id !== id);
  localStorage.setItem(KEYS.LEADS, JSON.stringify(filtered));
  logActivity('lead', id, target.company, 'Status Change', `Removed lead card for ${target.name}`, authorName);
}

// Convert Lead: Creates customer + and optionally creates a primary deal
export function convertLead(
  leadId: string,
  dealTitle: string,
  dealAmount: number,
  expectedCloseDate: string,
  authorName: string
): { customer: Customer; deal?: Deal } {
  const leads = getLeads();
  const leadIndex = leads.findIndex(l => l.id === leadId);
  if (leadIndex === -1) throw new Error('Lead not found');

  const lead = leads[leadIndex];
  
  // 1. Create Customer
  const createdCustomer = addCustomer({
    company_name: lead.company,
    contact_name: lead.name,
    email: lead.email,
    phone: lead.phone,
    industry: 'Other', // default fallback
    website: '',
    address: '',
    status: 'Active',
    owner: lead.assigned_to || authorName
  }, authorName);

  // 2. Create Deal if title/amount is provided
  let createdDeal: Deal | undefined;
  if (dealTitle && dealAmount > 0) {
    createdDeal = addDeal({
      customer_id: createdCustomer.id,
      title: dealTitle,
      amount: dealAmount,
      stage: 'Lead',
      expected_close_date: expectedCloseDate
    }, authorName);
  }

  // 3. Mark Lead as Converted (we can delete or set lead status to Qualified)
  lead.status = 'Qualified';
  leads[leadIndex] = lead;
  localStorage.setItem(KEYS.LEADS, JSON.stringify(leads));

  // Log summary activity
  logActivity(
    'lead',
    leadId,
    lead.company,
    'Lead Conversion',
    `Successfully qualified and converted lead ${lead.name} (${lead.company}) to active Customer! ${createdDeal ? 'Created deal: ' + createdDeal.title : ''}`,
    authorName
  );

  return { customer: createdCustomer, deal: createdDeal };
}

// DEALS OPERATIONS
export function addDeal(dealData: Omit<Deal, 'id' | 'created_at'>, authorName: string): Deal {
  const deals = getDeals();
  const customers = getCustomers();
  const matchedCust = customers.find(c => c.id === dealData.customer_id);

  const newDeal: Deal = {
    ...dealData,
    id: 'deal-' + Date.now(),
    customer_name: matchedCust?.company_name || 'Prospect Client',
    created_at: new Date().toISOString()
  };
  deals.push(newDeal);
  localStorage.setItem(KEYS.DEALS, JSON.stringify(deals));
  logActivity('deal', newDeal.id, newDeal.title, 'Creation', `Registered a new sales opportunity: ${newDeal.title} ($${newDeal.amount.toLocaleString()})`, authorName);
  return newDeal;
}

export function updateDeal(id: string, updates: Partial<Deal>, authorName: string): Deal {
  const deals = getDeals();
  const index = deals.findIndex(d => d.id === id);
  if (index === -1) throw new Error('Deal not found');

  const original = deals[index];
  const updated = { ...original, ...updates };

  if (updates.customer_id && updates.customer_id !== original.customer_id) {
    const customers = getCustomers();
    const matched = customers.find(c => c.id === updates.customer_id);
    if (matched) {
      updated.customer_name = matched.company_name;
    }
  }

  deals[index] = updated;
  localStorage.setItem(KEYS.DEALS, JSON.stringify(deals));

  // Create descriptive activity if stage changes
  if (updates.stage && updates.stage !== original.stage) {
    const activityType: Activity['activity_type'] =
      updates.stage === 'Won' ? 'Deal Won' : updates.stage === 'Lost' ? 'Deal Lost' : 'Status Change';
    
    logActivity('deal', id, updated.title, activityType, `Moved deal stage of "${updated.title}" to [${updates.stage}]`, authorName);
  } else {
    logActivity('deal', id, updated.title, 'Status Change', `Updated sales details for deal "${updated.title}"`, authorName);
  }

  return updated;
}

export function deleteDeal(id: string, authorName: string): void {
  const deals = getDeals();
  const target = deals.find(d => d.id === id);
  if (!target) return;
  const filtered = deals.filter(d => d.id !== id);
  localStorage.setItem(KEYS.DEALS, JSON.stringify(filtered));
  logActivity('deal', id, target.title, 'Status Change', `Removed sales deal "${target.title}"`, authorName);
}

// TASKS OPERATIONS
export function addTask(taskData: Omit<CRMTask, 'id' | 'created_at'>, authorName: string): CRMTask {
  const tasks = getTasks();
  const newTask: CRMTask = {
    ...taskData,
    id: 'task-' + Date.now(),
    created_at: new Date().toISOString()
  };
  tasks.push(newTask);
  localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  logActivity('system', newTask.id, newTask.title, 'Creation', `Created a task: "${newTask.title}" assigned to ${newTask.assigned_to}`, authorName);
  return newTask;
}

export function updateTask(id: string, updates: Partial<CRMTask>, authorName: string): CRMTask {
  const tasks = getTasks();
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) throw new Error('Task not found');

  const original = tasks[index];
  const updated = { ...original, ...updates };
  tasks[index] = updated;
  localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));

  if (updates.status && updates.status !== original.status) {
    if (updates.status === 'Completed') {
      logActivity('system', id, updated.title, 'Task Completion', `Completed task: "${updated.title}"`, authorName);
    } else {
      logActivity('system', id, updated.title, 'Status Change', `Marked task "${updated.title}" as ${updates.status}`, authorName);
    }
  } else {
    logActivity('system', id, updated.title, 'Status Change', `Details of task "${updated.title}" were updated`, authorName);
  }

  return updated;
}

export function deleteTask(id: string, authorName: string): void {
  const tasks = getTasks();
  const target = tasks.find(t => t.id === id);
  if (!target) return;
  const filtered = tasks.filter(t => t.id !== id);
  localStorage.setItem(KEYS.TASKS, JSON.stringify(filtered));
  logActivity('system', id, target.title, 'Status Change', `Removed task "${target.title}"`, authorName);
}

// NOTES OPERATIONS
export function addNote(entity_type: Note['entity_type'], entity_id: string, comment: string, authorName: string): Note {
  const notes = getNotes();
  const newNote: Note = {
    id: 'note-' + Date.now() + Math.random().toString(36).substr(2, 4),
    entity_type,
    entity_id,
    note: comment,
    created_by: authorName,
    created_at: new Date().toISOString()
  };
  notes.push(newNote);
  localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));

  // Determine friendly entity description for activity feed
  let targetDesc = 'item';
  if (entity_type === 'customer') {
    const items = getCustomers();
    targetDesc = items.find(i => i.id === entity_id)?.company_name || 'Customer';
  } else if (entity_type === 'lead') {
    const items = getLeads();
    targetDesc = items.find(i => i.id === entity_id)?.company || 'Lead';
  } else if (entity_type === 'deal') {
    const items = getDeals();
    targetDesc = items.find(i => i.id === entity_id)?.title || 'Deal';
  }

  logActivity(entity_type, entity_id, targetDesc, 'Note Added', `Added an internal memo to ${entity_type} "${targetDesc}"`, authorName);
  return newNote;
}

export function deleteNote(id: string, authorName: string): void {
  const notes = getNotes();
  const target = notes.find(n => n.id === id);
  if (!target) return;
  const filtered = notes.filter(n => n.id !== id);
  localStorage.setItem(KEYS.NOTES, JSON.stringify(filtered));

  logActivity(target.entity_type, target.entity_id, undefined, 'Status Change', `Removed an internal memo`, authorName);
}
