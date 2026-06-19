/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Sales Executive';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  password?: string; // Stored in mock database
}

export type CustomerStatus = 'Active' | 'Inactive' | 'Pending';

export interface Customer {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  industry: string;
  website: string;
  address: string;
  status: CustomerStatus;
  owner: string; // User ID or Name
  created_at: string;
}

export type LeadSource = 'Website' | 'Referral' | 'Social Media' | 'Advertisement' | 'Cold Calling';
export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Lost';

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  assigned_to: string; // User Name or ID
  created_at: string;
}

export type DealStage = 'Lead' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';

export interface Deal {
  id: string;
  customer_id: string; // Links to Customer
  customer_name?: string; // Cached for easy listing
  title: string;
  amount: number;
  stage: DealStage;
  expected_close_date: string;
  created_at: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface CRMTask {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string;
  assigned_to: string; // User Name
  entity_type?: 'customer' | 'lead' | 'deal';
  entity_id?: string;
  entity_name?: string;
  created_at: string;
}

export interface Note {
  id: string;
  entity_type: 'customer' | 'lead' | 'deal';
  entity_id: string;
  note: string;
  created_by: string; // User Name
  created_at: string;
}

export type ActivityType = 'Call' | 'Email' | 'Meeting' | 'Status Change' | 'Task Completion' | 'Note Added' | 'Lead Conversion' | 'Deal Won' | 'Deal Lost' | 'Creation';

export interface Activity {
  id: string;
  entity_type: 'customer' | 'lead' | 'deal' | 'system';
  entity_id?: string;
  entity_name?: string;
  activity_type: ActivityType;
  description: string;
  created_by: string; // User Name
  created_at: string;
}
