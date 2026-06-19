/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Customer, Lead, Deal, CRMTask, Note, Activity, User } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'admin@crm.com',
    role: 'Admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    password: 'admin123'
  },
  {
    id: '2',
    name: 'Sarah Smith',
    email: 'sales@crm.com',
    role: 'Sales Executive',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    password: 'sales123'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    company_name: 'Acme Corp',
    contact_name: 'Wile E. Coyote',
    email: 'wcoyote@acme.com',
    phone: '+1 (555) 0192-384',
    industry: 'Manufacturing',
    website: 'https://acme.com',
    address: '123 Desert Canyon Road, Phoenix, AZ 85001',
    status: 'Active',
    owner: 'John Doe',
    created_at: '2026-04-10T09:30:00Z'
  },
  {
    id: 'cust-2',
    company_name: 'Cyberdyne Systems',
    contact_name: 'Miles Dyson',
    email: 'mdyson@cyberdyne.co',
    phone: '+1 (555) 0148-922',
    industry: 'Technology',
    website: 'https://cyberdyne.co',
    address: '2029 Judgement Day Blvd, Los Angeles, CA 90025',
    status: 'Active',
    owner: 'Sarah Smith',
    created_at: '2026-05-01T14:15:00Z'
  },
  {
    id: 'cust-3',
    company_name: 'Initech LLC',
    contact_name: 'Peter Gibbons',
    email: 'pgibbons@initech.io',
    phone: '+1 (555) 0132-751',
    industry: 'Software',
    website: 'https://initech.io',
    address: '4120 Freemont Ave, Austin, TX 78759',
    status: 'Pending',
    owner: 'Sarah Smith',
    created_at: '2026-05-20T11:00:00Z'
  },
  {
    id: 'cust-4',
    company_name: 'Stark Industries',
    contact_name: 'Pepper Potts',
    email: 'ppotts@stark.com',
    phone: '+1 (555) 0188-444',
    industry: 'Aerospace',
    website: 'https://stark.com',
    address: '10880 El Rocko Way, Malibu, CA 90265',
    status: 'Active',
    owner: 'John Doe',
    created_at: '2026-03-15T08:45:00Z'
  },
  {
    id: 'cust-5',
    company_name: 'Umbrella Corporation',
    contact_name: 'Albert Wesker',
    email: 'awesker@umbrella.com',
    phone: '+1 (555) 0166-666',
    industry: 'BioTech',
    website: 'https://umbrella.com',
    address: '500 Raccoon City Underground, Chicago, IL 60601',
    status: 'Inactive',
    owner: 'Sarah Smith',
    created_at: '2026-01-10T10:20:00Z'
  }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Bruce Wayne',
    company: 'Wayne Enterprises',
    email: 'bwayne@waynecorp.com',
    phone: '+1 (555) 0112-911',
    source: 'Referral',
    status: 'New',
    assigned_to: 'John Doe',
    created_at: '2026-06-15T16:00:00Z'
  },
  {
    id: 'lead-2',
    name: 'Eldon Tyrell',
    company: 'Tyrell Corp',
    email: 'etyrell@tyrell.io',
    phone: '+1 (555) 0152-442',
    source: 'Website',
    status: 'Contacted',
    assigned_to: 'Sarah Smith',
    created_at: '2026-06-14T10:30:00Z'
  },
  {
    id: 'lead-3',
    name: 'Charles Xavier',
    company: 'Xavier Academy',
    email: 'professor@x-academy.edu',
    phone: '+1 (555) 0199-100',
    source: 'Social Media',
    status: 'Qualified',
    assigned_to: 'John Doe',
    created_at: '2026-06-10T13:10:00Z'
  },
  {
    id: 'lead-4',
    name: 'Bruce Banner',
    company: 'Gamma Labs',
    email: 'hulk@gammalabs.org',
    phone: '+1 (555) 0144-800',
    source: 'Cold Calling',
    status: 'New',
    assigned_to: 'Sarah Smith',
    created_at: '2026-06-16T15:45:00Z'
  },
  {
    id: 'lead-5',
    name: 'Selina Kyle',
    company: 'Gotham Galleries',
    email: 'cat@kylefinearts.com',
    phone: '+1 (555) 0100-333',
    source: 'Advertisement',
    status: 'Lost',
    assigned_to: 'Sarah Smith',
    created_at: '2026-06-01T09:00:00Z'
  }
];

