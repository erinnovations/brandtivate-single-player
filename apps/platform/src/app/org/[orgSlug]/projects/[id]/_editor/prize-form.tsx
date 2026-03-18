import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import { Switch } from "@brandtivate/ui/components/switch";
import { Gift, Loader2, Package, Upload } from "lucide-react";
import { useRef, useState } from "react";

import type { SerializedPrize } from "./types";

const CSV_SPLIT_RE = /[\n,]/;

export function PrizeForm({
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
			.split(CSV_SPLIT_RE)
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
