import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { Switch } from "@brandtivate/ui/components/switch";
import {
  Gift,
  Loader2,
  Package,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import type { PersistStatus } from "@brandtivate/schema-renderer/types";

import { useFetch } from "../../../../../../hooks/use-fetch";
import { PersistIndicator } from "./persist-indicator";
import type { SerializedPrize } from "./types";

const CSV_SPLIT_RE = /[\n,]/;

export function PrizeLibraryTab({ onPrizesChange, projectId }: { onPrizesChange?: (prizes: SerializedPrize[]) => void; projectId: string }) {
  const endpoint = `/api/projects/${projectId}/prizes`;
  const { data: initialPrizes, loading } = useFetch<SerializedPrize[]>(endpoint);
  const [prizes, setPrizes] = useState<SerializedPrize[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, PersistStatus>>({});

  // Sync fetched data into local state for CRUD mutations
  useEffect(() => {
    if (initialPrizes) {
      setPrizes(initialPrizes);
      onPrizesChange?.(initialPrizes);
    }
  }, [initialPrizes, onPrizesChange]);

  const handleCreate = useCallback(
    (data: Omit<SerializedPrize, "_id" | "stockUsed">) => {
      setStatuses((prev) => ({ ...prev, create: "saving" }));
      fetch(endpoint, {
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
        .then((res) => {
          if (res.ok) {
            return res.json();
          }
          throw new Error("Failed");
        })
        .then((prize: SerializedPrize) => {
          setPrizes((prev) => {
            const updated = [...prev, prize];
            onPrizesChange?.(updated);
            return updated;
          });
          setShowAddForm(false);
          setStatuses((prev) => ({ ...prev, create: "idle" }));
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, create: "error" }));
        });
    },
    [endpoint, onPrizesChange]
  );

  const handleUpdate = useCallback(
    (prizeId: string, updates: Partial<SerializedPrize>) => {
      setStatuses((prev) => ({ ...prev, [prizeId]: "saving" }));
      fetch(`${endpoint}/${prizeId}`, {
        body: JSON.stringify(updates),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then((res) => {
          if (res.ok) {
            return res.json();
          }
          throw new Error("Failed");
        })
        .then((updated: SerializedPrize) => {
          setPrizes((prev) => {
            const newPrizes = prev.map((p) => (p._id === prizeId ? updated : p));
            onPrizesChange?.(newPrizes);
            return newPrizes;
          });
          setStatuses((prev) => ({ ...prev, [prizeId]: "saved" }));
          setTimeout(() => {
            setStatuses((prev) =>
              prev[prizeId] === "saved" ? { ...prev, [prizeId]: "idle" } : prev
            );
          }, 2000);
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
        });
    },
    [endpoint, onPrizesChange]
  );

  const handleDelete = useCallback(
    (prizeId: string) => {
      setStatuses((prev) => ({ ...prev, [prizeId]: "saving" }));
      fetch(`${endpoint}/${prizeId}`, { method: "DELETE" })
        .then((res) => {
          if (res.ok) {
            setPrizes((prev) => {
              const updated = prev.filter((p) => p._id !== prizeId);
              onPrizesChange?.(updated);
              return updated;
            });
            if (editing === prizeId) {
              setEditing(null);
            }
          } else {
            setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
          }
        })
        .catch(() => {
          setStatuses((prev) => ({ ...prev, [prizeId]: "error" }));
        });
    },
    [editing, endpoint, onPrizesChange]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-medium text-lg">Prize Library</h2>
          <button
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
            onClick={() => {
              setShowAddForm(true);
              setEditing(null);
            }}
            type="button"
          >
            <Plus className="size-3.5" />
            Add Prize
          </button>
        </div>
        <p className="mb-6 text-muted-foreground text-sm">
          Manage prizes that can be referenced by game content like wheel
          segments.
        </p>

        {showAddForm && (
          <PrizeForm
            onCancel={() => setShowAddForm(false)}
            onSave={handleCreate}
            saving={statuses.create === "saving"}
          />
        )}

        {prizes.length === 0 && !showAddForm && (
          <div className="rounded-lg border border-border border-dashed p-8 text-center">
            <Gift className="mx-auto mb-2 size-8 text-muted-foreground/50" />
            <p className="text-muted-foreground text-sm">
              No prizes yet. Add a prize to get started.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {prizes.map((prize) => (
            <PrizeCard
              editing={editing === prize._id}
              key={prize._id}
              onDelete={() => handleDelete(prize._id)}
              onEdit={() =>
                setEditing(editing === prize._id ? null : prize._id)
              }
              onUpdate={(updates) => handleUpdate(prize._id, updates)}
              prize={prize}
              status={statuses[prize._id] ?? "idle"}
            />
          ))}
        </div>
      </div>

      {/* Summary panel */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <h3 className="mb-3 font-medium text-muted-foreground text-sm">
          Summary
        </h3>
        <PrizeSummary prizes={prizes} />
      </div>
    </div>
  );
}

function PrizeForm({
  initialValues,
  onCancel,
  onSave,
  saving,
}: {
  initialValues?: Partial<SerializedPrize>;
  onCancel: () => void;
  onSave: (data: Omit<SerializedPrize, "_id" | "stockUsed">) => void;
  saving?: boolean;
}) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [type, setType] = useState<"physical" | "virtual">(
    initialValues?.type ?? "physical"
  );
  const [image, setImage] = useState(initialValues?.image ?? "");
  const [stock, setStock] = useState(
    initialValues?.stock === undefined ? "" : String(initialValues.stock)
  );
  const [active, setActive] = useState(initialValues?.active ?? true);
  const [couponCodes, setCouponCodes] = useState(
    initialValues?.couponCodes?.join("\n") ?? ""
  );

  const handleSubmit = () => {
    if (!name.trim()) {
      return;
    }
    const codes = couponCodes
      .split("\n")
      .map((c) => c.trim())
      .filter(Boolean);
    onSave({
      active,
      couponCodes: type === "virtual" ? codes : [],
      image: image || undefined,
      name: name.trim(),
      stock: stock ? Number(stock) : undefined,
      type,
    });
  };

  return (
    <div className="mb-4 rounded-lg border border-border bg-card p-4">
      <h3 className="mb-3 font-medium text-sm">
        {initialValues ? "Edit Prize" : "New Prize"}
      </h3>
      <div className="flex flex-col gap-3">
        <div>
          <Label htmlFor="prize-name">Name</Label>
          <Input
            id="prize-name"
            onChange={(e) => setName(e.target.value)}
            placeholder="Prize name"
            value={name}
          />
        </div>
        <div>
          <Label htmlFor="prize-type">Type</Label>
          <div className="mt-1 flex gap-2">
            <button
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                type === "physical"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted"
              }`}
              onClick={() => setType("physical")}
              type="button"
            >
              <Package className="size-3.5" />
              Physical
            </button>
            <button
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                type === "virtual"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted"
              }`}
              onClick={() => setType("virtual")}
              type="button"
            >
              <Gift className="size-3.5" />
              Virtual
            </button>
          </div>
        </div>
        <div>
          <Label htmlFor="prize-image">Image URL</Label>
          <Input
            id="prize-image"
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://..."
            value={image}
          />
        </div>
        <div>
          <Label htmlFor="prize-stock">
            Stock count (leave empty for unlimited)
          </Label>
          <Input
            id="prize-stock"
            min="0"
            onChange={(e) => setStock(e.target.value)}
            placeholder="Unlimited"
            type="number"
            value={stock}
          />
        </div>
        {type === "virtual" && (
          <div>
            <Label htmlFor="prize-coupons">
              Coupon codes (one per line, or paste CSV)
            </Label>
            <textarea
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              id="prize-coupons"
              onChange={(e) => setCouponCodes(e.target.value)}
              placeholder={"CODE-001\nCODE-002\nCODE-003"}
              rows={4}
              value={couponCodes}
            />
            <CouponCsvUpload
              onImport={(codes) =>
                setCouponCodes((prev) =>
                  prev ? `${prev}\n${codes.join("\n")}` : codes.join("\n")
                )
              }
            />
          </div>
        )}
        <div className="flex items-center gap-2">
          <Switch
            checked={active}
            id="prize-active"
            onCheckedChange={setActive}
          />
          <Label htmlFor="prize-active">Active</Label>
        </div>
        <div className="flex gap-2">
          <button
            className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90 disabled:opacity-50"
            disabled={!name.trim() || saving}
            onClick={handleSubmit}
            type="button"
          >
            {saving && <Loader2 className="size-3.5 animate-spin" />}
            {initialValues ? "Save Changes" : "Create Prize"}
          </button>
          <button
            className="rounded-md border border-border px-4 py-2 text-sm transition-colors hover:bg-muted"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function CouponCsvUpload({
  onImport,
}: {
  onImport: (codes: string[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const codes = text
        .split(CSV_SPLIT_RE)
        .map((c) => c.trim())
        .filter(Boolean);
      onImport(codes);
    };
    reader.readAsText(file);
    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  return (
    <div className="mt-1">
      <input
        accept=".csv,.txt"
        className="hidden"
        onChange={handleFile}
        ref={fileRef}
        type="file"
      />
      <button
        className="flex items-center gap-1 text-muted-foreground text-xs transition-colors hover:text-foreground"
        onClick={() => fileRef.current?.click()}
        type="button"
      >
        <Upload className="size-3" />
        Import from CSV
      </button>
    </div>
  );
}

function PrizeCard({
  editing,
  onDelete,
  onEdit,
  onUpdate,
  prize,
  status,
}: {
  editing: boolean;
  onDelete: () => void;
  onEdit: () => void;
  onUpdate: (updates: Partial<SerializedPrize>) => void;
  prize: SerializedPrize;
  status: PersistStatus;
}) {
  const stockDisplay =
    prize.stock === undefined
      ? "Unlimited"
      : `${String(prize.stockUsed)}/${String(prize.stock)}`;

  const couponDisplay =
    prize.type === "virtual"
      ? `${String(prize.couponCodes.length)} codes`
      : null;

  if (editing) {
    return (
      <PrizeForm
        initialValues={prize}
        onCancel={onEdit}
        onSave={(data) => {
          onUpdate(data);
          onEdit();
        }}
      />
    );
  }

  return (
    <div
      className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
        prize.active ? "border-border bg-card" : "border-border/50 bg-muted/30"
      }`}
    >
      {prize.image ? (
        <Image
          alt={prize.name}
          className="size-10 shrink-0 rounded-md object-cover"
          height={40}
          src={prize.image}
          width={40}
        />
      ) : (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
          {prize.type === "virtual" ? (
            <Gift className="size-4 text-muted-foreground" />
          ) : (
            <Package className="size-4 text-muted-foreground" />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={`font-medium text-sm ${
              prize.active ? "" : "text-muted-foreground"
            }`}
          >
            {prize.name}
          </p>
          {!prize.active && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground text-xs">
              Inactive
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-muted-foreground text-xs">
          <span className="capitalize">{prize.type}</span>
          <span>Stock: {stockDisplay}</span>
          {couponDisplay && <span>{couponDisplay}</span>}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <PersistIndicator status={status} />
        <Switch
          checked={prize.active}
          onCheckedChange={(v) => onUpdate({ active: v })}
        />
        <button
          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onEdit}
          title="Edit"
          type="button"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          onClick={onDelete}
          title="Delete"
          type="button"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function PrizeSummary({ prizes }: { prizes: SerializedPrize[] }) {
  const total = prizes.length;
  const activeCount = prizes.filter((p) => p.active).length;
  const physical = prizes.filter((p) => p.type === "physical").length;
  const virtual = prizes.filter((p) => p.type === "virtual").length;
  const totalCoupons = prizes.reduce((sum, p) => sum + p.couponCodes.length, 0);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-muted-foreground text-sm">No prizes configured</p>
        <p className="text-muted-foreground/70 text-xs">
          Add prizes to reference them in game content
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Total prizes</span>
        <span className="font-medium text-sm">{String(total)}</span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Active</span>
        <span className="font-medium text-sm">
          {String(activeCount)} / {String(total)}
        </span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Physical</span>
        <span className="font-medium text-sm">{String(physical)}</span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border p-3">
        <span className="text-muted-foreground text-sm">Virtual</span>
        <span className="font-medium text-sm">{String(virtual)}</span>
      </div>
      {totalCoupons > 0 && (
        <div className="flex items-center justify-between rounded-md border border-border p-3">
          <span className="text-muted-foreground text-sm">
            Total coupon codes
          </span>
          <span className="font-medium text-sm">{String(totalCoupons)}</span>
        </div>
      )}
      <div className="mt-2">
        <h4 className="mb-2 font-medium text-muted-foreground text-xs">
          Prize IDs for game content
        </h4>
        <div className="flex flex-col gap-1">
          {prizes
            .filter((p) => p.active)
            .map((p) => (
              <div
                className="flex items-center gap-2 rounded bg-muted px-2 py-1"
                key={p._id}
              >
                <span className="truncate text-xs">{p.name}</span>
                <code className="ml-auto shrink-0 font-mono text-muted-foreground text-xs">
                  {p._id}
                </code>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
