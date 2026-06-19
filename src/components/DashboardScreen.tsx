/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Customer, Lead, Deal, Activity } from '../types';
import { DashboardCharts } from './DashboardCharts';
import { Users, Target, Rocket, Award, Bell } from 'lucide-react';

interface DashboardScreenProps {
  customers: Customer[];
  leads: Lead[];
  deals: Deal[];
  activities: Activity[];
  isDark: boolean;
  onNavigate: (tab: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  customers,
  leads,
  deals,
  activities,
  isDark,
  onNavigate
}) => {

  // Dynamic KPI Calculations
  const kpis = useMemo(() => {
    // Total registered customers
    const totalCustomers = customers.length;
    
    // Total unqualified/active leads
    const totalLeads = leads.filter(l => l.status !== 'Lost').length;
    
    // Total ongoing negotiable sales pipeline deals
    const openDeals = deals.filter(d => d.stage !== 'Won' && d.stage !== 'Lost').length;

    // Direct sum of won sales deals
    const closedRevenue = deals
      .filter(d => d.stage === 'Won')
      .reduce((sum, d) => sum + d.amount, 0);

    return {
      totalCustomers,
      totalLeads,
      openDeals,
      closedRevenue
    };
  }, [customers, leads, deals]);

  // Retrieve top 7 actions formatted nicely
  const recentActivities = useMemo(() => {
    return activities.slice(0, 7);
  }, [activities]);

  const getActivityColor = (type: Activity['activity_type']) => {
    switch (type) {
      case 'Creation': return 'bg-blue-500';
      case 'Lead Conversion': return 'bg-emerald-500 text-white';
      case 'Deal Won': return 'bg-emerald-600';
      case 'Deal Lost': return 'bg-rose-500';
      case 'Note Added': return 'bg-indigo-500';
      case 'Task Completion': return 'bg-violet-500';
      default: return 'bg-zinc-400';
    }
  };

  return (
    <div className="space-y-6" id="dashboard-screen-root">
      {/* Page Title & Quick Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white font-sans sm:text-2xl">Sales Management Hub</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Real-time indicators, revenue breakdowns, and team lifecycle tracking.</p>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-cards-grid">
        {/* Card 1: Customers */}
        <div 
          onClick={() => onNavigate('Customers')}
          className="p-5 rounded-xl border bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-indigo-500 dark:hover:border-indigo-500 cursor-pointer transition-all group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Active Customers</span>
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-100 group-hover:text-indigo-700 transition-colors">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">{kpis.totalCustomers}</h3>
            <p className="text-[10px] text-zinc-400 mt-1">Corporate clients verified</p>
          </div>
        </div>

        {/* Card 2: Leads */}
        <div 
          onClick={() => onNavigate('Leads')}
          className="p-5 rounded-xl border bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-emerald-500 dark:hover:border-emerald-500 cursor-pointer transition-all group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Active Leads</span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-100 group-hover:text-emerald-750 transition-colors">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">{kpis.totalLeads}</h3>
            <p className="text-[10px] text-zinc-400 mt-1">Potential business accounts</p>
          </div>
        </div>

        {/* Card 3: Opportunities */}
        <div 
          onClick={() => onNavigate('Deals')}
          className="p-5 rounded-xl border bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-violet-500 dark:hover:border-violet-500 cursor-pointer transition-all group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Open Pipeline Opportunities</span>
            <div className="p-2 rounded-lg bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 group-hover:bg-violet-100 group-hover:text-violet-750 transition-colors">
              <Rocket className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">{kpis.openDeals}</h3>
            <p className="text-[10px] text-zinc-400 mt-1">Deals in bidding & negotiation</p>
          </div>
        </div>

        {/* Card 4: Revenue */}
        <div className="p-5 rounded-xl border bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xs transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Won Revenue Closed</span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-550 tracking-tight">
              ${kpis.closedRevenue.toLocaleString()}
            </h3>
            <p className="text-[10px] text-zinc-400 mt-1">Directly won deals valuation</p>
          </div>
        </div>
      </div>

      {/* CHARTS CONTAINER */}
      <DashboardCharts deals={deals} leads={leads} isDark={isDark} />

      {/* LOWER SECTION: ACTIVITY FEED */}
      <div className="grid grid-cols-1 gap-6" id="dashboard-recent-activities-row">
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600" />
              <h3 className="font-semibold text-zinc-950 dark:text-white text-base">Interactive Activity Timeline</h3>
            </div>
            <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Chronological Logs</span>
          </div>

          <div className="flow-root" id="activity-timeline-feed">
            <ul className="-mb-8">
              {recentActivities.map((activity, idx) => {
                const isLast = idx === recentActivities.length - 1;
                return (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {!isLast && (
                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-zinc-200 dark:bg-zinc-800" aria-hidden="true"></span>
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-zinc-900 text-xs font-bold text-white ${getActivityColor(activity.activity_type)}`}>
                            {activity.activity_type.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-zinc-700 dark:text-zinc-300 font-sans">
                              {activity.description}{' '}
                              {activity.entity_name && (
                                <strong className="font-semibold text-zinc-950 dark:text-zinc-100">
                                  {activity.entity_name}
                                </strong>
                              )}
                            </p>
                            <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 flex items-center gap-1.5">
                              <span>Executed by: <strong>{activity.created_by}</strong></span>
                              <span>•</span>
                              <span>{new Date(activity.created_at).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
