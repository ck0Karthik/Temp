/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { Customer, Lead, Deal, CRMTask, Note, Activity, User, DealStage, TaskStatus, LeadStatus } from '../types';
import * as localDb from './storage';

// Base API Endpoint Configuration
const API_BASE = '/api';

/**
 * Helper to handle fetch responses elegantly with absolute fallback guards
 */
async function apiRequest<T>(
  url: string,
  options: RequestInit,
  fallbackFn: () => T
): Promise<T> {
  try {
    const response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (response.ok) {
      return await response.json() as T;
    }
    
    // If server returns error, revert to local mock file persistence
    console.warn(`API Server returned ${response.status} for ${url}. Reverting to local client storage database.`);
    return fallbackFn();
  } catch (error) {
    // If backend isn't mounted or network is offline, perform low-friction local fallback
    return fallbackFn();
  }
}

// -------------------------------------------------------------
// OPTIMISED CLIENT API LAYER EXPORTS (PAGE-WISE & COMPONENT-WISE)
// -------------------------------------------------------------

export const ApiService = {
  // 1. DYNAMIC AUTH & TESTING SWAPPING LAYER
  auth: {
    getUsers: async (): Promise<User[]> => {
      return apiRequest<User[]>('/users', { method: 'GET' }, localDb.getUsers);
    },
    getCurrentUser: async (): Promise<User | null> => {
      return apiRequest<User | null>('/users/current', { method: 'GET' }, localDb.getCurrentUser);
    },
    updateCurrentUser: async (user: User | null): Promise<void> => {
      return apiRequest<void>(
        '/users/current',
        { method: 'POST', body: JSON.stringify({ user }) },
        () => {
          localDb.saveCurrentUser(user);
        }
      );
    }
  },

  // 2. CORPORATE CLIENTS ENDPOINTS
  customers: {
    getAll: async (): Promise<Customer[]> => {
      return apiRequest<Customer[]>('/customers', { method: 'GET' }, localDb.getCustomers);
    },
    create: async (customer: Omit<Customer, 'id' | 'created_at'>, author: string): Promise<Customer> => {
      return apiRequest<Customer>(
        '/customers',
        { method: 'POST', body: JSON.stringify({ customer, author }) },
        () => localDb.addCustomer(customer, author)
      );
    },
    update: async (id: string, updates: Partial<Customer>, author: string): Promise<Customer> => {
      return apiRequest<Customer>(
        `/customers/${id}`,
        { method: 'PUT', body: JSON.stringify({ updates, author }) },
        () => localDb.updateCustomer(id, updates, author)
      );
    },
    delete: async (id: string, author: string): Promise<void> => {
      return apiRequest<void>(
        `/customers/${id}`,
        { method: 'DELETE', body: JSON.stringify({ author }) },
        () => {
          localDb.deleteCustomer(id, author);
        }
      );
    }
  },

  // 3. TARGET PROSPECTS / SALES LEADS ENDPOINTS
  leads: {
    getAll: async (): Promise<Lead[]> => {
      return apiRequest<Lead[]>('/leads', { method: 'GET' }, localDb.getLeads);
    },
    create: async (lead: Omit<Lead, 'id' | 'created_at'>, author: string): Promise<Lead> => {
      return apiRequest<Lead>(
        '/leads',
        { method: 'POST', body: JSON.stringify({ lead, author }) },
        () => localDb.addLead(lead, author)
      );
    },
    update: async (id: string, updates: Partial<Lead>, author: string): Promise<Lead> => {
      return apiRequest<Lead>(
        `/leads/${id}`,
        { method: 'PUT', body: JSON.stringify({ updates, author }) },
        () => localDb.updateLead(id, updates, author)
      );
    },
    convert: async (
      id: string,
      dealTitle: string,
      dealAmount: number,
      expectedCloseDate: string,
      author: string
    ): Promise<void> => {
      return apiRequest<void>(
        `/leads/${id}/convert`,
        {
          method: 'POST',
          body: JSON.stringify({ dealTitle, dealAmount, expectedCloseDate, author }),
        },
        () => {
          localDb.convertLead(id, dealTitle, dealAmount, expectedCloseDate, author);
        }
      );
    },
    delete: async (id: string, author: string): Promise<void> => {
      return apiRequest<void>(
        `/leads/${id}`,
        { method: 'DELETE', body: JSON.stringify({ author }) },
        () => {
          localDb.deleteLead(id, author);
        }
      );
    }
  },

  // 4. SALES DEALS / PIPELINE OPERATIONS
  deals: {
    getAll: async (): Promise<Deal[]> => {
      return apiRequest<Deal[]>('/deals', { method: 'GET' }, localDb.getDeals);
    },
    create: async (deal: Omit<Deal, 'id' | 'created_at'>, author: string): Promise<Deal> => {
      return apiRequest<Deal>(
        '/deals',
        { method: 'POST', body: JSON.stringify({ deal, author }) },
        () => localDb.addDeal(deal, author)
      );
    },
    update: async (id: string, updates: Partial<Deal>, author: string): Promise<Deal> => {
      return apiRequest<Deal>(
        `/deals/${id}`,
        { method: 'PUT', body: JSON.stringify({ updates, author }) },
        () => localDb.updateDeal(id, updates, author)
      );
    },
    delete: async (id: string, author: string): Promise<void> => {
      return apiRequest<void>(
        `/deals/${id}`,
        { method: 'DELETE', body: JSON.stringify({ author }) },
        () => {
          localDb.deleteDeal(id, author);
        }
      );
    }
  },

  // 5. FOLLOW-UP DELIVERABLES & TASKS ENDPOINTS
  tasks: {
    getAll: async (): Promise<CRMTask[]> => {
      return apiRequest<CRMTask[]>('/tasks', { method: 'GET' }, localDb.getTasks);
    },
    create: async (task: Omit<CRMTask, 'id' | 'created_at'>, author: string): Promise<CRMTask> => {
      return apiRequest<CRMTask>(
        '/tasks',
        { method: 'POST', body: JSON.stringify({ task, author }) },
        () => localDb.addTask(task, author)
      );
    },
    update: async (id: string, updates: Partial<CRMTask>, author: string): Promise<CRMTask> => {
      return apiRequest<CRMTask>(
        `/tasks/${id}`,
        { method: 'PUT', body: JSON.stringify({ updates, author }) },
        () => localDb.updateTask(id, updates, author)
      );
    },
    delete: async (id: string, author: string): Promise<void> => {
      return apiRequest<void>(
        `/tasks/${id}`,
        { method: 'DELETE', body: JSON.stringify({ author }) },
        () => {
          localDb.deleteTask(id, author);
        }
      );
    }
  },

  // 6. ASSOCIATED NOTES / DISCUSSIONS TIMELINE
  notes: {
    getAll: async (): Promise<Note[]> => {
      return apiRequest<Note[]>('/notes', { method: 'GET' }, localDb.getNotes);
    },
    create: async (
      entity_type: 'customer' | 'lead' | 'deal',
      entity_id: string,
      text: string,
      author: string
    ): Promise<Note> => {
      return apiRequest<Note>(
        '/notes',
        { method: 'POST', body: JSON.stringify({ entity_type, entity_id, text, author }) },
        () => localDb.addNote(entity_type, entity_id, text, author)
      );
    },
    delete: async (id: string, author: string): Promise<void> => {
      return apiRequest<void>(
        `/notes/${id}`,
        { method: 'DELETE', body: JSON.stringify({ author }) },
        () => {
          localDb.deleteNote(id, author);
        }
      );
    }
  },

  // 7. SYSTEM AUDIT TRAILSFEED LOGS
  activities: {
    getAll: async (): Promise<Activity[]> => {
      return apiRequest<Activity[]>('/activities', { method: 'GET' }, localDb.getActivities);
    }
  }
};
