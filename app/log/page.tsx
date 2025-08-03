"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../utils/supabase';

interface FeelingLog {
  id: string;
  experiment_id: string;
  user_id: string;
  feeling: string;
  submitted_at: string;
  experiments: {
    name: string;
  } | null; // To get experiment name from join
}

export default function LogPage() {
  const router = useRouter();
  const [feelingLogs, setFeelingLogs] = useState<FeelingLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeelingLogs = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('feeling_logs')
      .select(`
        *,
        experiments (
          name
        )
      `)
      .order('submitted_at', { ascending: false });

    if (error) {
      setError(error.message);
      setFeelingLogs([]);
    } else {
      setFeelingLogs(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFeelingLogs();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  return (
    <div className="log-page">
      <div className="log-container">
        {error && <p className="text-red-500 mb-4">{error}</p>}

        <h2 className="text-xl font-semibold mb-4">Feeling Submissions History</h2>
        {loading ? (
          <p>Loading logs...</p>
        ) : feelingLogs.length === 0 ? (
          <p>No feeling submissions yet.</p>
        ) : (
          <div className="space-y-4">
            {feelingLogs.map((log) => (
              <div key={log.id} className="log-card">
                <p className="text-md font-medium">{log.experiments?.name || 'Unknown Experiment'}</p>
                <p className="text-sm">Feeling: <span className="font-semibold">{log.feeling}</span></p>
                <p className="text-xs">Submitted: {new Date(log.submitted_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
