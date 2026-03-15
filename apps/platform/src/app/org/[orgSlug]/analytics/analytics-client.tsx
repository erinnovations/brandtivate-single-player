"use client";

import { Badge } from "@brandtivate/ui/components/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { BarChart3, Loader2, TrendingUp, Zap } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface OrgAnalyticsData {
  creditUsageOverTime: Array<{ credits: number; date: string }>;
  playsOverTime: Array<{ date: string; plays: number }>;
  projectStats: Array<{
    _id: string;
    gameId: string;
    name: string;
    plays: number;
    status: string;
  }>;
  totalPlays: number;
}

interface OrgAnalyticsClientProps {
  orgId: string;
  orgSlug: string;
}

export function OrgAnalyticsClient({
  orgId,
  orgSlug,
}: OrgAnalyticsClientProps) {
  const [data, setData] = useState<OrgAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchAnalytics = useCallback(async () => {
    const params = new URLSearchParams();
    if (dateFrom) {
      params.set("from", dateFrom);
    }
    if (dateTo) {
      params.set("to", dateTo);
    }

    const qs = params.toString();
    const url = `/api/analytics/org/${orgId}${qs ? `?${qs}` : ""}`;

    const res = await fetch(url);
    if (res.ok) {
      const json = (await res.json()) as OrgAnalyticsData;
      setData(json);
    }
    setLoading(false);
  }, [orgId, dateFrom, dateTo]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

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

  const sortedProjects = [...data.projectStats].sort(
    (a, b) => b.plays - a.plays
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="font-semibold text-2xl">Analytics Overview</h1>
        <p className="text-muted-foreground text-sm">
          Aggregate analytics across all projects
        </p>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardContent className="flex items-end gap-4 pt-4">
          <div className="space-y-1">
            <Label htmlFor="org-date-from">From</Label>
            <Input
              id="org-date-from"
              onChange={(e) => setDateFrom(e.target.value)}
              type="date"
              value={dateFrom}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="org-date-to">To</Label>
            <Input
              id="org-date-to"
              onChange={(e) => setDateTo(e.target.value)}
              type="date"
              value={dateTo}
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              Active Projects
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {data.projectStats.filter((p) => p.status === "active").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">
              Total Projects
            </CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{data.projectStats.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Plays Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Plays Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            {data.playsOverTime.length > 0 ? (
              <ResponsiveContainer height={300} width="100%">
                <LineChart data={data.playsOverTime}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    fontSize={12}
                    tickFormatter={(v) =>
                      new Date(String(v)).toLocaleDateString("en", {
                        day: "numeric",
                        month: "short",
                      })
                    }
                  />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip
                    labelFormatter={(v) =>
                      new Date(String(v)).toLocaleDateString()
                    }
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

        {/* Credit Usage Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Credit Usage Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            {data.creditUsageOverTime.length > 0 ? (
              <ResponsiveContainer height={300} width="100%">
                <BarChart data={data.creditUsageOverTime}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    fontSize={12}
                    tickFormatter={(v) =>
                      new Date(String(v)).toLocaleDateString("en", {
                        day: "numeric",
                        month: "short",
                      })
                    }
                  />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip
                    labelFormatter={(v) =>
                      new Date(String(v)).toLocaleDateString()
                    }
                  />
                  <Bar
                    dataKey="credits"
                    fill="var(--color-chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
                No credit usage data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Project Breakdown Table */}
      {sortedProjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Projects by Plays</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pr-4 pb-2">Project</th>
                    <th className="pr-4 pb-2">Game</th>
                    <th className="pr-4 pb-2">Plays</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProjects.map((p) => (
                    <tr className="border-b last:border-0" key={p._id}>
                      <td className="py-2 pr-4">
                        <Link
                          className="text-foreground underline-offset-4 hover:underline"
                          href={`/org/${orgSlug}/projects/${p._id}/analytics`}
                        >
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-2 pr-4 text-muted-foreground">
                        {p.gameId}
                      </td>
                      <td className="py-2 pr-4 font-medium">
                        {p.plays.toLocaleString()}
                      </td>
                      <td className="py-2">
                        <Badge
                          variant={
                            p.status === "active" ? "default" : "secondary"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
