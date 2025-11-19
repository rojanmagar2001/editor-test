// src/components/EmailComposer.tsx
/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: <explanation> */
/** biome-ignore-all lint/correctness/useUniqueElementIds: <explanation> */
/** biome-ignore-all lint/suspicious/noExplicitAny: <explanation> */
/** biome-ignore-all lint/correctness/useExhaustiveDependencies: <explanation> */
/** biome-ignore-all lint/suspicious/useIterableCallbackReturn: <explanation> */

import CharacterCount from "@tiptap/extension-character-count";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
	AlignCenter,
	AlignLeft,
	AlignRight,
	Bold,
	CaseSensitive,
	Code2,
	Columns,
	Combine,
	Eye,
	Heading1,
	Heading2,
	Image as ImageIcon,
	Italic,
	Link2,
	List,
	ListOrdered,
	Monitor,
	Palette,
	Quote,
	Redo2,
	Rows,
	SeparatorHorizontal,
	Smartphone,
	Sparkles,
	Split,
	Table2,
	Underline as UnderlineIcon,
	Undo2,
	Unlink,
	Variable as VariableIcon,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "@/components/ui/command";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import {
	type TemplateVariable,
	templateVariables,
} from "@/registry/editor/config/templateVariables";
import type { EmailComposerPayload } from "@/registry/editor/lib/emailHtml";

type EmailComposerProps = {
	initialSubject?: string;
	initialHeaderHtml?: string;
	initialBodyHtml?: string;
	initialFooterHtml?: string;

	onChange?: (payload: EmailComposerPayload) => void;
	onImageUpload?: (file: File) => Promise<string>;
	onVariableSelected?: (variable: TemplateVariable) => void;
};

const snippets = [
	{
		label: "Simple signature",
		content: "<p>Best regards,<br/>{{full_name}}<br/>{{company_name}}</p>",
	},
	{
		label: "Marketing footer",
		content:
			'<p style="font-size:12px;color:#6b7280;">You are receiving this email because you subscribed to updates from {{company_name}}. If you\'d like to stop receiving these emails, click {{unsubscribe_link}}.</p>',
	},
	{
		label: "Transactional footer",
		content:
			'<p style="font-size:12px;color:#6b7280;">This is a system notification from {{company_name}}. Please do not reply to this email.</p>',
	},
];

const textColors = [
	{ label: "Default", value: "" },
	{ label: "Red", value: "#dc2626" },
	{ label: "Orange", value: "#ea580c" },
	{ label: "Yellow", value: "#ca8a04" },
	{ label: "Green", value: "#16a34a" },
	{ label: "Blue", value: "#2563eb" },
	{ label: "Purple", value: "#7c3aed" },
	{ label: "Gray", value: "#4b5563" },
];

const highlightColors = [
	{ label: "None", value: "" },
	{ label: "Soft yellow", value: "#fef9c3" },
	{ label: "Soft green", value: "#dcfce7" },
	{ label: "Soft blue", value: "#dbeafe" },
	{ label: "Soft rose", value: "#ffe4e6" },
];

const buildExtensions = (placeholder: string) => [
	StarterKit.configure({
		heading: { levels: [1, 2, 3] },
		horizontalRule: false,
	}),
	Underline,
	TextStyle,
	Color.configure({ types: ["textStyle"] }),
	Link.configure({
		openOnClick: false,
		linkOnPaste: true,
	}),
	Placeholder.configure({ placeholder }),
	TextAlign.configure({
		types: ["heading", "paragraph"],
	}),
	CharacterCount.configure(),
	Highlight.configure({ multicolor: true }),
	HorizontalRule,
	Image.configure({
		inline: false,
		allowBase64: false,
	}),
	Table.configure({
		resizable: false,
		HTMLAttributes: {
			class: "border-collapse w-full",
		},
	}),
	TableRow,
	TableHeader,
	TableCell,
];