export const INITIAL_DEALS: Deal[] = [
  {
    id: 'deal-1',
    customer_id: 'cust-1',
    title: 'Acme Cloud CRM Integration',
    amount: 45000,
    stage: 'Proposal',
    expected_close_date: '2026-07-15',
    created_at: '2026-04-12T10:00:00Z'
  },
  {
    id: 'deal-2',
    customer_id: 'cust-2',
    title: 'Cyberdyne Neural Net Server License',
    amount: 120000,
    stage: 'Negotiation',
    expected_close_date: '2026-08-01',
    created_at: '2026-05-02T15:00:00Z'
  },
  {
    id: 'deal-3',
    customer_id: 'cust-4',
    title: 'Stark Repulsor Fleet Supply Agreement',
    amount: 350000,
    stage: 'Won',
    expected_close_date: '2026-06-12',
    created_at: '2026-03-16T09:00:00Z'
  },
  {
    id: 'deal-4',
    customer_id: 'cust-3',
    title: 'Initech Y2K Audit Services',
    amount: 15000,
    stage: 'Qualified',
    expected_close_date: '2026-06-30',
    created_at: '2026-05-21T11:30:00Z'
  },
  {
    id: 'deal-5',
    customer_id: 'cust-5',
    title: 'Umbrella Vaccine Logistics System',
    amount: 80000,
    stage: 'Lost',
    expected_close_date: '2026-03-30',
    created_at: '2026-01-11T11:00:00Z'
  }
];

export const INITIAL_TASKS: CRMTask[] = [
  {
    id: 'task-1',
    title: 'Call Stark Industries to draft master agreement',
    description: 'Follow up with Pepper Potts regarding licensing terms. They approved the final quote but need custom indemnity boilerplate.',
    priority: 'High',
    status: 'Pending',
    due_date: '2026-06-25',
    assigned_to: 'John Doe',
    entity_type: 'customer',
    entity_id: 'cust-4',
    entity_name: 'Stark Industries',
    created_at: '2026-06-10T09:00:00Z'
  },
  {
    id: 'task-2',
    title: 'Send pitch presentation to Tyrell Corp',
    description: 'Tailor executive deck to highlight our human-resources performance monitoring suite. Emphasize tracking under extreme conditions.',
    priority: 'Medium',
    status: 'In Progress',
    due_date: '2026-06-21',
    assigned_to: 'Sarah Smith',
    entity_type: 'lead',
    entity_id: 'lead-2',
    entity_name: 'Tyrell Corp',
    created_at: '2026-06-14T11:00:00Z'
  },
  {
    id: 'task-3',
    title: 'Schedule demo with Xavier Academy',
    description: 'Initial touchpoint went well. Set up screen share to demonstrate group scheduling and dashboard filters.',
    priority: 'Low',
    status: 'Completed',
    due_date: '2026-06-12',
    assigned_to: 'John Doe',
    entity_type: 'lead',
    entity_id: 'lead-3',
    entity_name: 'Xavier Academy',
    created_at: '2026-06-10T14:00:00Z'
  },
  {
    id: 'task-4',
    title: 'Review contract terms with Cyberdyne',
    description: 'Legal review. Ensure the auto-shutoff security clause does not liability-lock our hosting infrastructure.',
    priority: 'High',
    status: 'In Progress',
    due_date: '2026-06-20',
    assigned_to: 'Sarah Smith',
    entity_type: 'deal',
    entity_id: 'deal-2',
    entity_name: 'Cyberdyne Neural Net Server License',
    created_at: '2026-05-15T10:00:00Z'
  },
  {
    id: 'task-5',
    title: 'Follow up with Acme Corp on pricing',
    description: 'Wile E. Coyote asked for customizable volume discounts on gravity-generators and giant rubber bands.',
    priority: 'Medium',
    status: 'Pending',
    due_date: '2026-06-23',
    assigned_to: 'John Doe',
    entity_type: 'customer',
    entity_id: 'cust-1',
    entity_name: 'Acme Corp',
    created_at: '2026-06-16T12:00:00Z'
  }
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    entity_type: 'customer',
    entity_id: 'cust-4',
    note: 'Tony Stark requested the Repulsor Fleet proposal to be sent via secure channels. Prefers super quick turnarounds; does not like paper.',
    created_by: 'John Doe',
    created_at: '2026-03-20T14:35:00Z'
  },
  {
    id: 'note-2',
    entity_type: 'customer',
    entity_id: 'cust-2',
    note: 'The client is slightly skeptical about the automatic AI safety shutoffs, but we reassured Miles Dyson that granular manual overrides exist.',
    created_by: 'Sarah Smith',
    created_at: '2026-05-02T16:40:00Z'
  },
  {
    id: 'note-3',
    entity_type: 'lead',
    entity_id: 'lead-2',
    note: 'Demands strict security. Replicants require persistent telemetry logs in their profile tabs.',
    created_by: 'Sarah Smith',
    created_at: '2026-06-14T11:45:00Z'
  },
  {
    id: 'note-4',
    entity_type: 'deal',
    entity_id: 'deal-1',
    note: 'Initial budget of $50,000 was trimmed by CFO to $45,000, but they agreed to sign an 18-month duration in exchange.',
    created_by: 'John Doe',
    created_at: '2026-04-15T15:20:00Z'
  }
];

