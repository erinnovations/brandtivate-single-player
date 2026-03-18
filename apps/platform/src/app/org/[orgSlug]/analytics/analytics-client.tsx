"use client";

import { Badge } from "@brandtivate/ui/components/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import { BarChart3, TrendingUp, Zap } from "lucide-react";
import Link from "next/link";
import { useFetch } from "../../../../hooks/use-fetch";
import { CreditUsageChart, PlaysOverTimeChart } from "../_analytics/charts";
import {
  AnalyticsError,
  AnalyticsLoading,
  DateRangeFilter,
  SummaryStatCard,
} from "../_analytics/components";
import { useDateFilter } from "../_analytics/use-date-filter";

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
  const { clearDates, dateFrom, dateTo, setDateFrom, setDateTo, url } =
    useDateFilter(`/api/analytics/org/${orgId}`);

  const { data, loading } = useFetch<OrgAnalyticsData>(url);

  if (loading) {
    return <AnalyticsLoading />;
  }

  if (!data) {
    return <AnalyticsError />;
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

      <DateRangeFilter
        dateFrom={dateFrom}
        dateTo={dateTo}
        onClear={clearDates}
        setDateFrom={setDateFrom}
        setDateTo={setDateTo}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryStatCard
          icon={BarChart3}
          title="Total Plays"
          value={data.totalPlays.toLocaleString()}
        />
        <SummaryStatCard
          icon={TrendingUp}
          title="Active Projects"
          value={data.projectStats.filter((p) => p.status === "active").length}
        />
        <SummaryStatCard
          icon={Zap}
          title="Total Projects"
          value={data.projectStats.length}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PlaysOverTimeChart data={data.playsOverTime} />
        <CreditUsageChart data={data.creditUsageOverTime} />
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
