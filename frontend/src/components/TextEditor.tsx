"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import "react-quill-new/dist/quill.snow.css";

interface TextEditorProps {
	content?: string;
	onUpdate?: (content: string) => void;
	placeholder?: string;
	height?: number;
}

export default function TextEditor({
	content = "",
	onUpdate,
	placeholder,
	height = 740,
}: TextEditorProps) {
	const [ReactQuill, setReactQuill] = useState<any>(null);
	const [modules, setModules] = useState<any>(null);
	const quillRef = useRef<any>(null);

	useEffect(() => {
		let mounted = true;

		async function loadEditor() {
			const RQ = await import("react-quill-new");
			const ImageResize = (await import("quill-image-resize-module-react"))
				.default;

			const { Quill } = RQ;

			if (!Quill.imports["modules/imageResize"]) {
				Quill.register("modules/imageResize", ImageResize);
			}

			if (mounted) {
				setReactQuill(() => RQ.default);
				setModules({
					toolbar: {
						container: [
							[{ header: [1, 2, 3, 4, 5, 6, false] }],
							[{ font: [] }],
							["bold", "italic", "underline", "strike"],
							[{ color: [] }, { background: [] }],
							[{ list: "ordered" }, { list: "bullet" }],
							[{ script: "sub" }, { script: "super" }],
							[{ indent: "-1" }, { indent: "+1" }],
							[{ align: [] }],
							["blockquote", "code-block"],
							["link", "image", "video"],
							["clean"],
						],
						handlers: {
							image: imageHandler,
							video: videoHandler,
						},
					},
					imageResize: {
						modules: ["Resize", "DisplaySize"],
					},
				});
			}
		}

		loadEditor();

		return () => {
			mounted = false;
		};
	}, []);

	const imageHandler = useCallback(() => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = "image/*";
		input.click();

		input.onchange = async () => {
			const file = input.files?.[0];
			if (!file) return;

			const editor = quillRef.current?.getEditor();
			if (!editor) return;

			const b64 = await compressImage(file);
			const range = editor.getSelection(true);
			editor.insertEmbed(range.index, "image", b64);
			editor.setSelection(range.index + 1);
		};
	}, []);

	const videoHandler = useCallback(() => {
		const raw = prompt(
			"Enter video URL (YouTube, Vimeo, or Dailymotion):",
		)?.trim();
		if (!raw) return;

		const embedUrl = resolveVideoEmbed(raw);
		if (!embedUrl) {
			alert(
				"Unsupported video URL. Paste a YouTube, Vimeo, or Dailymotion link.",
			);
			return;
		}

		const editor = quillRef.current?.getEditor();
		if (!editor) return;
		const range = editor.getSelection(true);
		editor.insertEmbed(range.index, "video", embedUrl);
		editor.setSelection(range.index + 1);
	}, []);

	if (!ReactQuill || !modules) {
		return (
			<div
				className='border rounded bg-white animate-pulse'
				style={{ height: height + 50 }}>
				<div className='p-4 text-gray-400 text-sm'>Loading editor…</div>
			</div>
		);
	}

	return (
		<div className='border rounded bg-white'>
			<ReactQuill
				ref={quillRef}
				theme='snow'
				value={content}
				onChange={onUpdate}
				placeholder={placeholder || "Start typing…"}
				modules={modules}
				style={{ height, marginBottom: 50 }}
			/>
		</div>
	);
}

async function compressImage(file: File): Promise<string> {
	const MAX_PX = 1920;
	const QUALITY = 0.85;

	return new Promise((resolve) => {
		const reader = new FileReader();

		reader.onload = (ev) => {
			const src = ev.target?.result as string;
			const img = new Image();

			img.onload = () => {
				let { width, height } = img;

				if (width > MAX_PX || height > MAX_PX) {
					if (width >= height) {
						height = Math.round((height * MAX_PX) / width);
						width = MAX_PX;
					} else {
						width = Math.round((width * MAX_PX) / height);
						height = MAX_PX;
					}
				}

				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;

				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(src);
					return;
				}

				ctx.drawImage(img, 0, 0, width, height);

				const out =
					canvas.toDataURL("image/webp", QUALITY) ||
					canvas.toDataURL("image/jpeg", QUALITY);

				resolve(out);
			};

			img.onerror = () => resolve(src);
			img.src = src;
		};

		reader.onerror = () => resolve("");
		reader.readAsDataURL(file);
	});
}

function resolveVideoEmbed(url: string): string | null {
	const ytMatch = url.match(
		/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
	);
	if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;

	const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
	if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;

	const dmMatch = url.match(
		/(?:dailymotion\.com\/video\/|dai\.ly\/)([a-zA-Z0-9]+)/,
	);
	if (dmMatch) return `https://www.dailymotion.com/embed/video/${dmMatch[1]}`;

	if (url.startsWith("http")) return url;
	return null;
}