export const INITIAL_ACTIVITIES: Activity[] = [
  {
    id: 'act-1',
    entity_type: 'system',
    activity_type: 'Creation',
    description: 'System loaded from initial configuration blueprint.',
    created_by: 'System',
    created_at: '2026-06-01T08:00:00Z'
  },
  {
    id: 'act-2',
    entity_type: 'customer',
    entity_id: 'cust-4',
    entity_name: 'Stark Industries',
    activity_type: 'Meeting',
    description: 'Negotiation call with Pepper Potts. Discussed repulsor technology pricing model.',
    created_by: 'John Doe',
    created_at: '2026-06-10T10:15:00Z'
  },
  {
    id: 'act-3',
    entity_type: 'deal',
    entity_id: 'deal-3',
    entity_name: 'Stark Repulsor Fleet Supply Agreement',
    activity_type: 'Deal Won',
    description: 'Stark Industries signed the master services contract! Deal won at $350,000!',
    created_by: 'John Doe',
    created_at: '2026-06-12T17:30:00Z'
  },
  {
    id: 'act-4',
    entity_type: 'lead',
    entity_id: 'lead-2',
    entity_name: 'Tyrell Corp',
    activity_type: 'Call',
    description: 'Completed outbound introductory call to Eldon Tyrell regarding replicant metrics.',
    created_by: 'Sarah Smith',
    created_at: '2026-06-14T10:45:00Z'
  },
  {
    id: 'act-5',
    entity_type: 'lead',
    entity_id: 'lead-3',
    entity_name: 'Xavier Academy',
    activity_type: 'Task Completion',
    description: 'Task Completed: Demo scheduled with Professor Charles Xavier.',
    created_by: 'John Doe',
    created_at: '2026-06-15T09:20:00Z'
  },
  {
    id: 'act-6',
    entity_type: 'lead',
    entity_id: 'lead-1',
    entity_name: 'Wayne Enterprises',
    activity_type: 'Call',
    description: 'Left a voicemail for Alfred Pennyworth. Seeking callback regarding Wayne tech stack audits.',
    created_by: 'John Doe',
    created_at: '2026-06-16T14:30:00Z'
  }
];
