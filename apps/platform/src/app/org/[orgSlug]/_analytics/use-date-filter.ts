"use client";

import { useMemo, useState } from "react";

export function useDateFilter(baseUrl: string) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const url = useMemo(() => {
    const params = new URLSearchParams();
    if (dateFrom) {
      params.set("from", dateFrom);
    }
    if (dateTo) {
      params.set("to", dateTo);
    }
    const qs = params.toString();
    return `${baseUrl}${qs ? `?${qs}` : ""}`;
  }, [baseUrl, dateFrom, dateTo]);

  function clearDates() {
    setDateFrom("");
    setDateTo("");
  }

  return { clearDates, dateFrom, dateTo, setDateFrom, setDateTo, url };
}
