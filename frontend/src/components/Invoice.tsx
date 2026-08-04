"use client";

import { getCookie } from "cookies-next";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Download, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-hot-toast";

interface InvoiceProps {
	id: string;
}

const Invoice = ({ id }: InvoiceProps) => {
	const [downloadingCode, setDownloadingCode] = useState<string | null>(null);
	const router = useRouter();

	const downloadInvoice = async () => {
		if (!id) {
			router.replace("/login");
			return;
		}

		try {
			setDownloadingCode(id);

			const baseUrl = `${process.env.NEXT_PUBLIC_API_URL}`;
			const response = await fetch(
				`${baseUrl}/orders/invoice/pdf/${encodeURIComponent(id)}`,
				{
					method: "POST",
					headers: {
						Authorization: `Bearer ${getCookie("token")}`,
					},
				},
			);

			if (!response.ok) {
				throw new Error("Failed to download invoice");
			}

			const html = await response.text();
			const container = document.createElement("div");
			container.innerHTML = html;
			container.style.position = "fixed";
			container.style.left = "-9999px";
			container.style.top = "0";
			container.style.width = "210mm"; // A4 width
			container.style.padding = "20px";
			container.style.backgroundColor = "white";
			document.body.appendChild(container);

			await new Promise((resolve) => setTimeout(resolve, 500));

			const canvas = await html2canvas(container, {
				scale: 1,
				useCORS: true,
				logging: false,
			});

			const imgWidth = 210; // A4 width in mm
			const imgHeight = (canvas.height * imgWidth) / canvas.width;

			const pdf = new jsPDF("p", "mm", "a4");
			const imgData = canvas.toDataURL("image/png");

			pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

			pdf.save(`invoice-${id}-(${new Date().toLocaleString()}).pdf`);

			document.body.removeChild(container);

			toast.success("Invoice downloaded successfully");
		} catch (err) {
			console.error(err);
			toast.error(
				err instanceof Error ? err.message : "Unable to download invoice",
			);
		} finally {
			setDownloadingCode(null);
		}
	};

	return (
		<button
			onClick={downloadInvoice}
			disabled={!!downloadingCode}
			className='text-xs font-semibold text-white disabled:opacity-70 p-2 bg-blue-400'
			style={{
				borderRadius: "100%",
			}}>
			{downloadingCode ? (
				<>
					<Loader2 size={14} className='animate-spin' />
				</>
			) : (
				<>
					<Download size={14} />
				</>
			)}
		</button>
	);
};

export default Invoice;
