'use client';

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);
ChartJS.defaults.font.size = 16;

interface MonthlyPoint {
  month: string;
  submissions: number;
  revenue_usd: number;
}

interface StatusSlice {
  status: string;
  count: number;
}

interface OverviewChartsProps {
  monthlySeries: MonthlyPoint[];
  statusBreakdown: StatusSlice[];
}

const SLICE_COLORS = ['#1d4ed8', '#0b1b3a', '#059669', '#d97706', '#64748b', '#dc2626'];

export function OverviewCharts({ monthlySeries, statusBreakdown }: OverviewChartsProps) {
  const barData = {
    labels: monthlySeries.map((item) => item.month.split(' ')[0]),
    datasets: [
      {
        label: 'Submissions',
        data: monthlySeries.map((item) => item.submissions),
        backgroundColor: '#1d4ed8',
        borderRadius: 6,
      },
    ],
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        bodyFont: { size: 16 },
        titleFont: { size: 16 },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 16 }, color: '#51617a' },
      },
      y: {
        beginAtZero: true,
        ticks: { precision: 0, font: { size: 16 }, color: '#51617a' },
        grid: { color: '#dbe3ef' },
      },
    },
  };

  const doughnutData = {
    labels: statusBreakdown.map((item) => item.status.replace(/_/g, ' ')),
    datasets: [
      {
        data: statusBreakdown.map((item) => item.count),
        backgroundColor: statusBreakdown.map((_, idx) => SLICE_COLORS[idx % SLICE_COLORS.length]),
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 16 },
          color: '#0f172a',
          boxWidth: 14,
          padding: 14,
        },
      },
      tooltip: {
        bodyFont: { size: 16 },
        titleFont: { size: 16 },
      },
    },
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[7fr_3fr]">
      {/* 70% Bar Chart */}
      <div className="rounded-md border border-line bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">Monthly Submissions</h2>
            <p className="text-base text-muted">Manuscript volume over the last 6 months</p>
          </div>
          <span className="rounded-md border border-line bg-surface px-3 py-1 text-base font-medium text-muted">
            6 Months
          </span>
        </div>

        <div className="mt-4 h-72">
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      {/* 30% Donut Chart */}
      <div className="rounded-md border border-line bg-white p-6">
        <h2 className="text-lg font-semibold text-ink">Status Breakdown</h2>
        <p className="text-base text-muted">Distribution across review stages</p>

        <div className="mt-4 h-72">
          {statusBreakdown.length === 0 ? (
            <div className="flex h-full items-center justify-center text-base text-muted">No submissions yet</div>
          ) : (
            <Doughnut data={doughnutData} options={doughnutOptions} />
          )}
        </div>
      </div>
    </div>
  );
}
