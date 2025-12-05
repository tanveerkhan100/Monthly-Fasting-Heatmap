import React, { useState, useMemo } from 'react';

export default function MonthlyFastingHeatmap() {
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [fastingData, setFastingData] = useState({});

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const getDaysInMonth = () => {
    if (!month || !year) return 0;
    return new Date(year, month, 0).getDate(); // 0 = last day of previous month
  };

  const days = getDaysInMonth();

  const handleFastingChange = (day, value) => {
    const hours = Math.max(0, Math.min(24, Number(value))); // clamp 0–24
    setFastingData((prev) => ({ ...prev, [day]: hours }));
  };

  // Heatmap color scale
  const getHeatColor = (hours) => {
    if (!hours || hours === 0) return 'bg-gray-200';
    if (hours <= 12) return 'bg-green-200';
    if (hours <= 16) return 'bg-green-400';
    if (hours <= 20) return 'bg-green-600';
    return 'bg-green-800 text-white';
  };

  // Summary analytics
  const summary = useMemo(() => {
    if (!days) return null;

    const values = Object.values(fastingData);
    if (values.length === 0) return null;

    const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
    const best = Math.max(...values);

    // longest streak of 14+ hour fasting days
    let streak = 0,
      longest = 0;
    for (let d = 1; d <= days; d++) {
      if (fastingData[d] >= 14) {
        streak++;
        longest = Math.max(longest, streak);
      } else {
        streak = 0;
      }
    }

    return {
      average: avg,
      longestStreak: longest,
      best,
    };
  }, [fastingData, days]);

  return (
    <div className='max-w-3xl mx-auto p-6 bg-white shadow rounded-xl'>
      <h2 className='text-2xl font-semibold text-center mb-4'>
        Monthly Fasting Heatmap
      </h2>
      <p className='text-gray-500 text-sm text-center mb-6'>
        Track fasting hours per day and view habit patterns visually.
      </p>

      {/* Inputs */}
      <div className='grid grid-cols-2 gap-4 mb-6'>
        <div>
          <label className='text-sm font-medium'>Month</label>
          <select
            className='w-full border px-3 py-2 rounded-lg'
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            <option value=''>Select Month</option>
            {monthNames.map((m, i) => (
              <option value={i + 1} key={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className='text-sm font-medium'>Year</label>
          <input
            className='w-full border px-3 py-2 rounded-lg'
            type='number'
            placeholder='2025'
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
      </div>

      {/* Heatmap */}
      {days > 0 ? (
        <>
          <div className='grid grid-cols-7 gap-2 mb-6'>
            {[...Array(days)].map((_, idx) => {
              const day = idx + 1;
              const hours = fastingData[day] || 0;

              return (
                <div key={day} className='flex flex-col items-center'>
                  <div
                    className={`w-10 h-10 rounded-md flex items-center justify-center text-xs font-semibold cursor-pointer ${getHeatColor(
                      hours
                    )}`}
                    onClick={() => {
                      const newHours = prompt(
                        `Enter fasting hours for day ${day} (0–24):`,
                        hours
                      );
                      if (newHours !== null) handleFastingChange(day, newHours);
                    }}
                  >
                    {hours || ''}
                  </div>
                  <span className='text-xs text-gray-600 mt-1'>{day}</span>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          {summary && (
            <div className='p-4 bg-gray-50 rounded-lg border'>
              <h3 className='text-sm font-semibold mb-2'>Monthly Summary</h3>
              <p className='text-sm text-gray-700'>
                📊 Avg fasting hours: <b>{summary.average} hrs</b>
              </p>
              <p className='text-sm text-gray-700'>
                🔥 Longest 14+ hr streak: <b>{summary.longestStreak} days</b>
              </p>
              <p className='text-sm text-gray-700'>
                🏆 Best fasting day: <b>{summary.best} hrs</b>
              </p>
            </div>
          )}
        </>
      ) : (
        <p className='text-center text-gray-500 text-sm mt-4'>
          Select month & year to generate heatmap.
        </p>
      )}
    </div>
  );
}
