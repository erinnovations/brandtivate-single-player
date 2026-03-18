import { FIELD_LABEL_KEYS } from "@brandtivate/modes/lead-fields";
import type { Branding, LeadField } from "@brandtivate/shared-types/types";
import type { Dispatch, FormEvent, SetStateAction } from "react";

export interface LeadCaptureFormProps {
  branding: Branding;
  fields: LeadField[];
  leadData: Record<string, string>;
  name: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  setLeadData: Dispatch<SetStateAction<Record<string, string>>>;
  t: (key: string, params?: Record<string, string>) => string;
}

export function LeadCaptureForm({
  branding,
  fields,
  leadData,
  name,
  onSubmit,
  setLeadData,
  t,
}: LeadCaptureFormProps) {
  const enabledFields = fields.filter((f) => f.enabled);
  const primaryColor = branding.primaryColor ?? "#2563eb";

  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        fontFamily: "system-ui, sans-serif",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <form
        onSubmit={onSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          maxWidth: "400px",
          width: "100%",
        }}
      >
        {branding.logo && (
          // biome-ignore lint/performance/noImgElement: dynamic CDN URLs from user branding
          <img
            alt={name}
            height={60}
            src={branding.logo}
            style={{
              height: "60px",
              marginBottom: "8px",
              objectFit: "contain",
            }}
            width={200}
          />
        )}
        <h2
          style={{
            fontSize: "20px",
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          {name}
        </h2>
        <p
          style={{
            color: "#666",
            fontSize: "14px",
            textAlign: "center",
          }}
        >
          {t("lead.enterDetails")}
        </p>

        {enabledFields.map((field) => {
          const labelKey = FIELD_LABEL_KEYS[field.key];
          const label = labelKey ? t(labelKey) : field.key;
          return (
            <div key={field.key}>
              <label
                htmlFor={`lead-${field.key}`}
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: 500,
                  marginBottom: "4px",
                }}
              >
                {label}
                {field.required && (
                  <span style={{ color: "#dc2626" }}> *</span>
                )}
              </label>
              <input
                id={`lead-${field.key}`}
                name={field.key}
                onChange={(e) =>
                  setLeadData((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                placeholder={t("placeholder.enterYour", {
                  field: label.toLowerCase(),
                })}
                required={field.required}
                style={{
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "16px",
                  padding: "10px 12px",
                  width: "100%",
                }}
                type={field.key === "email" ? "email" : "text"}
                value={leadData[field.key] ?? ""}
              />
            </div>
          );
        })}

        <button
          style={{
            backgroundColor: primaryColor,
            border: "none",
            borderRadius: "6px",
            color: "white",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: 600,
            marginTop: "8px",
            padding: "12px",
          }}
          type="submit"
        >
          {t("lead.playNow")}
        </button>
      </form>
    </div>
  );
}
