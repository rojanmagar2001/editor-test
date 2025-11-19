import { createFileRoute } from "@tanstack/react-router";

// src/pages/ComposeEmailPage.tsx

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmailComposer from "@/registry/editor/components/EmailComposer";
import type { EmailComposerPayload } from "@/registry/editor/lib/emailHtml";
import {
	buildContentHtml,
	buildEmailHtml,
} from "@/registry/editor/lib/emailHtml";

const ComposeEmailPage: React.FC = () => {
	const [payload, setPayload] = useState<EmailComposerPayload | null>(null);
	const [builtEmailHtml, setBuiltEmailHtml] = useState("");
	const [builtContentHtml, setBuiltContentHtml] = useState("");

	// example upload implementation – adjust /api/upload to your backend
	const handleImageUpload = async (file: File): Promise<string> => {
		const formData = new FormData();
		formData.append("file", file);

		const res = await fetch("/api/upload", {
			method: "POST",
			body: formData,
		});

		if (!res.ok) {
			throw new Error("Upload failed");
		}

		const data = await res.json();
		return data.url as string; // should be public URL
	};

	const handleBuildHtml = () => {
		if (!payload) return;
		const emailHtml = buildEmailHtml(payload);
		const contentHtml = buildContentHtml(payload, {
			wrapperClassName: "prose max-w-none",
		});
		setBuiltEmailHtml(emailHtml);
		setBuiltContentHtml(contentHtml);
	};

	return (
		<div className="mx-auto flex max-w-6xl flex-col gap-6 p-4">
			<EmailComposer
				onChange={setPayload}
				onImageUpload={handleImageUpload}
				onVariableSelected={(v) => {
					console.log("Selected variable:", v);
				}}
			/>

			<div className="flex flex-wrap items-center gap-2">
				<Button onClick={handleBuildHtml} disabled={!payload}>
					Build HTML for email & content
				</Button>
				{payload && (
					<span className="text-xs text-muted-foreground">
						Subject: <strong>{payload.subject || "(empty)"}</strong>
					</span>
				)}
			</div>

			<div className="grid gap-4 md:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle className="text-sm">Email HTML (full email)</CardTitle>
					</CardHeader>
					<CardContent>
						<textarea
							readOnly
							value={builtEmailHtml}
							className="h-64 w-full resize-none rounded-xl border bg-muted/40 p-3 font-mono text-xs"
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="text-sm">Content HTML (web)</CardTitle>
					</CardHeader>
					<CardContent>
						<textarea
							readOnly
							value={builtContentHtml}
							className="h-64 w-full resize-none rounded-xl border bg-muted/40 p-3 font-mono text-xs"
						/>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};

export const Route = createFileRoute("/demo/email-editor")({
	component: RouteComponent,
});

function RouteComponent() {
	return <ComposeEmailPage />;
}
