"use client";

/**
 * Join view for BYOD mode.
 * Shows a form for the player to enter their name and optional lead data,
 * then adds them to the queue.
 */

import { type FormEvent, useState } from "react";
import type { JoinViewProps } from "./types";

interface QueuePositionInfo {
  /** Estimated wait message */
  message: string;
  /** 0-based position in queue, or -1 if not in queue */
  position: number;
}

type TranslateFn = (
  key: string,
  params?: Record<string, string | number>
) => string;

const fallbackT: TranslateFn = (key) => key;

export interface JoinModeProps extends JoinViewProps {
  /** Queue position info after joining (null if not joined yet) */
  queuePosition?: QueuePositionInfo | null;
  /** Translation function for player-facing strings */
  t?: TranslateFn;
}

export function JoinMode({
  leadCaptureEnabled,
  leadFields,
  onJoin,
  queuePosition,
  t = fallbackT,
}: JoinModeProps) {
  const [playerName, setPlayerName] = useState("");
  const [leadData, setLeadData] = useState<Record<string, string>>({});
  const [hasJoined, setHasJoined] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!playerName.trim()) {
      return;
    }
    const hasLeadName = leadCaptureEnabled && (leadFields ?? []).some(f => f.enabled && f.key === "name");
    const finalLeadData = hasLeadName ? { ...leadData, name: playerName.trim() } : leadData;
    onJoin(playerName.trim(), finalLeadData);
    setHasJoined(true);
  }

  if (hasJoined) {
    return (
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "24px",
        }}
      >
        <h2
          style={{
            fontSize: "24px",
            fontWeight: 700,
            margin: 0,
          }}
        >
          {t("queue.inQueue")}
        </h2>
        <p
          style={{
            color: "#666",
            fontSize: "16px",
            margin: 0,
          }}
        >
          {queuePosition ? queuePosition.message : t("queue.waiting")}
        </p>
        {queuePosition && queuePosition.position >= 0 ? (
          <div
            style={{
              backgroundColor: "#f3f4f6",
              borderRadius: "12px",
              fontSize: "48px",
              fontWeight: 700,
              padding: "24px 48px",
            }}
          >
            #{queuePosition.position + 1}
          </div>
        ) : null}
      </div>
    );
  }

  const activeLeadFields = leadCaptureEnabled
    ? (leadFields ?? []).filter((f) => f.enabled && f.key !== "name")
    : [];

  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "24px",
      }}
    >
      <h2
        style={{
          fontSize: "24px",
          fontWeight: 700,
          margin: 0,
        }}
      >
        {t("queue.joinGame")}
      </h2>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          maxWidth: "400px",
          width: "100%",
        }}
      >
        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600 }}>
            {t("queue.yourName")} *
          </span>
          <input
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder={t("placeholder.enterYour", {
              field: t("lead.fieldName").toLowerCase(),
            })}
            required
            style={{
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "16px",
              padding: "12px",
            }}
            type="text"
            value={playerName}
          />
        </label>

        {activeLeadFields.map((field) => (
          <label
            key={field.key}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <span style={{ fontSize: "14px", fontWeight: 600 }}>
              {formatFieldLabel(field.key, t)}
              {field.required ? " *" : ""}
            </span>
            <input
              onChange={(e) =>
                setLeadData((prev) => ({
                  ...prev,
                  [field.key]: e.target.value,
                }))
              }
              placeholder={t("placeholder.enterYour", {
                field: formatFieldLabel(field.key, t).toLowerCase(),
              })}
              required={field.required}
              style={{
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "16px",
                padding: "12px",
              }}
              type={field.key === "email" ? "email" : "text"}
              value={leadData[field.key] ?? ""}
            />
          </label>
        ))}

        <button
          style={{
            backgroundColor: "#2563eb",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: 600,
            marginTop: "8px",
            padding: "14px",
          }}
          type="submit"
        >
          {t("queue.joinQueue")}
        </button>
      </form>
    </div>
  );
}

const FIELD_LABEL_KEYS: Record<string, string> = {
  company: "lead.fieldCompany",
  email: "lead.fieldEmail",
  name: "lead.fieldName",
  phone: "lead.fieldPhone",
};

function formatFieldLabel(key: string, t: TranslateFn): string {
  const labelKey = FIELD_LABEL_KEYS[key];
  if (labelKey) {
    return t(labelKey);
  }
  return key.charAt(0).toUpperCase() + key.slice(1);
}
