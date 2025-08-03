"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../utils/supabase';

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

export default function CreateExperimentPage() {
  const router = useRouter();
  const [newExperimentName, setNewExperimentName] = useState('');
  const [newExperimentDuration, setNewExperimentDuration] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreateExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExperimentName.trim()) {
      setError('Experiment name cannot be empty.');
      return;
    }
    if (newExperimentDuration.trim() && parseDurationToDays(newExperimentDuration) === null) {
      setError('Invalid duration format. Please use "X days", "X weeks", "X months", or "X years".');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError('User not logged in.');
      router.push('/auth');
      return;
    }

    const { data, error } = await supabase
      .from('experiments')
      .insert([{ name: newExperimentName, duration: newExperimentDuration, user_id: user.id, last_feeling_submitted_at: null }])
      .select();

    if (error) {
      setError(error.message);
    } else {
      setNewExperimentName('');
      setNewExperimentDuration('');
      router.push('/'); // Redirect to home page after creation
    }
  };

  return (
    <div className="create-experiment-page">
      <div className="create-experiment-card shadow-md">
        <h1 className="text-3xl font-bold mb-6">Create New Experiment</h1>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form onSubmit={handleCreateExperiment} className="space-y-4">
          <div className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Experiment Name"
              value={newExperimentName}
              onChange={(e) => setNewExperimentName(e.target.value)}
              className="create-experiment-input px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
            <input
              type="text"
              placeholder="Duration (e.g., 3 days, 1 week)"
              value={newExperimentDuration}
              onChange={(e) => setNewExperimentDuration(e.target.value)}
              className="create-experiment-input px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium"
              style={{ backgroundColor: 'var(--auth-button-background)', color: 'var(--auth-button-text)' }}
            >
              Create Experiment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
