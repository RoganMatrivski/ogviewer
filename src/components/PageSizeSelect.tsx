"use client";

export default function PageSizeSelect({
	sizes,
	value,
}: {
	sizes: number[];
	value: number;
}) {
	return (
		<select
			name="size"
			aria-label="Cards per page"
			defaultValue={value}
			onChange={(e) => e.currentTarget.form?.requestSubmit()}
			className="rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm"
		>
			{sizes.map((size) => (
				<option key={size} value={size}>
					{size} / page
				</option>
			))}
		</select>
	);
}
