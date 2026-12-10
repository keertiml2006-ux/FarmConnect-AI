import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Users, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Wrench, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  User, 
  Award, 
  ChevronDown, 
  ChevronUp,
  RefreshCw,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import api from '../../services/api';
import Button from '../common/Button';

export const AIMatchingModal = ({ isOpen, onClose, job, onOpenCandidateProfile }) => {
  const [candidates, setCandidates] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [invitingId, setInvitingId] = useState(null);
  const [invitedWorkerIds, setInvitedWorkerIds] = useState(new Set());
  const [expandedWorkerId, setExpandedWorkerId] = useState(null);

  useEffect(() => {
    if (!isOpen || !job) return;

    const fetchMatchingData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch candidates and summary in parallel
        const [candidatesData, summaryData] = await Promise.all([
          api.getRecommendedWorkersForJob(job.id),
          api.getJobMatchingSummary(job.id).catch(() => null)
        ]);

        setCandidates(candidatesData || []);
        setSummary(summaryData);

        // Prepopulate already invited workers
        const alreadyInvited = new Set(
          (candidatesData || []).filter(c => c.has_been_invited).map(c => c.worker_id)
        );
        setInvitedWorkerIds(alreadyInvited);

      } catch (err) {
        console.error('Error fetching AI worker recommendations:', err);
        setError(err.message || 'Unable to load AI candidate recommendations.');
      } finally {
        setLoading(false);
      }
    };

    fetchMatchingData();
  }, [isOpen, job]);

  if (!isOpen || !job) return null;

  const handleInvite = async (workerId) => {
    try {
      setInvitingId(workerId);
      await api.inviteWorkerForJob(job.id, workerId);
      setInvitedWorkerIds(prev => new Set([...prev, workerId]));
    } catch (err) {
      alert(err.message || 'Failed to send invitation to worker.');
    } finally {
      setInvitingId(null);
    }
  };

  const getMatchScoreColor = (pct) => {
    if (pct >= 85) return 'bg-fresh-600 text-white';
    if (pct >= 70) return 'bg-fresh-500 text-white';
    if (pct >= 50) return 'bg-amber-500 text-white';
    return 'bg-stone-500 text-white';
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-forest-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-white flex items-center justify-between shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-fresh-900/60 border border-fresh-600/70 text-fresh-300 px-2.5 py-0.5 rounded-full text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Candidate Matcher</span>
              </span>
              <span className="text-xs font-mono font-bold bg-forest-900/80 px-2 py-0.5 rounded text-stone-300">
                #JOB-{String(job.id).padStart(4, '0')}
              </span>
            </div>
            <h2 className="text-xl font-black tracking-tight">
              AI Recommended Agricultural Workers
            </h2>
            <p className="text-xs text-stone-300">
              Matching candidates ranked by skills, location proximity, experience, availability, and machinery proficiencies for: <strong className="text-white">{job.title}</strong>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-300 hover:text-white hover:bg-forest-700/60 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Match Overview Summary Bar */}
        {summary && (
          <div className="bg-cream-100 px-6 py-3 border-b border-forest-100 flex flex-wrap items-center justify-between gap-3 text-xs text-forest-900">
            <div className="flex items-center gap-4">
              <span>Analyzed: <strong>{summary.total_candidates_analyzed} workers</strong></span>
              <span>•</span>
              <span>Eligible: <strong>{summary.eligible_candidates_count} candidates</strong></span>
              <span>•</span>
              <span>Top Match: <strong className="text-fresh-700 font-black">{summary.top_match_percentage}%</strong></span>
            </div>

            <span className="text-[11px] text-stone-500 font-medium">
              Scoring: Skills (25%) • Location (20%) • Experience (15%) • Availability (15%) • Wage (10%) • Equipment (10%) • Crop (5%)
            </span>
          </div>
        )}

        {/* Modal Body / Candidates List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-fresh-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-bold text-forest-900">
                AI Matching Engine analyzing regional workforce profiles...
              </p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-stone-50 rounded-3xl border border-dashed border-stone-200">
              <Users className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="text-base font-bold text-forest-900">
                No eligible candidates match this job criteria
              </h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                No workers currently meet the specific equipment or location constraints. Try broadening required skills or adjusting shift dates.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {candidates.map((worker, index) => {
                const isExpanded = expandedWorkerId === worker.worker_id;
                const isInvited = invitedWorkerIds.has(worker.worker_id);

                return (
                  <div
                    key={worker.worker_id}
                    className="bg-white rounded-2xl p-5 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4"
                  >
                    {/* Top Row: Candidate Bio & Percentage */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-forest-100 border border-forest-200 flex items-center justify-center text-forest-900 font-black text-lg shrink-0">
                          {worker.name?.charAt(0) || 'W'}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">
                              Rank #{index + 1}
                            </span>
                            <h3 className="text-base font-black text-forest-900">
                              {worker.name}
                            </h3>
                            {worker.has_applied && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                                Applied ({worker.application_status})
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-stone-500 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-fresh-600 shrink-0" />
                            <span>{worker.village}, {worker.district}</span>
                            <span>•</span>
                            <span>{worker.years_of_experience || 0} yrs experience</span>
                          </p>
                        </div>
                      </div>

                      {/* Matching Percentage Badge */}
                      <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <div className={`px-3 py-1.5 rounded-2xl font-black text-sm flex items-center gap-1.5 shadow-xs ${getMatchScoreColor(worker.matching_percentage)}`}>
                          <Sparkles className="w-4 h-4" />
                          <span>{worker.matching_percentage}% Match</span>
                        </div>
                      </div>

                    </div>

                    {/* Quick Specs Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-stone-600 pt-1 border-t border-stone-100">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block">Expected Wage</span>
                        <strong className="text-forest-900">{worker.expected_wage}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block">Availability</span>
                        <strong className={worker.availability_status.includes('Busy') ? 'text-red-600' : 'text-fresh-700'}>
                          {worker.availability_status}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block">Skills</span>
                        <strong className="text-stone-800 truncate block">
                          {worker.skills?.length > 0 ? worker.skills.slice(0, 2).join(', ') : 'General'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block">Machinery</span>
                        <strong className="text-stone-800 truncate block">
                          {worker.equipment_operating_skills?.length > 0 ? worker.equipment_operating_skills[0] : 'Manual Hand Tools'}
                        </strong>
                      </div>
                    </div>

                    {/* AI Explanation Accordion Box */}
                    <div className="bg-cream-100 p-3.5 rounded-2xl border border-forest-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-forest-900 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-fresh-600" />
                          AI Matching Explanation:
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedWorkerId(isExpanded ? null : worker.worker_id)}
                          className="text-stone-500 hover:text-forest-900 font-bold flex items-center gap-1 text-[11px]"
                        >
                          <span>{isExpanded ? 'Hide Score Breakdown' : 'View Full Score Breakdown'}</span>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      </div>

                      {/* Primary bullet reasons */}
                      <ul className="text-xs text-stone-700 space-y-1 list-disc list-inside">
                        {worker.reasons.slice(0, isExpanded ? worker.reasons.length : 3).map((reason, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {reason}
                          </li>
                        ))}
                      </ul>

                      {/* Score Breakdown Bar (when expanded) */}
                      {isExpanded && worker.score_breakdown && (
                        <div className="pt-2 border-t border-stone-200/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          <div>Skills: <strong>{worker.score_breakdown.skills}%</strong></div>
                          <div>Location: <strong>{worker.score_breakdown.location}%</strong></div>
                          <div>Experience: <strong>{worker.score_breakdown.experience}%</strong></div>
                          <div>Availability: <strong>{worker.score_breakdown.availability}%</strong></div>
                          <div>Wage: <strong>{worker.score_breakdown.wage}%</strong></div>
                          <div>Equipment: <strong>{worker.score_breakdown.equipment}%</strong></div>
                          <div>Crop/Task: <strong>{worker.score_breakdown.crop_activity}%</strong></div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => onOpenCandidateProfile && onOpenCandidateProfile(worker)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-forest-900 underline"
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>View Worker Profile</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {worker.has_applied ? (
                          <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                            Application Received
                          </span>
                        ) : isInvited ? (
                          <span className="text-xs font-bold text-fresh-700 bg-fresh-50 border border-fresh-200 px-3 py-1.5 rounded-xl flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-fresh-600" />
                            <span>Invitation Sent</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={invitingId === worker.worker_id}
                            onClick={() => handleInvite(worker.worker_id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-fresh-600 hover:bg-fresh-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{invitingId === worker.worker_id ? 'Inviting...' : 'Invite to Apply'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
          <span>AI recommendations rank candidates objectively. No bookings or offers are confirmed without farmer action.</span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>

      </div>
    </div>
  );
};

export default AIMatchingModal;
