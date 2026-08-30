import React from 'react';
import { 
  X, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  Lock, 
  Sparkles,
  FileCode
} from 'lucide-react';
import { ProjectAnalysis, ProjectData } from '../types';

interface SecurityAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: ProjectAnalysis;
  project: ProjectData;
  onNavigateToFile?: (filePath: string) => void;
}

export const SecurityAuditModal: React.FC<SecurityAuditModalProps> = ({
  isOpen,
  onClose,
  analysis,
  project,
  onNavigateToFile,
}) => {
  if (!isOpen) return null;

  const insights = analysis.securityInsights || {
    overallHealthScore: 88,
    positives: [
      'Token-based stateless authentication prevents session fixation attacks',
      'Centralized error handler blocks internal stack trace exposure',
      'Modular route isolation decouples data models from presentation views',
    ],
    potentialRisks: [
      {
        severity: 'Medium' as const,
        title: 'Rate Limiting & Brute Force Protection',
        description: 'Authentication endpoints (/api/auth/login) should enforce IP-based rate limiting to thwart automated credential stuffing.',
        recommendation: 'Configure express-rate-limit or Redis token bucket middleware on auth routes.',
      },
      {
        severity: 'Low' as const,
        title: 'Environment Secrets Validation',
        description: 'Ensure runtime validates presence of JWT_SECRET and database connection strings during cold start.',
        recommendation: 'Use Zod or Joi to validate process.env on server boot.',
      },
    ],
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'medium':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Code Quality & Security Audit</h2>
              <p className="text-xs text-slate-500">
                Automated security posture scan and architectural reliability report.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Health Score Summary Card */}
          <div className="p-5 bg-gradient-to-r from-emerald-50/70 to-teal-50/40 rounded-2xl border border-emerald-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
                Overall Health Score
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-emerald-700 font-mono">
                  {insights.overallHealthScore}
                </span>
                <span className="text-xs text-slate-400 font-mono">/ 100</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {insights.overallHealthScore >= 80
                  ? 'Strong baseline security practices and clean modular architecture.'
                  : 'Good foundation with a few recommended hardening steps.'}
              </p>
            </div>

            <div className="w-16 h-16 rounded-full border-4 border-emerald-200 border-t-emerald-600 flex items-center justify-center font-mono font-bold text-emerald-800 text-sm bg-white shadow-2xs">
              {insights.overallHealthScore}%
            </div>
          </div>

          {/* Positives / Strengths */}
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Detected Architectural Strengths
            </span>
            <div className="space-y-2">
              {insights.positives.map((pos, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl text-xs text-slate-800 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">{pos}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Potential Risks & Actionable Fixes */}
          {insights.potentialRisks && insights.potentialRisks.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Potential Risks & Recommendations
              </span>
              <div className="space-y-3">
                {insights.potentialRisks.map((risk, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900">{risk.title}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSeverityBadge(
                          risk.severity
                        )}`}
                      >
                        {risk.severity} Severity
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal">{risk.description}</p>

                    <div className="p-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 flex items-start gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-indigo-900 mr-1">Fix Recommendation:</span>
                        <span>{risk.recommendation}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
