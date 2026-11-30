import React, { useState, useEffect } from 'react';
import { FileText, Sparkles, AlertCircle, CheckCircle2, Award } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import { analyzeResumePdf } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ResumeGuidance() {
  const { profile } = useAuth();
  const [targetRole, setTargetRole] = useState(profile?.preferred_role || "Software Developer");
  const [guidance, setGuidance] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (profile) {
      if (profile.preferred_role) setTargetRole(profile.preferred_role);
    }
  }, [profile]);

  const handlePdfAnalyze = async () => {
    if (!resumeFile) return;
    setAnalyzing(true);
    setError("");
    try {
      const data = await analyzeResumePdf(targetRole, resumeFile);
      setGuidance(data);
    } catch (err) {
      console.error("Resume PDF analysis error:", err);
      setError(err.response?.data?.detail || "Unable to analyze this resume. Please try another PDF.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
          <FileText className="w-6 h-6 text-emerald-600" />
          <span>Resume & ATS Alignment Analyzer</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Optimize your technical resume bullet points and key skills for automated company ATS filters.
        </p>
      </div>

      {/* Input Form */}
      <Card className="p-5">
        <div className="space-y-4 text-xs font-medium">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Upload resume PDF</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  setResumeFile(e.target.files?.[0] || null);
                  setError("");
                }}
                className="flex-1 text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-bold file:text-emerald-700"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-slate-700 font-bold mb-1">Target Job Role</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-emerald-500 text-xs"
            >
              <option value="Software Developer">Software Developer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="AI/ML Engineer">AI/ML Engineer</option>
              <option value="Web Developer">Web Developer</option>
              <option value="Cybersecurity">Cybersecurity Analyst</option>
              <option value="Cloud Engineer">Cloud Engineer</option>
            </select>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={handlePdfAnalyze} disabled={!resumeFile || analyzing} className="shadow-xs">
              <Sparkles className="w-4 h-4 mr-1.5" />
              <span>{analyzing ? 'Analyzing Resume...' : 'Analyze Resume'}</span>
            </Button>
          </div>

        </div>
      </Card>

      {/* Analysis Output */}
      {guidance && (
        <div className="space-y-6">
          
          {/* Header Banner with ATS Alignment Score */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
            <div>
              <span className="text-emerald-400 font-semibold text-xs uppercase tracking-wider">Target Role ATS Evaluation</span>
              <h2 className="text-2xl font-extrabold mt-1">{guidance.target_role}</h2>
              <p className="text-xs text-slate-300 mt-1">{guidance.disclaimer || "ATS alignment analysis based on campus drive prerequisites."}</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-500/20 px-5 py-3 rounded-xl border border-emerald-400/30 text-center">
                <span className="text-[11px] text-emerald-300 block font-semibold uppercase tracking-wider">ATS Alignment Score</span>
                <span className="text-3xl font-black text-emerald-400">{guidance.ats_score !== undefined && guidance.ats_score !== null ? `${guidance.ats_score}%` : 'Not provided'}</span>
              </div>
              <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/10 text-center">
                <span className="text-[11px] text-slate-300 block font-medium">Identified Gaps</span>
                <span className="text-amber-400 font-bold text-lg">{(guidance.missing_skill_areas || []).length} Skills</span>
                <span className="text-[10px] text-slate-300 block font-medium">To Add</span>
              </div>
            </div>
          </div>

          {/* Highlighted Skills vs Missing Skills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <h3 className="font-bold text-slate-900 text-sm mb-2 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Skills Present on Your Profile</span>
              </h3>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(guidance.highlight_skills || []).map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold">
                    ✓ {sk}
                  </span>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="font-bold text-slate-900 text-sm mb-2 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Recommended Skills to Add</span>
              </h3>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(guidance.missing_skill_areas || []).map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg text-xs font-semibold">
                    + {sk}
                  </span>
                ))}
              </div>
            </Card>
          </div>

          {/* STAR Bullet Point Suggestions */}
          <Card>
            <h3 className="font-bold text-slate-900 text-base mb-3 flex items-center space-x-2">
              <Award className="w-5 h-5 text-emerald-600" />
              <span>ATS-Optimized Bullet Point Suggestions (STAR Format)</span>
            </h3>
            <div className="space-y-2.5 text-xs">
              {(guidance.suggested_bullet_points || []).map((bullet, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium leading-relaxed flex items-start space-x-2">
                  <span className="text-emerald-600 font-bold text-sm">•</span>
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          </Card>

        </div>
      )}

    </div>
  );
}
