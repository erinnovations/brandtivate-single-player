"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PIE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

const EMPTY_STATE_CLASS =
  "flex h-[300px] items-center justify-center text-muted-foreground text-sm";

function formatDateShort(v: unknown) {
  return new Date(String(v)).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
  });
}

function formatDateFull(v: unknown) {
  return new Date(String(v)).toLocaleDateString();
}

function formatDateTimeFull(v: unknown) {
  return new Date(String(v)).toLocaleString();
}

function formatDateTimeShort(v: unknown) {
  return new Date(String(v)).toLocaleString("en", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  });
}

// --- Plays Over Time ---

interface PlaysOverTimeChartProps {
  data: Array<{ date: string; plays: number }>;
  interval?: "1d" | "1h" | "15m" | "5m";
  intervalSelector?: React.ReactNode;
}

export function PlaysOverTimeChart({
  data,
  interval = "1d",
  intervalSelector,
}: PlaysOverTimeChartProps) {
  const tickFormatter =
    interval === "1d" ? formatDateShort : formatDateTimeShort;
  const labelFormatter =
    interval === "1d" ? formatDateFull : formatDateTimeFull;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Plays Over Time</CardTitle>
        {intervalSelector}
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer height={300} width="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                fontSize={12}
                tickFormatter={tickFormatter}
              />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip labelFormatter={labelFormatter} />
              <Line
                dataKey="plays"
                dot={false}
                stroke="var(--color-chart-1)"
                strokeWidth={2}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={EMPTY_STATE_CLASS}>No play data yet</div>
        )}
      </CardContent>
    </Card>
  );
}

// --- Credit Usage Over Time ---

interface CreditUsageChartProps {
  data: Array<{ credits: number; date: string }>;
}

export function CreditUsageChart({ data }: CreditUsageChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Credit Usage Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                fontSize={12}
                tickFormatter={formatDateShort}
              />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip labelFormatter={formatDateFull} />
              <Bar
                dataKey="credits"
                fill="var(--color-chart-2)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className={EMPTY_STATE_CLASS}>No credit usage data yet</div>
        )}
      </CardContent>
    </Card>
  );
}

// --- Prize Distribution ---

interface PrizeDistributionChartProps {
  data: Array<{ count: number; name: string }>;
}

export function PrizeDistributionChart({ data }: PrizeDistributionChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Prize Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer height={300} width="100%">
            <PieChart>
              <Pie
                cx="50%"
                cy="50%"
                data={data}
                dataKey="count"
                innerRadius={60}
                label={({ name, percent }) =>
                  `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
                }
                nameKey="name"
                outerRadius={100}
                paddingAngle={2}
              >
                {data.map((entry, i) => (
                  <Cell
                    fill={PIE_COLORS[i % PIE_COLORS.length]}
                    key={entry.name}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, props) => [
                  value,
                  (props.payload as { name?: string })?.name ?? _name,
                ]}
              />
              <Legend
                formatter={(_value, entry) =>
                  (entry.payload as { name?: string })?.name ?? _value
                }
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className={EMPTY_STATE_CLASS}>No prize data yet</div>
        )}
      </CardContent>
    </Card>
  );
}
