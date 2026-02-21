import React from 'react';
import { Layers, Target, FileCheck, AlertTriangle, Shield } from 'lucide-react';
import { Card, Badge, StatCard, TierBadge, PriorityBadge, Collapsible } from '../ui';
import { useConfig } from '../../config/ConfigContext';

export default function AnalysisResultsTab({ analysis }) {
  const { teamTypes } = useConfig();

  if (!analysis) {
    return (
      <div className="text-center py-16">
        <Layers size={48} className="mx-auto text-slate-600 mb-4" />
        <p className="text-slate-400 text-lg">No analysis results yet</p>
        <p className="text-slate-500 text-sm mt-2">Go to the PRD Input tab and run an analysis first</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">{analysis.productName} — Analysis Results</h2>
        <p className="text-slate-400 text-sm mt-1">Launch: {analysis.launchDate}</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={Layers} label="Features" value={analysis.features?.length || 0} color="indigo" />
        <StatCard icon={FileCheck} label="KB Updates" value={(analysis.kbArticles?.needsUpdate?.length || 0) + (analysis.kbArticles?.needsCreation?.length || 0)} color="amber" />
        <StatCard icon={Target} label="Action Items" value={analysis.actionItems?.length || 0} color="emerald" />
        <StatCard icon={AlertTriangle} label="Risk Flags" value={analysis.riskFlags?.length || 0} color="red" />
      </div>

      <Card className="p-6">
        <h3 className="text-white font-semibold mb-2">Summary</h3>
        <p className="text-slate-300 text-sm">{analysis.summary}</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-slate-500 text-xs">Impacted Teams:</span>
          {analysis.impactedTeams?.map((t) => (
            <Badge key={t} variant="purple">{teamTypes[t]?.name || t}</Badge>
          ))}
        </div>
      </Card>

      <Collapsible title="Extracted Features" defaultOpen icon={Layers} badge={<Badge>{analysis.features?.length}</Badge>}>
        <div className="space-y-2">
          {analysis.features?.map((f) => (
            <div key={f.id} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-slate-500 font-mono text-xs">{f.id}</span>
                <span className="text-slate-200 text-sm">{f.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="info">Complexity: {f.complexity}</Badge>
                <TierBadge tier={f.tier} />
              </div>
            </div>
          ))}
        </div>
      </Collapsible>

      <Collapsible title="Knowledge Base Impact" icon={FileCheck} badge={<Badge variant="warning">{(analysis.kbArticles?.needsUpdate?.length || 0) + (analysis.kbArticles?.needsCreation?.length || 0)} changes</Badge>}>
        {analysis.kbArticles?.needsUpdate?.length > 0 && (
          <div className="mb-4">
            <h4 className="text-amber-400 text-sm font-medium mb-2">Needs Update</h4>
            {analysis.kbArticles.needsUpdate.map((a, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-amber-900/10 rounded mb-1">
                <span className="text-slate-300 text-sm">{a.title}</span>
                <PriorityBadge priority={a.priority} />
              </div>
            ))}
          </div>
        )}
        {analysis.kbArticles?.needsCreation?.length > 0 && (
          <div>
            <h4 className="text-emerald-400 text-sm font-medium mb-2">New Articles Needed</h4>
            {analysis.kbArticles.needsCreation.map((a, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-emerald-900/10 rounded mb-1">
                <span className="text-slate-300 text-sm">{a.suggestedTitle}</span>
                <PriorityBadge priority={a.priority} />
              </div>
            ))}
          </div>
        )}
      </Collapsible>

      {analysis.complianceFlags?.length > 0 && (
        <Collapsible title="Compliance Flags" icon={Shield} badge={<Badge variant="danger">{analysis.complianceFlags.length}</Badge>}>
          <div className="space-y-2">
            {analysis.complianceFlags.map((flag, i) => (
              <div key={i} className="p-3 bg-red-900/10 border border-red-800/30 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="danger">{flag.keyword}</Badge>
                </div>
                <p className="text-slate-300 text-sm">{flag.recommendation}</p>
              </div>
            ))}
          </div>
        </Collapsible>
      )}

      {analysis.riskFlags?.length > 0 && (
        <Collapsible title="Risk Flags" icon={AlertTriangle} badge={<Badge variant="warning">{analysis.riskFlags.length}</Badge>}>
          <div className="space-y-2">
            {analysis.riskFlags.map((risk, i) => (
              <div key={i} className="p-3 bg-amber-900/10 border border-amber-800/30 rounded-lg">
                <Badge variant="warning">{risk.type} — {risk.severity}</Badge>
                <p className="text-slate-300 text-sm mt-1">{risk.description}</p>
              </div>
            ))}
          </div>
        </Collapsible>
      )}

      <Collapsible title="Integration Notes" icon={Target}>
        {Object.entries(analysis.integrationNotes || {}).map(([system, notes]) => (
          notes?.length > 0 && (
            <div key={system} className="mb-4">
              <h4 className="text-indigo-400 text-sm font-medium mb-2 capitalize">{system}</h4>
              {notes.map((note, i) => (
                <div key={i} className="flex items-center justify-between p-2 bg-slate-800/30 rounded mb-1">
                  <div>
                    <Badge variant="info" size="sm">{note.type}</Badge>
                    <span className="text-slate-300 text-sm ml-2">{note.action}</span>
                  </div>
                  <span className="text-slate-500 text-xs">{note.details}</span>
                </div>
              ))}
            </div>
          )
        ))}
      </Collapsible>
    </div>
  );
}
