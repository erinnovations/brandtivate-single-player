"use client";

import { Badge } from "@brandtivate/ui/components/badge";
import { Button } from "@brandtivate/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import {
  ArrowLeft,
  BarChart3,
  Download,
  RefreshCw,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFetch } from "../../../../../../hooks/use-fetch";
import {
  PlaysOverTimeChart,
  PrizeDistributionChart,
} from "../../../_analytics/charts";
import {
  AnalyticsError,
  AnalyticsLoading,
  DateRangeFilter,
  SummaryStatCard,
} from "../../../_analytics/components";
import { useDateFilter } from "../../../_analytics/use-date-filter";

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

export function ProjectAnalyticsClient({
  orgSlug,
  project,
}: ProjectAnalyticsClientProps) {
  const [chartInterval, setChartInterval] = useState<TimeInterval>("1d");

  const baseUrl = useMemo(
    () => `/api/analytics/project/${project._id}`,
    [project._id]
  );
  const {
    clearDates,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
    url: dateUrl,
  } = useDateFilter(baseUrl);

  const url = `${dateUrl}${dateUrl.includes("?") ? "&" : "?"}interval=${chartInterval}`;
  const { data, loading, refetch } = useFetch<AnalyticsData>(url);

  // Real-time updates every 30s for active projects
  useEffect(() => {
    if (project.status === "active") {
      const id = setInterval(refetch, 30_000);
      return () => clearInterval(id);
    }
  }, [project.status, refetch]);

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
    return <AnalyticsLoading />;
  }

  if (!data) {
    return <AnalyticsError />;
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
          <Button onClick={refetch} size="sm" variant="outline">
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

      <DateRangeFilter
        dateFrom={dateFrom}
        dateTo={dateTo}
        onClear={clearDates}
        setDateFrom={setDateFrom}
        setDateTo={setDateTo}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryStatCard
          icon={BarChart3}
          title="Total Plays"
          value={data.totalPlays.toLocaleString()}
        />
        <SummaryStatCard
          icon={Users}
          title="Unique Players"
          value={data.uniquePlayers.toLocaleString()}
        />
        <SummaryStatCard
          icon={Target}
          title="Lead Capture Rate"
          value={`${data.leadCaptureRate}%`}
        />
        <SummaryStatCard
          icon={Trophy}
          title="Activations"
          value={data.activationStats.length}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PlaysOverTimeChart
          data={data.playsOverTime}
          interval={chartInterval}
          intervalSelector={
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
          }
        />
        <PrizeDistributionChart data={data.prizeDistribution} />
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
