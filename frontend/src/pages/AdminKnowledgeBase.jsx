import React, { useState, useEffect } from 'react';
import { Database, RefreshCw, CheckCircle2, ShieldCheck } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { getKBStatus, rebuildKBIndex } from '../services/api';

export default function AdminKnowledgeBase() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rebuilding, setRebuilding] = useState(false);
  const [message, setMessage] = useState("");

  const loadStatus = async () => {
    try {
      const data = await getKBStatus();
      setStatus(data);
    } catch (err) {
      console.error("KB status error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleRebuild = async () => {
    if (!window.confirm("Refresh the assistant's searchable content using all currently stored placement documents?")) return;
    setRebuilding(true);
    setMessage("");
    try {
      const newStatus = await rebuildKBIndex();
      setStatus(newStatus);
      setMessage("Assistant content refreshed successfully from the stored placement documents.");
    } catch (err) {
      console.error("Rebuild error:", err);
      setMessage("Could not refresh assistant content. Please check the documents and try again.");
    } finally {
      setRebuilding(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Knowledge Base Index Metrics..." size="lg" />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
          <Database className="w-6 h-6 text-purple-600" />
          <span>Assistant Content</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Check that current placement policies and company notices are available to answer student questions.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border text-xs font-semibold flex items-center space-x-2 ${
          message.includes('successfully') ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Metrics Card */}
      <Card className="p-6 bg-white">
        <h3 className="font-bold text-slate-900 text-base mb-4">Placement information status</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-500 block mb-1">Assistant availability</span>
            <span className="font-bold text-emerald-600 text-sm">{status?.status || 'Unavailable'}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-500 block mb-1">Available resources</span>
            <span className="font-bold text-slate-900 text-sm">{status?.total_documents ?? 0}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-500 block mb-1">Searchable information sections</span>
            <span className="font-bold text-slate-900 text-sm">{status?.total_chunks ?? 0}</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Last resource update: <strong>{status?.last_updated || 'Not available'}</strong></span>
          <Button onClick={handleRebuild} disabled={rebuilding} variant="primary">
            <RefreshCw className={`w-4 h-4 mr-2 ${rebuilding ? 'animate-spin' : ''}`} />
            <span>{rebuilding ? 'Refreshing content...' : 'Refresh assistant content'}</span>
          </Button>
        </div>
      </Card>

    </div>
  );
}
