"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../utils/supabase';

interface Experiment {
  id: string;
  name: string;
  feeling: string | null;
  duration: string | null;
  created_at: string;
  last_feeling_submitted_at: string | null;
}

// Helper function to parse duration string into days
const parseDurationToDays = (durationString: string | null): number | null => {
  if (!durationString) return null;

  // Try to match with unit (e.g., "5 days", "1 week")
  const unitMatch = durationString.toLowerCase().match(/(\d+)\s*(day|week|month|year)s?/);
  if (unitMatch) {
    const value = parseInt(unitMatch[1]);
    const unit = unitMatch[2];

    switch (unit) {
      case 'day': return value;
      case 'week': return value * 7;
      case 'month': return value * 30; // Approximation
      case 'year': return value * 365; // Approximation
      default: return null;
    }
  }

  // If no unit, try to parse as a simple number (assume days)
  const numberOnly = parseInt(durationString);
  if (!isNaN(numberOnly)) {
    return numberOnly;
  }

  return null; // Invalid format
};

export default function HomePage() {
  const router = useRouter();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExperiments = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('experiments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
      setExperiments([]);
    } else {
      setExperiments(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchExperiments();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };


  const handleDeleteExperiment = async (id: string) => {
    const { error } = await supabase
      .from('experiments')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      fetchExperiments();
    }
  };

  const handleUpdateFeeling = async (experiment: Experiment, feeling: string) => {
    const today = new Date();
    const lastSubmitted = experiment.last_feeling_submitted_at ? new Date(experiment.last_feeling_submitted_at) : null;

    if (
      lastSubmitted &&
      lastSubmitted.getDate() === today.getDate() &&
      lastSubmitted.getMonth() === today.getMonth() &&
      lastSubmitted.getFullYear() === today.getFullYear()
    ) {
      setError('You can only submit feedback once per day for this experiment.');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError('User not logged in.');
      router.push('/auth');
      return;
    }

    const { error: logError } = await supabase
      .from('feeling_logs')
      .insert([{ experiment_id: experiment.id, user_id: user.id, feeling }]);

    if (logError) {
      setError(logError.message);
      return;
    }

    const { error: updateError } = await supabase
      .from('experiments')
      .update({ feeling, last_feeling_submitted_at: new Date().toISOString() })
      .eq('id', experiment.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      fetchExperiments();
    }
  };

  const getRemainingDuration = (experiment: Experiment): string => {
    if (!experiment.duration) return '';

    const createdDate = new Date(experiment.created_at);
    const durationDays = parseDurationToDays(experiment.duration);

    if (durationDays === null) {
      return `Duration: ${experiment.duration} (Invalid format)`;
    }

    const endDate = new Date(createdDate);
    endDate.setDate(createdDate.getDate() + durationDays);

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today to start of day for accurate comparison
    endDate.setHours(0, 0, 0, 0); // Normalize end date to start of day

    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return `Remaining: ${diffDays} day${diffDays === 1 ? '' : 's'}`;
    } else if (diffDays === 0) {
      return 'Ends today';
    } else {
      return 'Expired';
    }
  };

  return (
    <div className="main-page">
      <div className="main-container">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {loading ? (
          <p>Loading experiments...</p>
        ) : experiments.length === 0 ? (
          <p>No experiments yet. Create one above!</p>
        ) : (
          <div className="space-y-6">
            {experiments.map((experiment) => {
              const today = new Date();
              const lastSubmitted = experiment.last_feeling_submitted_at ? new Date(experiment.last_feeling_submitted_at) : null;
              const canSubmitToday = !(
                lastSubmitted &&
                lastSubmitted.getDate() === today.getDate() &&
                lastSubmitted.getMonth() === today.getMonth() &&
                lastSubmitted.getFullYear() === today.getFullYear()
              );
              const durationStatus = getRemainingDuration(experiment);

              return (
                <div key={experiment.id} className="main-card">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-medium">{experiment.name}</h3>
                    <button
                      onClick={() => handleDeleteExperiment(experiment.id)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  {experiment.duration && (
                    <p className="text-sm text-gray-500 mb-2">Duration: {experiment.duration} ({durationStatus})</p>
                  )}
                  <p className="text-sm text-gray-600 mb-3">How you Feeling about the experiment?</p>
                  <div className="flex gap-2 mb-4">
                    {['Positive', 'Neutral', 'Negative'].map((feeling) => (
                      <button
                        key={feeling}
                        onClick={() => handleUpdateFeeling(experiment, feeling)}
                        disabled={!canSubmitToday}
                        className={`main-button px-3 py-1 border rounded-full text-sm ${
                          experiment.feeling === feeling
                            ? 'bg-blue-500 text-white'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                        } ${!canSubmitToday ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {feeling}
                      </button>
                    ))}
                  </div>
                  {experiment.feeling && (
                    <p className="text-sm text-gray-500">Current feeling: {experiment.feeling}</p>
                  )}
                  {!canSubmitToday && (
                    <p className="text-sm text-red-500 mt-2">Feedback already submitted today.</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
