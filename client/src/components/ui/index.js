import React, { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { useConfig } from '../../config/ConfigContext';

// ---------------------------------------------------------------------------
// Badge
// ---------------------------------------------------------------------------
export function Badge({ children, variant = "default", size = "md" }) {
  const variants = {
    default: "bg-slate-700 text-slate-200",
    success: "bg-emerald-900/50 text-emerald-300 border border-emerald-700/50",
    warning: "bg-amber-900/50 text-amber-300 border border-amber-700/50",
    danger: "bg-red-900/50 text-red-300 border border-red-700/50",
    info: "bg-blue-900/50 text-blue-300 border border-blue-700/50",
    purple: "bg-purple-900/50 text-purple-300 border border-purple-700/50",
  };
  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };
  return (
    <span className={`inline-flex items-center font-medium rounded-full ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------
export function Card({ children, className = "", onClick, hover = false }) {
  return (
    <div
      className={`bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl ${
        hover ? 'hover:border-slate-600 hover:bg-slate-800/70 cursor-pointer transition-all duration-200' : ''
      } ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------
export function Button({ children, variant = "primary", size = "md", onClick, disabled = false, icon: Icon }) {
  const variants = {
    primary: "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white shadow-lg shadow-orange-500/25",
    secondary: "bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600",
    ghost: "bg-transparent hover:bg-slate-700/50 text-slate-300",
    danger: "bg-red-600 hover:bg-red-500 text-white",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]}`}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Collapsible
// ---------------------------------------------------------------------------
export function Collapsible({ title, children, defaultOpen = false, badge, icon: Icon }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-700/50 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-4 bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          {Icon && <Icon size={18} className="text-slate-400" />}
          <span className="font-medium text-slate-200">{title}</span>
          {badge}
        </div>
        {isOpen ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
      </button>
      {isOpen && <div className="p-4 border-t border-slate-700/50">{children}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TierBadge
// ---------------------------------------------------------------------------
export function TierBadge({ tier }) {
  const { tierDefinitions } = useConfig();
  const config = tierDefinitions[tier];
  if (!config) return null;
  const variants = { tier1: "success", tier2: "warning", tier3: "danger" };
  return <Badge variant={variants[tier]}>{config.name}</Badge>;
}

// ---------------------------------------------------------------------------
// PriorityBadge
// ---------------------------------------------------------------------------
export function PriorityBadge({ priority }) {
  const variants = { Critical: "danger", High: "danger", Medium: "warning", Low: "info" };
  return <Badge variant={variants[priority] || "default"}>{priority}</Badge>;
}

// ---------------------------------------------------------------------------
// ProgressBar
// ---------------------------------------------------------------------------
export function ProgressBar({ value, max = 100, color = "indigo" }) {
  const percentage = Math.min(100, (value / max) * 100);
  const colors = { indigo: "bg-indigo-500", emerald: "bg-emerald-500", amber: "bg-amber-500", red: "bg-red-500" };
  return (
    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
      <div className={`h-full ${colors[color]} transition-all duration-500`} style={{ width: `${percentage}%` }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// StatCard
// ---------------------------------------------------------------------------
export function StatCard({ icon: Icon, label, value, subtext, color = "indigo" }) {
  const colors = {
    indigo: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30",
    emerald: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30",
    amber: "from-amber-500/20 to-orange-500/20 border-amber-500/30",
    red: "from-red-500/20 to-rose-500/20 border-red-500/30",
  };
  const iconColors = { indigo: "text-indigo-400", emerald: "text-emerald-400", amber: "text-amber-400", red: "text-red-400" };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-4`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {subtext && <p className="text-slate-500 text-xs mt-1">{subtext}</p>}
        </div>
        <div className={`p-2 rounded-lg bg-slate-800/50 ${iconColors[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// LoadingSpinner
// ---------------------------------------------------------------------------
export function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mr-3" />
      <span className="text-slate-400">{text}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ErrorMessage
// ---------------------------------------------------------------------------
export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="text-center py-12">
      <p className="text-red-400 mb-2">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
