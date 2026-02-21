import React, { useState, useMemo } from 'react';
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Card, Badge, PriorityBadge, StatCard } from '../ui';

export default function ActionItemsTab({ analysis }) {
  const [filterType, setFilterType] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const items = analysis?.actionItems || [];

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchType = filterType === 'all' || item.type === filterType;
      const matchPriority = filterPriority === 'all' || item.priority === filterPriority;
      return matchType && matchPriority;
    });
  }, [items, filterType, filterPriority]);

  const types = [...new Set(items.map((i) => i.type))];

  if (!analysis) {
    return (
      <div className="text-center py-16">
        <CheckCircle size={48} className="mx-auto text-slate-600 mb-4" />
        <p className="text-slate-400">Run a PRD analysis to see action items</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Action Items</h2>

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={CheckCircle} label="Total" value={items.length} color="indigo" />
        <StatCard icon={AlertTriangle} label="High Priority" value={items.filter((i) => i.priority === 'High' || i.priority === 'Critical').length} color="red" />
        <StatCard icon={Clock} label="Pending" value={items.filter((i) => i.status === 'Pending').length} color="amber" />
      </div>

      <div className="flex items-center gap-4">
        <select className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="all">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <Card key={item.id} className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-slate-500 font-mono text-xs">{item.id}</span>
                  <Badge variant="info">{item.type}</Badge>
                  <Badge>{item.action}</Badge>
                  <PriorityBadge priority={item.priority} />
                </div>
                <h3 className="text-white text-sm font-medium">{item.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                  <span>Owner: {item.owner}</span>
                  <span>Due: {item.dueDate}</span>
                  <span>Status: {item.status}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
