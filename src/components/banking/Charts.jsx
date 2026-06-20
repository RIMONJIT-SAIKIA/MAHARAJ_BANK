import { useMemo } from "react";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const hsl = (v, alpha = 1) => `hsl(${css(v)} / ${alpha})`;

export function BalanceTrendChart({ transactions, currentBalance }) {
  const data = useMemo(() => {
    const days = 30;
    const labels = [];
    const points = [];
    const now = new Date();
    // Walk forward day-by-day building balance via tx history.
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    // Compute starting balance = currentBalance - sum of all signed amounts
    const totalDelta = sorted.reduce(
      (s, t) => s + (t.type === "deposit" ? t.amount : -t.amount),
      0
    );
    let running = (currentBalance || 0) - totalDelta;

    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      day.setHours(23, 59, 59, 999);
      while (sorted.length && new Date(sorted[0].createdAt) <= day) {
        const t = sorted.shift();
        running += t.type === "deposit" ? t.amount : -t.amount;
      }
      labels.push(
        day.toLocaleDateString(undefined, { month: "short", day: "numeric" })
      );
      points.push(Number(running.toFixed(2)));
    }
    return { labels, points };
  }, [transactions, currentBalance]);

  return (
    <Line
      data={{
        labels: data.labels,
        datasets: [
          {
            label: "Balance",
            data: data.points,
            borderColor: hsl("--primary"),
            backgroundColor: (context) => {
              const ctx = context.chart.ctx;
              const gradient = ctx.createLinearGradient(0, 0, 0, 300);
              gradient.addColorStop(0, hsl("--primary", 0.5));
              gradient.addColorStop(1, hsl("--primary", 0.0));
              return gradient;
            },
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: hsl("--primary"),
            borderWidth: 3,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 2000,
          easing: "easeOutQuart",
        },
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: { 
          legend: { display: false },
          tooltip: {
            backgroundColor: hsl("--card", 0.9),
            titleColor: hsl("--foreground"),
            bodyColor: hsl("--foreground"),
            borderColor: hsl("--border"),
            borderWidth: 1,
            padding: 12,
            boxPadding: 6,
            usePointStyle: true,
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: hsl("--muted-foreground") } },
          y: { ticks: { color: hsl("--muted-foreground") } },
        },
      }}
    />
  );
}

export function DepositsVsWithdrawalsChart({ transactions }) {
  const data = useMemo(() => {
    const months = 6;
    const labels = [];
    const dep = Array(months).fill(0);
    const wd = Array(months).fill(0);
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(d.toLocaleDateString(undefined, { month: "short" }));
    }
    transactions.forEach((t) => {
      const d = new Date(t.createdAt);
      const diff =
        (now.getFullYear() - d.getFullYear()) * 12 +
        (now.getMonth() - d.getMonth());
      if (diff >= 0 && diff < months) {
        const idx = months - 1 - diff;
        if (t.type === "deposit") dep[idx] += t.amount;
        else wd[idx] += t.amount;
      }
    });
    return { labels, dep, wd };
  }, [transactions]);

  return (
    <Bar
      data={{
        labels: data.labels,
        datasets: [
          {
            label: "Deposits",
            data: data.dep,
            backgroundColor: hsl("--success", 0.85),
            borderRadius: 6,
          },
          {
            label: "Withdrawals",
            data: data.wd,
            backgroundColor: hsl("--destructive", 0.85),
            borderRadius: 6,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 2000,
          easing: "easeOutQuart",
        },
        plugins: { 
          legend: { labels: { color: hsl("--foreground") } },
          tooltip: {
            backgroundColor: hsl("--card", 0.9),
            titleColor: hsl("--foreground"),
            bodyColor: hsl("--foreground"),
            borderColor: hsl("--border"),
            borderWidth: 1,
            padding: 12,
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: hsl("--muted-foreground") } },
          y: { ticks: { color: hsl("--muted-foreground") } },
        },
      }}
    />
  );
}

export function VolumeChart({ transactions }) {
  const data = useMemo(() => {
    const days = 14;
    const labels = [];
    const totals = Array(days).fill(0);
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString(undefined, { month: "short", day: "numeric" }));
    }
    transactions.forEach((t) => {
      const d = new Date(t.createdAt);
      const diffDays = Math.floor((now - d) / 86_400_000);
      if (diffDays >= 0 && diffDays < days) {
        totals[days - 1 - diffDays] += t.amount;
      }
    });
    return { labels, totals };
  }, [transactions]);

  return (
    <Bar
      data={{
        labels: data.labels,
        datasets: [
          {
            label: "Daily volume",
            data: data.totals,
            backgroundColor: hsl("--primary", 0.85),
            borderRadius: 6,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: hsl("--muted-foreground") } },
          y: { ticks: { color: hsl("--muted-foreground") } },
        },
      }}
    />
  );
}
