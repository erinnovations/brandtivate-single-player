import type { Branding } from "@brandtivate/shared-types/types";

export function ErrorView({ message }: { message: string }) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        fontFamily: "system-ui, sans-serif",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <div>
        <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
          Game Not Available
        </h1>
        <p style={{ color: "#666", fontSize: "16px" }}>{message}</p>
      </div>
    </div>
  );
}

export function NotYourTurnView({
  primaryColor,
  projectId,
}: {
  primaryColor: string;
  projectId: string;
}) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui, sans-serif",
        gap: "16px",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "24px", fontWeight: 700 }}>Not Your Turn Yet</h1>
      <p style={{ color: "#666", fontSize: "16px" }}>
        Please wait for your turn or rejoin the queue.
      </p>
      <a
        href={`/play/${projectId}/join`}
        style={{
          backgroundColor: primaryColor,
          borderRadius: "8px",
          color: "white",
          display: "inline-block",
          fontSize: "16px",
          fontWeight: 600,
          padding: "12px 24px",
          textDecoration: "none",
        }}
      >
        Back to Queue
      </a>
    </div>
  );
}

export function CompletedView({
  branding,
  name,
  primaryColor,
}: {
  branding: Branding;
  name: string;
  primaryColor: string;
}) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui, sans-serif",
        gap: "16px",
        height: "100dvh",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      {branding.logo && (
        // biome-ignore lint/performance/noImgElement: dynamic CDN URLs
        <img
          alt={name}
          height={60}
          src={branding.logo}
          style={{ height: "60px", objectFit: "contain" }}
          width={200}
        />
      )}
      <h1 style={{ color: primaryColor, fontSize: "28px", fontWeight: 700 }}>
        Thanks for playing!
      </h1>
      <p style={{ color: "#666", fontSize: "16px" }}>Your turn is complete.</p>
    </div>
  );
}
