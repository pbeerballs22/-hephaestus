import React, { useState, useMemo } from 'react';
import { Search, Upload, Plus, Edit3, ExternalLink, Clock, Users, Archive } from 'lucide-react';
import { Card, Badge, Button, TierBadge, LoadingSpinner, ErrorMessage } from '../ui';
import { useConfig } from '../../config/ConfigContext';
import { useApi } from '../../hooks/useApi';
import { knowledgeBaseApi } from '../../services/api';

export default function KnowledgeBaseTab() {
  const { teamTypes } = useConfig();
  const { data: articles, loading, error, refetch } = useApi(() => knowledgeBaseApi.list());

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterTier, setFilterTier] = useState('all');

  const categories = useMemo(() => {
    if (!articles) return [];
    return [...new Set(articles.map((a) => a.category))];
  }, [articles]);

  const filtered = useMemo(() => {
    if (!articles) return [];
    return articles.filter((article) => {
      const matchesSearch =
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || article.category === filterCategory;
      const matchesTier = filterTier === 'all' || article.tier === filterTier;
      return matchesSearch && matchesCategory && matchesTier;
    });
  }, [articles, searchTerm, filterCategory, filterTier]);

  if (loading) return <LoadingSpinner text="Loading knowledge base..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Knowledge Base</h2>
          <p className="text-slate-400 text-sm mt-1">Manage your existing knowledge base articles</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={Upload}>Import CSV</Button>
          <Button variant="primary" size="sm" icon={Plus}>Add Article</Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-orange-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-orange-500"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <select
          className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-orange-500"
          value={filterTier}
          onChange={(e) => setFilterTier(e.target.value)}
        >
          <option value="all">All Tiers</option>
          <option value="tier1">Tier 1</option>
          <option value="tier2">Tier 2</option>
          <option value="tier3">Tier 3</option>
        </select>
      </div>

      <div className="grid gap-3">
        {filtered.map((article) => (
          <Card key={article.id} hover className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-slate-500 font-mono text-xs">{article.id}</span>
                  <TierBadge tier={article.tier} />
                  <Badge variant="info">{article.category}</Badge>
                </div>
                <h3 className="text-white font-medium">{article.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                  <span className="flex items-center gap-1"><Clock size={14} /> Updated: {article.lastUpdated}</span>
                  <span className="flex items-center gap-1">
                    <Users size={14} />
                    {article.teams.map((t) => teamTypes[t]?.name).join(', ')}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" icon={Edit3}>Edit</Button>
                <Button variant="ghost" size="sm" icon={ExternalLink}>View</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Archive size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400">No articles found matching your criteria</p>
        </div>
      )}
    </div>
  );
}
