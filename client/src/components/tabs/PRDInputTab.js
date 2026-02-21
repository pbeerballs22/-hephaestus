import React, { useState, useCallback } from 'react';
import { Upload, FileText, BookOpen, Users, Zap, RefreshCw, Target } from 'lucide-react';
import { Button } from '../ui';
import { analysesApi } from '../../services/api';

const SAMPLE_PRD = `Product Name: Express Checkout Plus
Launch Date: February 15, 2025

Summary:
Express Checkout Plus is a streamlined checkout experience that allows customers to complete orders in under 30 seconds using saved payment methods and delivery preferences. This feature includes AI-powered substitution suggestions and real-time inventory verification.

Features:
- One-tap checkout with saved preferences
- AI-powered product substitution recommendations
- Real-time inventory verification before checkout
- Express delivery time guarantees (30-minute windows)
- New payment method: Buy Now Pay Later integration
- Enhanced order tracking with live shopper location
- Automated tip suggestions based on order complexity
- Priority customer support queue for Express orders
- Partner inventory sync API updates
- Compliance logging for payment transactions

Technical Requirements:
- Integration with existing payment processing system
- PCI DSS compliance for BNPL feature
- Real-time inventory API from retail partners
- Geolocation services for delivery estimates

Impact Areas:
- Customer app checkout flow
- Shopper app order acceptance
- Partner portal inventory management
- Payment processing compliance

Success Metrics:
- 50% reduction in checkout time
- 25% increase in completed orders
- 95% inventory accuracy at checkout`;

const FRESH_MART_PRD = `Product Name: Fresh Mart Grocery Partner Integration
Launch Date: March 1, 2025

Summary:
Integration of Fresh Mart, a new national grocery retail partner, into the platform. This involves full catalog onboarding, custom delivery logistics for fresh/frozen items, and new compliance requirements for handling alcohol and pharmacy items.

Features:
- Fresh Mart catalog integration with 50,000+ SKUs
- Temperature-controlled delivery tracking
- Alcohol delivery compliance verification (ID scanning)
- Pharmacy item fulfillment workflow
- Fresh Mart loyalty program integration
- Custom substitution rules per Fresh Mart policies
- Partner portal customizations for Fresh Mart managers
- Real-time inventory sync with Fresh Mart POS system
- Delivery window scheduling for perishable items
- Special handling labels for fragile/hazardous items

Impact Areas:
- Customer ordering experience
- Shopper picking and delivery workflow
- Partner onboarding and operations
- Compliance and legal for regulated items
- Payment processing for partner settlements`;

export default function PRDInputTab({ kbCount, trainingCount, onAnalysisComplete }) {
  const [prdText, setPrdText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleAnalyze = useCallback(async () => {
    if (!prdText.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analysesApi.run(prdText);
      if (onAnalysisComplete) onAnalysisComplete(result.data);
    } catch (err) {
      setError(err.message || 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  }, [prdText, onAnalysisComplete]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      const reader = new FileReader();
      reader.onload = (event) => setPrdText(event.target.result);
      reader.readAsText(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = useCallback((e) => {
    if (e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = (event) => setPrdText(event.target.result);
      reader.readAsText(e.target.files[0]);
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Product Requirements Document</h2>
          <p className="text-slate-400 text-sm mt-1">Paste or upload your PRD to generate support deliverables</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPrdText(SAMPLE_PRD)} icon={FileText}>
            Sample: Checkout
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setPrdText(FRESH_MART_PRD)} icon={Target}>
            Sample: Fresh Mart Launch
          </Button>
        </div>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-xl transition-all duration-200 ${
          dragActive ? 'border-orange-500 bg-orange-500/10' : 'border-slate-600 hover:border-slate-500'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <textarea
          className="w-full h-96 bg-transparent text-slate-200 placeholder-slate-500 p-4 resize-none focus:outline-none font-mono text-sm"
          placeholder="Paste your PRD here or drag and drop a file..."
          value={prdText}
          onChange={(e) => setPrdText(e.target.value)}
        />
        {!prdText && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <Upload size={48} className="text-slate-600 mb-4" />
            <p className="text-slate-500 mb-2">Drag & drop your PRD file here</p>
            <p className="text-slate-600 text-sm">or paste content directly</p>
          </div>
        )}
        <input
          type="file"
          accept=".txt,.md,.doc,.docx"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileInput}
        />
      </div>

      {error && <div className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg p-3">{error}</div>}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span className="flex items-center gap-2">
            <BookOpen size={16} />
            {kbCount ?? '...'} KB articles loaded
          </span>
          <span className="flex items-center gap-2">
            <Users size={16} />
            {trainingCount ?? '...'} training materials loaded
          </span>
          <span className="flex items-center gap-2">
            <FileText size={16} />
            {prdText.length.toLocaleString()} characters
          </span>
        </div>
        <Button
          variant="primary"
          size="lg"
          onClick={handleAnalyze}
          disabled={!prdText.trim() || isAnalyzing}
          icon={isAnalyzing ? RefreshCw : Zap}
        >
          {isAnalyzing ? 'Forging Deliverables...' : 'Forge Support Deliverables'}
        </Button>
      </div>
    </div>
  );
}
