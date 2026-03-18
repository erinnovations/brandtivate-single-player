"use client";

import { Button } from "@brandtivate/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@brandtivate/ui/components/card";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import type { LucideIcon } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useId } from "react";

// --- Loading / Error ---

export function AnalyticsLoading() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export function AnalyticsError() {
  return (
    <div className="p-8 text-center text-muted-foreground">
      Failed to load analytics data.
    </div>
  );
}

// --- Summary Stat Card ---

interface SummaryStatCardProps {
  icon: LucideIcon;
  title: string;
  value: number | string;
}

export function SummaryStatCard({
  icon: Icon,
  title,
  value,
}: SummaryStatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="font-medium text-sm">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="font-bold text-2xl">{value}</div>
      </CardContent>
    </Card>
  );
}

// --- Date Range Filter ---

interface DateRangeFilterProps {
  dateFrom: string;
  dateTo: string;
  onClear?: () => void;
  setDateFrom: (v: string) => void;
  setDateTo: (v: string) => void;
}

export function DateRangeFilter({
  dateFrom,
  dateTo,
  onClear,
  setDateFrom,
  setDateTo,
}: DateRangeFilterProps) {
  const id = useId();
  return (
    <Card>
      <CardContent className="flex items-end gap-4 pt-4">
        <div className="space-y-1">
          <Label htmlFor={`${id}-from`}>From</Label>
          <Input
            id={`${id}-from`}
            onChange={(e) => setDateFrom(e.target.value)}
            type="date"
            value={dateFrom}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`${id}-to`}>To</Label>
          <Input
            id={`${id}-to`}
            onChange={(e) => setDateTo(e.target.value)}
            type="date"
            value={dateTo}
          />
        </div>
        {onClear && (
          <Button onClick={onClear} size="sm" variant="ghost">
            Clear
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