const EmailComposer: React.FC<EmailComposerProps> = ({
	initialSubject = "",
	initialHeaderHtml,
	initialBodyHtml,
	initialFooterHtml,
	onChange,
	onImageUpload,
	onVariableSelected,
}) => {
	const [subject, setSubject] = useState(initialSubject);
	const [activeTab, setActiveTab] = useState<
		"edit" | "preview" | "html" | "text"
	>("edit");
	const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">(
		"desktop",
	);

	// Link state
	const [linkUrl, setLinkUrl] = useState("");
	const [showLinkInput, setShowLinkInput] = useState(false);

	// Image dialog state
	const [imageDialogOpen, setImageDialogOpen] = useState(false);
	const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
	const [imageUrl, setImageUrl] = useState("");
	const [imageAlt, setImageAlt] = useState("");
	const [imageWidth, setImageWidth] = useState("600");
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [imageUploading, setImageUploading] = useState(false);
	const [imageError, setImageError] = useState<string | null>(null);

	// Variable picker / recent state
	const [variablePickerOpen, setVariablePickerOpen] = useState(false);
	const [selectedVariable, setSelectedVariable] =
		useState<TemplateVariable | null>(null);
	const [recentVariables, setRecentVariables] = useState<TemplateVariable[]>(
		[],
	);

	// Subject soft limit
	const subjectLimit = 78;
	const subjectLength = subject.length;
	const subjectOverLimit = subjectLength > subjectLimit;

	// Build grouped variables for command palette
	const categories = useMemo(
		() => Array.from(new Set(templateVariables.map((v) => v.category))),
		[],
	);

	const varsByCategory: Record<string, TemplateVariable[]> = useMemo(() => {
		return categories.reduce(
			(acc, category) => {
				acc[category] = templateVariables.filter(
					(v) => v.category === category,
				);
				return acc;
			},
			{} as Record<string, TemplateVariable[]>,
		);
	}, [categories]);

	// Keyboard shortcut for variable picker
	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (
				(e.ctrlKey || e.metaKey) &&
				e.shiftKey &&
				e.key.toLowerCase() === "v"
			) {
				e.preventDefault();
				setVariablePickerOpen((open) => !open);
			}
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, []);

	const headerEditor = useEditor({
		extensions: buildExtensions(
			"Header (logo, preheader text, view-in-browser link)…",
		),
		content:
			initialHeaderHtml ??
			"<p style='font-size:12px;color:#6b7280;'>View this email in your browser: {{view_in_browser_link}}</p>",
		editorProps: {
			attributes: {
				class:
					"prose prose-xs max-w-none focus:outline-none min-h-[80px] px-3 py-2",
			},
		},
	});

	const bodyEditor = useEditor({
		extensions: buildExtensions("Write your main email content here…"),
		content:
			initialBodyHtml ??
			"<p>Hi {{first_name}},</p><p>Start writing your email…</p>",
		editorProps: {
			attributes: {
				class:
					"prose prose-sm max-w-none focus:outline-none min-h-[260px] px-3 py-2",
			},
		},
	});

	const footerEditor = useEditor({
		extensions: buildExtensions(
			"Footer (legal text, unsubscribe, address, contact)…",
		),
		content:
			initialFooterHtml ??
			"<p style='font-size:12px;color:#6b7280;'>You are receiving this email because you subscribed to updates from {{company_name}}. To unsubscribe, click {{unsubscribe_link}}.</p>",
		editorProps: {
			attributes: {
				class:
					"prose prose-xs max-w-none focus:outline-none min-h-[100px] px-3 py-2",
			},
		},
	});

	// propagate combined payload to parent
	const propagateChange = () => {
		if (!onChange || !headerEditor || !bodyEditor || !footerEditor) return;

		const payload: EmailComposerPayload = {
			subject,

			headerHtml: headerEditor.getHTML(),
			headerText: headerEditor.getText(),

			bodyHtml: bodyEditor.getHTML(),
			bodyText: bodyEditor.getText(),

			footerHtml: footerEditor.getHTML(),
			footerText: footerEditor.getText(),
		};

		onChange(payload);
	};

	// hook into updates
	useEffect(() => {
		if (!headerEditor || !bodyEditor || !footerEditor) return;

		const subs: (() => void)[] = [];

		const subscribe = (editor: Editor) => {
			const handler = () => propagateChange();
			editor.on("update", handler);
			return () => editor.off("update", handler);
		};

		subs.push(subscribe(headerEditor));
		subs.push(subscribe(bodyEditor));
		subs.push(subscribe(footerEditor));

		return () => subs.forEach((off) => off());
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [headerEditor, bodyEditor, footerEditor, subject]);

	const handleSubjectChange = (value: string) => {
		setSubject(value);
		propagateChange();
	};

	if (!headerEditor || !bodyEditor || !footerEditor) {
		return null;
	}

	const bodyCharCount =
		(bodyEditor.storage as any).characterCount?.characters() ??
		bodyEditor.getText().length;

	const bodyWordCount = bodyEditor
		.getText()
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;

	const html = bodyEditor.getHTML(); // body html for preview tabs
	const text = bodyEditor.getText();
	const inTable = bodyEditor.isActive("table");

	const applyLink = () => {
		if (!linkUrl) {
			bodyEditor.chain().focus().unsetLink().run();
			setShowLinkInput(false);
			return;
		}
		bodyEditor
			.chain()
			.focus()
			.extendMarkRange("link")
			.setLink({ href: linkUrl })
			.run();
		setShowLinkInput(false);
	};

	const applyTextColor = (color: string) => {
		const chain = bodyEditor.chain().focus();
		if (!color) {
			chain.unsetColor().run();
		} else {
			chain.setColor(color).run();
		}
	};

	const applyHighlightColor = (color: string) => {
		const chain = bodyEditor.chain().focus();
		if (!color) {
			chain.unsetHighlight().run();
		} else {
			chain.toggleHighlight({ color }).run();
		}
	};

	const insertVariableIntoBody = (token: string) => {
		bodyEditor.chain().focus().insertContent(token).run();
		propagateChange();
	};

	const insertSnippetIntoBody = (content: string) => {
		bodyEditor.chain().focus().insertContent(content).run();
		propagateChange();
	};

	const registerSelectedVariable = (v: TemplateVariable) => {
		setSelectedVariable(v);
		setRecentVariables((prev) => {
			const filtered = prev.filter((item) => item.token !== v.token);
			return [v, ...filtered].slice(0, 8);
		});
		onVariableSelected?.(v);
	};

	const insertImageToEditor = (url: string) => {
		bodyEditor
			.chain()
			.focus()
			.setImage({
				src: url,
				alt: imageAlt || undefined,
				title: imageAlt || undefined,
			})
			.run();

		setImageDialogOpen(false);
		setImageUrl("");
		setImageAlt("");
		setImageFile(null);
		setImageUploading(false);
		setImageError(null);
		propagateChange();
	};

	const handleInsertImage = async () => {
		setImageError(null);

		if (imageMode === "url") {
			if (!imageUrl) {
				setImageError("Please provide an image URL.");
				return;
			}
			insertImageToEditor(imageUrl);
			return;
		}

		if (!imageFile) {
			setImageError("Please select an image file.");
			return;
		}
		if (!onImageUpload) {
			setImageError("Image upload handler is not configured.");
			return;
		}

		try {
			setImageUploading(true);
			const uploadedUrl = await onImageUpload(imageFile);
			insertImageToEditor(uploadedUrl);
		} catch (err) {
			console.error(err);
			setImageUploading(false);
			setImageError("Failed to upload image. Please try again.");
		}
	};

	// Table commands (body)
	const insertDefaultTable = () =>
		bodyEditor
			.chain()
			.focus()
			.insertTable({ rows: 3, cols: 3, withHeaderRow: true })
			.run();
	const addRowBelow = () => bodyEditor.chain().focus().addRowAfter().run();
	const addRowAbove = () => bodyEditor.chain().focus().addRowBefore().run();
	const addColumnAfter = () =>
		bodyEditor.chain().focus().addColumnAfter().run();
	const addColumnBefore = () =>
		bodyEditor.chain().focus().addColumnBefore().run();
	const deleteRow = () => bodyEditor.chain().focus().deleteRow().run();
	const deleteColumn = () => bodyEditor.chain().focus().deleteColumn().run();
	const deleteTable = () => bodyEditor.chain().focus().deleteTable().run();
	const toggleHeaderRow = () =>
		bodyEditor.chain().focus().toggleHeaderRow().run();
	const toggleHeaderColumn = () =>
		bodyEditor.chain().focus().toggleHeaderColumn().run();
	const mergeCells = () => bodyEditor.chain().focus().mergeCells().run();
	const splitCell = () => bodyEditor.chain().focus().splitCell().run();

	return (
		<Card className="w-full border rounded-2xl shadow-sm">
			<CardHeader className="space-y-2">
				<div className="flex items-center justify-between gap-2">
					<CardTitle className="text-base font-semibold">
						Email &amp; Content Composer
					</CardTitle>
					<Badge variant="outline" className="gap-1">
						<Eye className="h-3 w-3" />
						{activeTab === "edit"
							? "Editing"
							: activeTab === "preview"
								? "Preview"
								: activeTab === "html"
									? "HTML"
									: "Plain text"}
					</Badge>
				</div>

				{/* HEADER SECTION */}
				<div className="space-y-1">
					<div className="flex items-center justify-between">
						<Label className="text-xs">Header</Label>
						<span className="text-[10px] text-muted-foreground">
							Logo, preheader, view-in-browser link, etc.
						</span>
					</div>
					<div className="rounded-2xl border bg-background">
						<EditorContent editor={headerEditor} />
					</div>
				</div>

				{/* SUBJECT SECTION */}
				<div className="flex flex-col gap-1 pt-2">
					<Label htmlFor="email-subject" className="text-xs">
						Subject
					</Label>
					<div className="flex items-center gap-2">
						<Input
							id="email-subject"
							placeholder="Subject line that people actually want to open"
							value={subject}
							onChange={(e) => handleSubjectChange(e.target.value)}
							className="text-sm"
						/>
						<div className="flex flex-col items-end text-[11px] text-muted-foreground">
							<span
								className={subjectOverLimit ? "text-red-500 font-medium" : ""}
							>
								{subjectLength}/{subjectLimit}
							</span>
							<span className="hidden sm:inline">
								{subjectOverLimit
									? "Subject is quite long"
									: "Aim for under 70–80 chars"}
							</span>
						</div>
					</div>
				</div>
			</CardHeader>

			<CardContent className="space-y-3">
				{/* Tabs + preview mode */}
				<div className="flex flex-wrap items-center justify-between gap-2">
					<Tabs
						value={activeTab}
						onValueChange={(v) =>
							setActiveTab(v as "edit" | "preview" | "html" | "text")
						}
						className="w-auto"
					>
						<TabsList className="h-8">
							<TabsTrigger value="edit" className="h-8 px-3 text-xs">
								Edit
							</TabsTrigger>
							<TabsTrigger value="preview" className="h-8 px-3 text-xs">
								Preview
							</TabsTrigger>
							<TabsTrigger value="html" className="h-8 px-3 text-xs">
								HTML
							</TabsTrigger>
							<TabsTrigger value="text" className="h-8 px-3 text-xs">
								Plain text
							</TabsTrigger>
						</TabsList>
					</Tabs>

					{activeTab === "preview" && (
						<div className="flex items-center gap-1 rounded-full border bg-muted/70 px-1 py-0.5">
							<Button
								size="sm"
								variant={previewMode === "desktop" ? "secondary" : "ghost"}
								className="h-7 gap-1 px-2 text-[11px]"
								onClick={() => setPreviewMode("desktop")}
							>
								<Monitor className="h-3 w-3" />
								Desktop
							</Button>
							<Button
								size="sm"
								variant={previewMode === "mobile" ? "secondary" : "ghost"}
								className="h-7 gap-1 px-2 text-[11px]"
								onClick={() => setPreviewMode("mobile")}
							>
								<Smartphone className="h-3 w-3" />
								Mobile
							</Button>
						</div>
					)}
				</div>

				{/* BODY / FOOTER / PREVIEW TABS */}
				{activeTab === "edit" && (
					<div className="space-y-4">
						{/* Toolbar (BODY) */}
						<div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/50 px-2 py-1.5">
							{/* Text style */}
							<div className="flex items-center gap-1">
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("bold")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleBold().run()
									}
								>
									<Bold className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("italic")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleItalic().run()
									}
								>
									<Italic className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("underline")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleUnderline().run()
									}
								>
									<UnderlineIcon className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("code")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleCode().run()
									}
								>
									<Code2 className="h-4 w-4" />
								</Toggle>
							</div>

							<Separator orientation="vertical" className="h-6" />

							{/* Headings / paragraph */}
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button variant="ghost" size="sm" className="gap-1">
										<CaseSensitive className="h-4 w-4" />
										<span className="hidden sm:inline text-xs">
											{bodyEditor.isActive("heading", { level: 1 })
												? "Heading 1"
												: bodyEditor.isActive("heading", { level: 2 })
													? "Heading 2"
													: bodyEditor.isActive("heading", { level: 3 })
														? "Heading 3"
														: "Paragraph"}
										</span>
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent className="min-w-[160px]">
									<DropdownMenuItem
										onClick={() =>
											bodyEditor.chain().focus().setParagraph().run()
										}
									>
										Paragraph
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={() =>
											bodyEditor
												.chain()
												.focus()
												.toggleHeading({ level: 1 })
												.run()
										}
									>
										<Heading1 className="mr-2 h-4 w-4" /> Heading 1
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={() =>
											bodyEditor
												.chain()
												.focus()
												.toggleHeading({ level: 2 })
												.run()
										}
									>
										<Heading2 className="mr-2 h-4 w-4" /> Heading 2
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>

							<Separator orientation="vertical" className="h-6" />

							{/* Lists + blockquote */}
							<div className="flex items-center gap-1">
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("bulletList")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleBulletList().run()
									}
								>
									<List className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("orderedList")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleOrderedList().run()
									}
								>
									<ListOrdered className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive("blockquote")}
									onPressedChange={() =>
										bodyEditor.chain().focus().toggleBlockquote().run()
									}
								>
									<Quote className="h-4 w-4" />
								</Toggle>
							</div>

							<Separator orientation="vertical" className="h-6" />

							{/* Alignment */}
							<div className="flex items-center gap-1">
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive({ textAlign: "left" })}
									onPressedChange={() =>
										bodyEditor.chain().focus().setTextAlign("left").run()
									}
								>
									<AlignLeft className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive({ textAlign: "center" })}
									onPressedChange={() =>
										bodyEditor.chain().focus().setTextAlign("center").run()
									}
								>
									<AlignCenter className="h-4 w-4" />
								</Toggle>
								<Toggle
									size="sm"
									pressed={bodyEditor.isActive({ textAlign: "right" })}
									onPressedChange={() =>
										bodyEditor.chain().focus().setTextAlign("right").run()
									}
								>
									<AlignRight className="h-4 w-4" />
								</Toggle>
							</div>

							<Separator orientation="vertical" className="h-6" />

							{/* Color & highlight */}
							<Popover>
								<PopoverTrigger asChild>
									<Button size="sm" variant="ghost" className="gap-1 text-xs">
										<Palette className="h-4 w-4" />
										<span className="hidden sm:inline">Colors</span>
									</Button>
								</PopoverTrigger>
								<PopoverContent className="w-64 space-y-3">
									<div className="space-y-1">
										<div className="text-[11px] font-medium uppercase text-muted-foreground">
											Text color
										</div>
										<div className="flex flex-wrap gap-1">
											{textColors.map((c) => (
												<button
													key={c.label || "default"}
													type="button"
													onClick={() => applyTextColor(c.value)}
													className="h-6 w-6 rounded-full border flex items-center justify-center"
													style={
														c.value
															? { backgroundColor: c.value }
															: {
																	backgroundImage:
																		"linear-gradient(45deg, #e5e7eb 25%, transparent 25%, transparent 50%, #e5e7eb 50%, #e5e7eb 75%, transparent 75%, transparent)",
																	backgroundSize: "6px 6px",
																}
													}
													title={c.label || "Default"}
												>
													{c.label === "Default" && (
														<span className="text-[9px] text-muted-foreground">
															D
														</span>
													)}
												</button>
											))}
										</div>
									</div>
									<Separator />
									<div className="space-y-1">
										<div className="text-[11px] font-medium uppercase text-muted-foreground">
											Highlight
										</div>
										<div className="flex flex-wrap gap-1">
											{highlightColors.map((c) => (
												<button
													key={c.label || "none"}
													type="button"
													onClick={() => applyHighlightColor(c.value)}
													className="h-6 w-6 rounded-md border flex items-center justify-center"
													style={
														c.value
															? { backgroundColor: c.value }
															: {
																	backgroundImage:
																		"linear-gradient(45deg, #e5e7eb 25%, transparent 25%, transparent 50%, #e5e7eb 50%, #e5e7eb 75%, transparent 75%, transparent)",
																	backgroundSize: "6px 6px",
																}
													}
													title={c.label || "None"}
												>
													{c.label === "None" && (
														<span className="text-[9px] text-muted-foreground">
															X
														</span>
													)}
												</button>
											))}
										</div>
									</div>
								</PopoverContent>
							</Popover>

							<Separator orientation="vertical" className="h-6" />

							{/* Horizontal rule */}
							<Button
								variant="ghost"
								size="icon"
								onClick={() =>
									bodyEditor.chain().focus().setHorizontalRule().run()
								}
							>
								<SeparatorHorizontal className="h-4 w-4" />
							</Button>

							<Separator orientation="vertical" className="h-6" />

							{/* Links */}
							<div className="flex items-center gap-1">
								<Button
									variant={bodyEditor.isActive("link") ? "secondary" : "ghost"}
									size="sm"
									className="gap-1 text-xs"
									onClick={() => {
										const previousUrl = bodyEditor.getAttributes("link").href as
											| string
											| undefined;
										setLinkUrl(previousUrl ?? "");
										setShowLinkInput((prev) => !prev);
									}}
								>
									<Link2 className="h-4 w-4" />
									<span className="hidden sm:inline">Link</span>
								</Button>
								{bodyEditor.isActive("link") && (
									<Button
										variant="ghost"
										size="icon"
										onClick={() => bodyEditor.chain().focus().unsetLink().run()}
									>
										<Unlink className="h-4 w-4" />
									</Button>
								)}
							</div>

							<Separator orientation="vertical" className="h-6" />

							{/* Image */}
							<Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
								<DialogTrigger asChild>
									<Button
										variant="ghost"
										size="sm"
										className="gap-1 text-xs"
										onClick={() => bodyEditor.chain().focus().run()}
									>
										<ImageIcon className="h-4 w-4" />
										<span className="hidden sm:inline">Image</span>
									</Button>
								</DialogTrigger>
								<DialogContent className="sm:max-w-md">
									<DialogHeader>
										<DialogTitle>Insert image</DialogTitle>
									</DialogHeader>

									<Tabs
										value={imageMode}
										onValueChange={(v) => setImageMode(v as "upload" | "url")}
										className="mt-1"
									>
										<TabsList className="grid h-8 w-full grid-cols-2">
											<TabsTrigger value="upload" className="text-xs">
												Upload
											</TabsTrigger>
											<TabsTrigger value="url" className="text-xs">
												From URL
											</TabsTrigger>
										</TabsList>

										<div className="mt-3" />

										<div>
											{imageMode === "upload" && (
												<div className="flex flex-col gap-3">
													<div className="flex flex-col gap-1">
														<Label htmlFor="image-file" className="text-xs">
															Image file
														</Label>
														<Input
															id="image-file"
															type="file"
															accept="image/*"
															onChange={(e) => {
																const file = e.target.files?.[0] ?? null;
																setImageFile(file);
															}}
														/>
														{!onImageUpload && (
															<p className="text-[11px] text-red-500">
																You must pass <code>onImageUpload</code> to
																EmailComposer to enable uploads.
															</p>
														)}
														<p className="text-[11px] text-muted-foreground">
															The file will be uploaded via your backend, and
															its public URL will be inserted into the editor.
														</p>
													</div>
												</div>
											)}

											{imageMode === "url" && (
												<div className="flex flex-col gap-3">
													<div className="flex flex-col gap-1">
														<Label htmlFor="image-url" className="text-xs">
															Image URL
														</Label>
														<Input
															id="image-url"
															placeholder="https://..."
															value={imageUrl}
															onChange={(e) => setImageUrl(e.target.value)}
														/>
													</div>
												</div>
											)}
										</div>
									</Tabs>

									<div className="mt-3 flex flex-col gap-3">
										<div className="flex flex-col gap-1">
											<Label htmlFor="image-alt" className="text-xs">
												Alt text (for accessibility)
											</Label>
											<Input
												id="image-alt"
												placeholder="Describe the image"
												value={imageAlt}
												onChange={(e) => setImageAlt(e.target.value)}
											/>
										</div>

										<div className="flex flex-col gap-1">
											<Label htmlFor="image-width" className="text-xs">
												Max width (px, optional)
											</Label>
											<Input
												id="image-width"
												type="number"
												placeholder="600"
												value={imageWidth}
												onChange={(e) => setImageWidth(e.target.value)}
											/>
											<span className="text-[11px] text-muted-foreground">
												Many email clients prefer images constrained to
												600–700px.
											</span>
										</div>

										{imageError && (
											<p className="text-[11px] text-red-500">{imageError}</p>
										)}
									</div>

									<DialogFooter className="mt-2">
										<Button
											variant="ghost"
											onClick={() => {
												if (imageUploading) return;
												setImageDialogOpen(false);
											}}
										>
											Cancel
										</Button>
										<Button
											onClick={handleInsertImage}
											disabled={
												imageUploading ||
												(imageMode === "url" ? !imageUrl : !imageFile) ||
												(imageMode === "upload" && !onImageUpload)
											}
										>
											{imageUploading ? "Uploading..." : "Insert image"}
										</Button>
									</DialogFooter>
								</DialogContent>
							</Dialog>

							<Separator orientation="vertical" className="h-6" />

							{/* Table menu */}
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant={
											bodyEditor.isActive("table") ? "secondary" : "ghost"
										}
										size="sm"
										className="gap-1 text-xs"
									>
										<Table2 className="h-4 w-4" />
										<span className="hidden sm:inline">Table</span>
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent className="w-64">
									<DropdownMenuItem onClick={insertDefaultTable}>
										<Table2 className="mr-2 h-4 w-4" />
										Insert 3×3 table
									</DropdownMenuItem>

									<Separator className="my-1" />

									<DropdownMenuItem onClick={addRowAbove}>
										<Rows className="mr-2 h-4 w-4" />
										Add row above
									</DropdownMenuItem>
									<DropdownMenuItem onClick={addRowBelow}>
										<Rows className="mr-2 h-4 w-4 rotate-180" />
										Add row below
									</DropdownMenuItem>

									<DropdownMenuItem onClick={addColumnBefore}>
										<Columns className="mr-2 h-4 w-4 -scale-x-100" />
										Add column before
									</DropdownMenuItem>
									<DropdownMenuItem onClick={addColumnAfter}>
										<Columns className="mr-2 h-4 w-4" />
										Add column after
									</DropdownMenuItem>

									<Separator className="my-1" />

									<DropdownMenuItem onClick={toggleHeaderRow}>
										Toggle header row
									</DropdownMenuItem>
									<DropdownMenuItem onClick={toggleHeaderColumn}>
										Toggle header column
									</DropdownMenuItem>

									<Separator className="my-1" />

									<DropdownMenuItem onClick={mergeCells}>
										<Combine className="mr-2 h-4 w-4" />
										Merge cells
									</DropdownMenuItem>
									<DropdownMenuItem onClick={splitCell}>
										<Split className="mr-2 h-4 w-4" />
										Split cell
									</DropdownMenuItem>

									<Separator className="my-1" />

									<DropdownMenuItem onClick={deleteRow}>
										Delete row
									</DropdownMenuItem>
									<DropdownMenuItem onClick={deleteColumn}>
										Delete column
									</DropdownMenuItem>
									<DropdownMenuItem onClick={deleteTable}>
										Delete table
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>

							{/* Undo / redo */}
							<div className="ml-auto flex items-center gap-1">
								<Button
									variant="ghost"
									size="icon"
									onClick={() => bodyEditor.chain().focus().undo().run()}
									disabled={!bodyEditor.can().undo()}
								>
									<Undo2 className="h-4 w-4" />
								</Button>
								<Button
									variant="ghost"
									size="icon"
									onClick={() => bodyEditor.chain().focus().redo().run()}
									disabled={!bodyEditor.can().redo()}
								>
									<Redo2 className="h-4 w-4" />
								</Button>
							</div>
						</div>

						{/* Link input bar */}
						{showLinkInput && (
							<div className="flex flex-col gap-1 rounded-xl border bg-background px-3 py-2">
								<Label htmlFor="link-url" className="text-xs">
									Link URL
								</Label>
								<div className="flex gap-2">
									<Input
										id="link-url"
										placeholder="https://example.com"
										value={linkUrl}
										onChange={(e) => setLinkUrl(e.target.value)}
										className="h-8 text-xs"
									/>
									<Button size="sm" onClick={applyLink}>
										Apply
									</Button>
									<Button
										size="sm"
										variant="ghost"
										onClick={() => setShowLinkInput(false)}
									>
										Cancel
									</Button>
								</div>
							</div>
						)}

						{/* Variable button + recents + snippets + stats */}
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div className="flex flex-wrap items-center gap-2">
								<Button
									size="sm"
									variant="outline"
									className="gap-1 text-xs"
									onClick={() => setVariablePickerOpen(true)}
								>
									<VariableIcon className="h-3 w-3" />
									Insert variable
									<span className="ml-1 hidden text-[10px] text-muted-foreground sm:inline">
										Ctrl+Shift+V
									</span>
								</Button>

								{recentVariables.length > 0 && (
									<div className="flex flex-wrap items-center gap-1">
										<span className="text-[10px] text-muted-foreground">
											Recent:
										</span>
										{recentVariables.map((v) => (
											<Button
												key={v.token}
												size="sm"
												variant="ghost"
												className="h-6 px-2 text-[11px]"
												onClick={() => {
													insertVariableIntoBody(v.token);
													registerSelectedVariable(v);
												}}
											>
												{v.label}
											</Button>
										))}
									</div>
								)}

								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button
											size="sm"
											variant="outline"
											className="gap-1 text-xs"
										>
											<Sparkles className="h-3 w-3" />
											Insert snippet
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="w-64">
										{snippets.map((s) => (
											<DropdownMenuItem
												key={s.label}
												onClick={() => insertSnippetIntoBody(s.content)}
											>
												{s.label}
											</DropdownMenuItem>
										))}
									</DropdownMenuContent>
								</DropdownMenu>
							</div>

							<div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
								<span>{bodyWordCount} words</span>
								<span>·</span>
								<span>{bodyCharCount} characters</span>
							</div>
						</div>

						{/* BODY EDITOR */}
						<div className="rounded-2xl border bg-background">
							<EditorContent editor={bodyEditor} />
						</div>

						{/* CONTEXTUAL TABLE TOOLBAR */}
						{inTable && (
							<div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/40 px-2 py-1 text-[11px]">
								<span className="text-muted-foreground">Table tools:</span>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={addRowAbove}
								>
									Row ↑
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={addRowBelow}
								>
									Row ↓
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={addColumnBefore}
								>
									Col ←
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={addColumnAfter}
								>
									Col →
								</Button>
								<Separator orientation="vertical" className="h-4" />
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={toggleHeaderRow}
								>
									Header row
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={toggleHeaderColumn}
								>
									Header col
								</Button>
								<Separator orientation="vertical" className="h-4" />
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={mergeCells}
								>
									Merge
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2"
									onClick={splitCell}
								>
									Split
								</Button>
								<Separator orientation="vertical" className="h-4" />
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2 text-red-500"
									onClick={deleteRow}
								>
									Del row
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2 text-red-500"
									onClick={deleteColumn}
								>
									Del col
								</Button>
								<Button
									size="sm"
									variant="ghost"
									className="h-6 px-2 text-red-500"
									onClick={deleteTable}
								>
									Delete table
								</Button>
							</div>
						)}

						{/* FOOTER SECTION */}
						<div className="space-y-1 pt-2">
							<div className="flex items-center justify-between">
								<Label className="text-xs">Footer</Label>
								<span className="text-[10px] text-muted-foreground">
									Legal text, unsubscribe link, address, etc.
								</span>
							</div>
							<div className="rounded-2xl border bg-background">
								<EditorContent editor={footerEditor} />
							</div>
						</div>
					</div>
				)}

				{activeTab === "preview" && (
					<div className="flex justify-center">
						<div
							className={
								"border bg-background rounded-xl shadow-sm p-4 " +
								(previewMode === "desktop"
									? "w-full max-w-3xl"
									: "w-full max-w-xs")
							}
						>
							<div className="mb-3 border-b pb-2 text-xs text-muted-foreground">
								<div className="truncate font-medium text-[11px]">
									Subject:{" "}
									<span className="font-normal">
										{subject || "(no subject)"}
									</span>
								</div>
							</div>
							<div
								className="prose prose-sm max-w-none"
								// ⚠️ sanitize this HTML in production
								dangerouslySetInnerHTML={{ __html: html }}
							/>
						</div>
					</div>
				)}

				{activeTab === "html" && (
					<div className="space-y-2">
						<div className="flex items-center justify-between text-[11px] text-muted-foreground">
							<span>HTML output (body only – use builder for full email)</span>
						</div>
						<textarea
							readOnly
							value={html}
							className="h-64 w-full resize-none rounded-xl border bg-muted/40 p-3 font-mono text-xs"
						/>
					</div>
				)}

				{activeTab === "text" && (
					<div className="space-y-2">
						<div className="flex items-center justify-between text-[11px] text-muted-foreground">
							<span>Plain text (body only)</span>
						</div>
						<pre className="h-64 w-full overflow-auto rounded-xl border bg-muted/40 p-3 text-xs whitespace-pre-wrap">
							{text}
						</pre>
					</div>
				)}

				{/* VARIABLE COMMAND PALETTE */}
				<CommandDialog
					open={variablePickerOpen}
					onOpenChange={setVariablePickerOpen}
				>
					<CommandInput placeholder="Search variables… (name, token, category)" />
					<CommandList>
						<CommandEmpty>No variable found.</CommandEmpty>
						{categories.map((category, idx) => (
							<React.Fragment key={category}>
								{idx > 0 && <CommandSeparator />}
								<CommandGroup heading={category}>
									{varsByCategory[category].map((v) => (
										<CommandItem
											key={v.token}
											onSelect={() => {
												insertVariableIntoBody(v.token);
												registerSelectedVariable(v);
												setVariablePickerOpen(false);
											}}
											value={`${v.label} ${v.token} ${v.category}`.toLowerCase()}
										>
											<div className="flex flex-col gap-0.5">
												<div className="text-sm font-medium">{v.label}</div>
												{v.description && (
													<div className="text-[11px] text-muted-foreground">
														{v.description}
													</div>
												)}
												<div className="text-[11px] font-mono text-muted-foreground">
													{v.token}
												</div>
											</div>
										</CommandItem>
									))}
								</CommandGroup>
							</React.Fragment>
						))}
					</CommandList>
				</CommandDialog>
			</CardContent>
		</Card>
	);
};

export default EmailComposer;
