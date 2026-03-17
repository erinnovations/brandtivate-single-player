"use client";

import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import {
  ArrowLeft,
  BarChart3,
  Download,
  Loader2,
  RefreshCw,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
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

interface ActivationStat {
  _id: string;
  activeHours: number;
  expiresAt: string;
  includedPlays: number;
  overage: number;
  playCount: number;
  startsAt: string;
  status: string;
}

interface AnalyticsData {
  activationStats: ActivationStat[];
  leadCaptureRate: number;
  playsOverTime: Array<{ date: string; plays: number }>;
  prizeDistribution: Array<{ count: number; name: string }>;
  totalPlays: number;
  uniquePlayers: number;
}

interface ProjectAnalyticsClientProps {
  orgSlug: string;
  project: {
    _id: string;
    gameId: string;
    name: string;
    status: string;
  };
}

type TimeInterval = "1d" | "1h" | "15m" | "5m";

const PIE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export function ProjectAnalyticsClient({
  orgSlug,
  project,
}: ProjectAnalyticsClientProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [chartInterval, setChartInterval] = useState<TimeInterval>("1d");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAnalytics = useCallback(async () => {
    const params = new URLSearchParams();
    if (dateFrom) {
      params.set("from", dateFrom);
    }
    if (dateTo) {
      params.set("to", dateTo);
    }
    params.set("interval", chartInterval);

    const qs = params.toString();
    const url = `/api/analytics/project/${project._id}${qs ? `?${qs}` : ""}`;

    const res = await fetch(url);
    if (res.ok) {
      const json = (await res.json()) as AnalyticsData;
      setData(json);
    }
    setLoading(false);
  }, [project._id, dateFrom, dateTo, chartInterval]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Real-time updates every 30s for active projects
  useEffect(() => {
    if (project.status === "active") {
      intervalRef.current = setInterval(fetchAnalytics, 30_000);
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [project.status, fetchAnalytics]);

  function handleExportSessions(activationId?: string) {
    const params = new URLSearchParams({ type: "sessions" });
    if (dateFrom) {
      params.set("from", dateFrom);
    }
    if (dateTo) {
      params.set("to", dateTo);
    }
    if (activationId) {
      params.set("activationId", activationId);
    }
    window.open(
      `/api/analytics/project/${project._id}/export?${params.toString()}`,
      "_blank"
    );
  }

  function handleExportActivations() {
    window.open(
      `/api/analytics/project/${project._id}/export?type=activations`,
      "_blank"
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Failed to load analytics data.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/org/${orgSlug}/projects/${project._id}`}>
            <Button size="icon" variant="ghost">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="font-semibold text-2xl">
              {project.name} — Analytics
            </h1>
            <p className="text-muted-foreground text-sm">
              {project.gameId} &middot;{" "}
              <Badge variant="outline">{project.status}</Badge>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => {
              setLoading(true);
              fetchAnalytics();
            }}
            size="sm"
            variant="outline"
          >
            <RefreshCw className="mr-1 h-3 w-3" />
            Refresh
          </Button>
          <Button
            onClick={() => handleExportSessions()}
            size="sm"
            variant="outline"
          >
            <Download className="mr-1 h-3 w-3" />
            Export Sessions
          </Button>
          <Button onClick={handleExportActivations} size="sm" variant="outline">
            <Download className="mr-1 h-3 w-3" />
            Export Activations
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardContent className="flex items-end gap-4 pt-4">
          <div className="space-y-1">
            <Label htmlFor="date-from">From</Label>
            <Input
              id="date-from"
              onChange={(e) => setDateFrom(e.target.value)}
              type="date"
              value={dateFrom}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="date-to">To</Label>
            <Input
              id="date-to"
              onChange={(e) => setDateTo(e.target.value)}
              type="date"
              value={dateTo}
            />
          </div>
          <Button
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
            size="sm"
            variant="ghost"
          >
            Clear
          </Button>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">Total Plays</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {data.totalPlays.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">
              Unique Players
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {data.uniquePlayers.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">
              Lead Capture Rate
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{data.leadCaptureRate}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">Activations</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {data.activationStats.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Plays Over Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Plays Over Time</CardTitle>
            <div className="flex gap-1">
              {(["5m", "15m", "1h", "1d"] as const).map((iv) => (
                <Button
                  key={iv}
                  onClick={() => setChartInterval(iv)}
                  size="sm"
                  variant={chartInterval === iv ? "default" : "outline"}
                >
                  {iv}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {data.playsOverTime.length > 0 ? (
              <ResponsiveContainer height={300} width="100%">
                <LineChart data={data.playsOverTime}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    fontSize={12}
                    tickFormatter={(v) => {
                      const d = new Date(String(v));
                      if (chartInterval === "1d") {
                        return d.toLocaleDateString("en", {
                          day: "numeric",
                          month: "short",
                        });
                      }
                      return d.toLocaleString("en", {
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        month: "short",
                      });
                    }}
                  />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip
                    labelFormatter={(v) => {
                      const d = new Date(String(v));
                      if (chartInterval === "1d") {
                        return d.toLocaleDateString();
                      }
                      return d.toLocaleString();
                    }}
                  />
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
              <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
                No play data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Prize Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Prize Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {data.prizeDistribution.length > 0 ? (
              <ResponsiveContainer height={300} width="100%">
                <PieChart>
                  <Pie
                    cx="50%"
                    cy="50%"
                    data={data.prizeDistribution}
                    dataKey="count"
                    innerRadius={60}
                    label={({ name, percent }) =>
                      `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
                    }
                    nameKey="name"
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {data.prizeDistribution.map((_, i) => (
                      <Cell
                        fill={PIE_COLORS[i % PIE_COLORS.length]}
                        key={PIE_COLORS[i % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, _name: string, props: { payload?: { name?: string } }) => [
                      value,
                      props.payload?.name ?? _name,
                    ]}
                  />
                  <Legend
                    formatter={(_value: string, entry: { payload?: { name?: string } }) =>
                      entry.payload?.name ?? _value
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
                No prize data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activation Stats Table */}
      {data.activationStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Activation History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pr-4 pb-2">Started</th>
                    <th className="pr-4 pb-2">Duration</th>
                    <th className="pr-4 pb-2">Plays</th>
                    <th className="pr-4 pb-2">Included</th>
                    <th className="pr-4 pb-2">Overage</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2" />
                  </tr>
                </thead>
                <tbody>
                  {data.activationStats.map((a) => (
                    <tr className="border-b last:border-0" key={a._id}>
                      <td className="py-2 pr-4">
                        {new Date(a.startsAt).toLocaleDateString()}
                      </td>
                      <td className="py-2 pr-4">{a.activeHours}h</td>
                      <td className="py-2 pr-4">{a.playCount}</td>
                      <td className="py-2 pr-4">{a.includedPlays}</td>
                      <td className="py-2 pr-4">
                        {a.overage > 0 ? (
                          <span className="text-destructive">+{a.overage}</span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-2">
                        <Badge
                          variant={
                            a.status === "active" ? "default" : "secondary"
                          }
                        >
                          {a.status}
                        </Badge>
                      </td>
                      <td className="py-2">
                        <Button
                          onClick={() => handleExportSessions(a._id)}
                          size="sm"
                          variant="ghost"
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Real-time indicator */}
      {project.status === "active" && (
        <p className="text-center text-muted-foreground text-xs">
          Auto-refreshing every 30 seconds
        </p>
      )}
    </div>
  );
}
