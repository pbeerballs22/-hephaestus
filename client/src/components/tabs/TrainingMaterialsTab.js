import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit3, Clock, Users, Archive } from 'lucide-react';
import { Card, Badge, Button, TierBadge, ProgressBar, LoadingSpinner, ErrorMessage } from '../ui';
import { useConfig } from '../../config/ConfigContext';
import { useApi } from '../../hooks/useApi';
import { trainingMaterialsApi } from '../../services/api';

export default function TrainingMaterialsTab() {
  const { teamTypes, trainingTypes } = useConfig();
  const { data: materials, loading, error, refetch } = useApi(() => trainingMaterialsApi.list());

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterTier, setFilterTier] = useState('all');
  const [filterTeam, setFilterTeam] = useState('all');

  const filtered = useMemo(() => {
    if (!materials) return [];
    return materials.filter((m) => {
      const matchesSearch =
        m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.topics.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType = filterType === 'all' || m.type === filterType;
      const matchesTier = filterTier === 'all' || m.tier === filterTier;
      const matchesTeam = filterTeam === 'all' || m.teams.includes(filterTeam);
      return matchesSearch && matchesType && matchesTier && matchesTeam;
    });
  }, [materials, searchTerm, filterType, filterTier, filterTeam]);

  if (loading) return <LoadingSpinner text="Loading training materials..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Training Materials</h2>
          <p className="text-slate-400 text-sm mt-1">Manage training content for support teams</p>
        </div>
        <Button variant="primary" size="sm" icon={Plus}>Add Material</Button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px] relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search materials..."
            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-orange-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          {Object.entries(trainingTypes).map(([key, val]) => <option key={key} value={key}>{val.name}</option>)}
        </select>
        <select className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200" value={filterTier} onChange={(e) => setFilterTier(e.target.value)}>
          <option value="all">All Tiers</option>
          <option value="tier1">Tier 1</option>
          <option value="tier2">Tier 2</option>
          <option value="tier3">Tier 3</option>
        </select>
        <select className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200" value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)}>
          <option value="all">All Teams</option>
          {Object.entries(teamTypes).map(([key, val]) => <option key={key} value={key}>{val.name}</option>)}
        </select>
      </div>

      <div className="grid gap-3">
        {filtered.map((material) => {
          const typeConfig = trainingTypes[material.type] || {};
          return (
            <Card key={material.id} hover className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-slate-500 font-mono text-xs">{material.id}</span>
                    <span className="text-sm">{typeConfig.icon} {typeConfig.name}</span>
                    <TierBadge tier={material.tier} />
                    {material.mandatory && <Badge variant="danger">Mandatory</Badge>}
                  </div>
                  <h3 className="text-white font-medium">{material.title}</h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                    <span className="flex items-center gap-1"><Clock size={14} /> {material.duration} {typeConfig.durationUnit || 'min'}</span>
                    <span className="flex items-center gap-1">
                      <Users size={14} />
                      {material.teams.map((t) => teamTypes[t]?.name).join(', ')}
                    </span>
                    <span>v{material.version}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-slate-500">Completion:</span>
                    <div className="w-32"><ProgressBar value={material.completionRate} color={material.completionRate >= 90 ? 'emerald' : material.completionRate >= 70 ? 'amber' : 'red'} /></div>
                    <span className="text-xs text-slate-400">{material.completionRate}%</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" icon={Edit3}>Edit</Button>
              </div>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Archive size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400">No training materials found</p>
        </div>
      )}
    </div>
  );
}
