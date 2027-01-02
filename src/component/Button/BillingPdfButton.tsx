import { useState } from "react";
import jsPDF from "jspdf";
import { writeFile, mkdir } from "@tauri-apps/plugin-fs";
import { Billing } from "../../global/type/sql";
import {
  BillingLineItem,
  parseBillingUnits,
} from "../Dynamic/BillingLineItemsEditor";
import { join } from "@tauri-apps/api/path";
import { getLotaxyDir } from "../../utils/createDocumnetfolder";
import { AppSettings } from "../Sections/LocalData";

const DOC_TYPE_TITLES: Record<string, string> = {
  INVOICE: "TAX INVOICE",
  PI: "PROFORMA INVOICE",
  QUOTATION: "QUOTATION / ESTIMATE",
  PO: "PURCHASE ORDER",
  CREDIT_NOTE: "CREDIT NOTE",
};

interface BillingPdfButtonProps {
  data: Billing;
  companyProfile?: {
    name: string;
    address?: string;
    gstin?: string;
    phone?: string;
    email?: string;
  };
}

const SETTINGS_STORAGE_KEY = "erp_app_settings_v1";

function getStoredCompanySettings(): Partial<AppSettings> {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
export function BillingPdfButton({
  data,
  companyProfile = {
    name: "DharminSoft",
    address: "Bhopal, Madhya Pradesh, India",
    email: "billing@dharminsoft.site",
  },
}: BillingPdfButtonProps) {
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleGeneratePdf = async () => {
    setGenerating(true);
    setStatusMsg(null);

    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 40;
      const contentWidth = pageWidth - margin * 2;
      let y = 45;

      const items = parseBillingUnits(data.units);
      const docTitle =
        DOC_TYPE_TITLES[data.document_type] ?? data.document_type;
      const docDate = data.document_date?.split("T")[0]?.split(" ")[0] ?? "—";
      const dueDate = data.due_date?.split("T")[0]?.split(" ")[0] ?? "—";
      const saved = getStoredCompanySettings();
      const company = {
        name: saved.companyName?.trim() || companyProfile.name || "My Business",
        address: saved.address?.trim() || companyProfile.address || "",
        gstin: saved.gstin?.trim() || companyProfile.gstin || "",
        pan: saved.pan?.trim() || "",
        state: saved.defaultState?.trim() || "",
        phone: saved.phone?.trim() || companyProfile.phone || "",
        email: saved.email?.trim() || companyProfile.email || "",
      };
      const termsText =
        data.terms_and_conditions?.trim() || saved.invoiceTerms?.trim() || "";

      // --- Header: Company Info & Document Title ---
      // --- Header: Document Title (Left) & Company Info (Right) ---
      const headerTopY = y;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(170, 0, 255);
      doc.text(docTitle, margin, headerTopY);

      let rightHeaderY = headerTopY;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.setTextColor(17, 17, 17);
      doc.text(company.name, pageWidth - margin, rightHeaderY, {
        align: "right",
      });

      rightHeaderY += 15;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(102, 102, 102);

      if (company.address) {
        const addrLines = doc.splitTextToSize(company.address, 260);
        doc.text(addrLines, pageWidth - margin, rightHeaderY, {
          align: "right",
        });
        rightHeaderY += addrLines.length * 12;
      }
      if (company.state) {
        doc.text(`State: ${company.state}`, pageWidth - margin, rightHeaderY, {
          align: "right",
        });
        rightHeaderY += 12;
      }
      const taxIds = [
        company.gstin ? `GSTIN: ${company.gstin}` : "",
        company.pan ? `PAN: ${company.pan}` : "",
      ].filter(Boolean);
      if (taxIds.length > 0) {
        doc.text(taxIds.join(" | "), pageWidth - margin, rightHeaderY, {
          align: "right",
        });
        rightHeaderY += 12;
      }
      const contactLine = [company.email, company.phone].filter(Boolean);
      if (contactLine.length > 0) {
        doc.text(contactLine.join(" | "), pageWidth - margin, rightHeaderY, {
          align: "right",
        });
        rightHeaderY += 12;
      }

      // Divider below whichever side is taller
      y = Math.max(headerTopY + 18, rightHeaderY + 6);
      doc.setDrawColor(204, 204, 204);
      doc.line(margin, y, pageWidth - margin, y);
      y += 20;

      // --- Bill To (Left) & Document Metadata (Right) ---
      const metaStartY = y;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(102, 102, 102);
      doc.text("BILL TO", margin, y);
      y += 14;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(17, 17, 17);
      doc.text(
        data.party_company_name || data.party_name || "Customer",
        margin,
        y,
      );
      y += 14;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(60, 60, 60);
      if (data.party_company_name && data.party_name) {
        doc.text(`Attn: ${data.party_name}`, margin, y);
        y += 13;
      }

      // Right Metadata
      let rightY = metaStartY;
      const rightLabelX = pageWidth - margin - 175;
      const metaRows: [string, string][] = [
        ["Document No:", data.document_number],
        ["Date:", docDate],
        ["Due Date:", dueDate],
      ];
      if (data.reference_number) {
        metaRows.push(["Reference / PO:", data.reference_number]);
      }

      for (const [label, val] of metaRows) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(102, 102, 102);
        doc.text(label, rightLabelX, rightY);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(17, 17, 17);
        doc.text(String(val), pageWidth - margin, rightY, { align: "right" });
        rightY += 14;
      }

      y = Math.max(y, rightY) + 22;

      // --- Manual Line Items Table (Pure jsPDF, zero extra packages) ---
      const cols = {
        idx: margin + 6,
        code: margin + 28,
        desc: margin + 88,
        qty: pageWidth - margin - 215,
        rate: pageWidth - margin - 160,
        disc: pageWidth - margin - 108,
        gst: pageWidth - margin - 68,
        amt: pageWidth - margin - 6,
      };

      const drawTableHeader = (topY: number) => {
        doc.setFillColor(238, 238, 238);
        doc.rect(margin, topY, contentWidth, 22, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(50, 50, 50);

        const textY = topY + 14;
        doc.text("#", cols.idx, textY);
        doc.text("HSN/Code", cols.code, textY);
        doc.text("Description", cols.desc, textY);
        doc.text("Qty", cols.qty, textY, { align: "right" });
        doc.text("Rate", cols.rate, textY, { align: "right" });
        doc.text("Disc.", cols.disc, textY, { align: "right" });
        doc.text("GST", cols.gst, textY, { align: "right" });
        doc.text("Amount", cols.amt, textY, { align: "right" });
        return topY + 22;
      };

      y = drawTableHeader(y);

      const rowsToRender: BillingLineItem[] =
        items.length > 0
          ? items
          : [
              {
                code: "—",
                description: "No line items",
                qty: 0,
                rate: 0,
                discount: 0,
                tax: 0,
                amount: 0,
              },
            ];

      rowsToRender.forEach((item, idx) => {
        const descMaxWidth = cols.qty - cols.desc - 32;
        const descLines = doc.splitTextToSize(
          item.description || "—",
          descMaxWidth,
        );
        const rowHeight = Math.max(22, descLines.length * 12 + 10);

        if (y + rowHeight > pageHeight - 140) {
          doc.addPage();
          y = drawTableHeader(45);
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(17, 17, 17);

        const textY = y + 14;
        doc.text(String(idx + 1), cols.idx, textY);
        doc.text(item.code || "—", cols.code, textY);
        doc.text(descLines, cols.desc, textY);
        doc.text(String(item.qty), cols.qty, textY, { align: "right" });
        doc.text(item.rate.toFixed(2), cols.rate, textY, { align: "right" });
        doc.text(item.discount.toFixed(2), cols.disc, textY, {
          align: "right",
        });
        doc.text(`${item.tax}%`, cols.gst, textY, { align: "right" });

        doc.setFont("helvetica", "bold");
        doc.text(item.amount.toFixed(2), cols.amt, textY, { align: "right" });

        y += rowHeight;
        doc.setDrawColor(230, 230, 230);
        doc.line(margin, y, pageWidth - margin, y);
      });

      y += 20;

      // --- Totals Summary ---
      const subtotal = Number(data.subtotal ?? 0);
      const discount = Number(data.discount_amount ?? 0);
      const taxAmount = Number(data.tax_amount ?? 0);
      const grandTotal = Number(data.grand_total ?? 0);

      const summaryRows: [string, string, boolean?][] = [
        ["Subtotal:", subtotal.toFixed(2)],
        ["Discount:", `- ${discount.toFixed(2)}`],
      ];

      if (data.place_of_supply === "STATE") {
        const halfTax = (taxAmount / 2).toFixed(2);
        summaryRows.push(["CGST:", halfTax]);
        summaryRows.push(["SGST:", halfTax]);
      } else {
        summaryRows.push(["GST / IGST:", taxAmount.toFixed(2)]);
      }

      summaryRows.push(["Grand Total:", grandTotal.toFixed(2), true]);

      const sumLabelX = pageWidth - margin - 180;
      for (const [label, val, isBold] of summaryRows) {
        if (isBold) {
          doc.setDrawColor(204, 204, 204);
          doc.line(sumLabelX, y - 10, pageWidth - margin, y - 10);
        }
        doc.setFont("helvetica", isBold ? "bold" : "normal");
        doc.setFontSize(isBold ? 10.5 : 9.5);
        doc.setTextColor(isBold ? 17 : 90, isBold ? 17 : 90, isBold ? 17 : 90);
        doc.text(label, sumLabelX, y);
        doc.text(val, pageWidth - margin, y, { align: "right" });
        y += isBold ? 17 : 14;
      }

      // --- Notes & Terms ---
      if (data.notes || termsText) {
        y += 12;
        if (data.notes) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(102, 102, 102);
          doc.text("Notes:", margin, y);
          y += 12;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(40, 40, 40);
          const noteLines = doc.splitTextToSize(data.notes, contentWidth);
          doc.text(noteLines, margin, y);
          y += noteLines.length * 12 + 10;
        }

        if (termsText) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(102, 102, 102);
          doc.text("Terms & Conditions:", margin, y);
          y += 12;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(40, 40, 40);
          const termLines = doc.splitTextToSize(termsText, contentWidth);
          doc.text(termLines, margin, y);
        }
      }
      // --- Authorized Signatory (Bottom Right) ---
      const sigBlockHeight = 75;
      if (y + sigBlockHeight > pageHeight - 40) {
        doc.addPage();
        y = 50;
      } else {
        y = Math.max(y + 30, pageHeight - 115);
      }

      const sigRightX = pageWidth - margin;
      const sigLineWidth = 160;

      y += 38;
      doc.setDrawColor(150, 150, 150);
      doc.line(sigRightX - sigLineWidth, y, sigRightX, y);

      y += 13;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(102, 102, 102);
      doc.text("Authorized Signatory", sigRightX, y, { align: "right" });
      const lotaxyDir = await getLotaxyDir();
      const billingDir = await join(lotaxyDir, "billing");
      await mkdir(billingDir, { recursive: true });

      const safeFilename = `${data.document_number || "document"}.pdf`.replace(
        /[^a-zA-Z0-9._-]/g,
        "_",
      );
      const filePath = await join(billingDir, safeFilename);
      const pdfBytes = new Uint8Array(doc.output("arraybuffer"));

      await writeFile(filePath, pdfBytes);

      setStatusMsg({
        type: "success",
        text: `Saved to ${filePath}`,
      });
    } catch (err: any) {
      setStatusMsg({
        type: "error",
        text: `Failed to save PDF: ${err?.message ?? String(err)}`,
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-2 border-t border-[var(--colour-back-2)] pt-3">
      {statusMsg && (
        <div
          className={`rounded-md border px-3 py-2 text-[length:var(--t-3)] ${
            statusMsg.type === "success"
              ? "border-[var(--colour-purple)] bg-[var(--colour-purple)]/10 text-[var(--colour-front-1)]"
              : "border-[var(--colour-red)] bg-[var(--colour-red)]/10 text-[var(--colour-red)]"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleGeneratePdf}
          disabled={generating}
          className="cursor-pointer rounded-md bg-[var(--colour-purple)] px-4 py-2 text-sm font-medium text-[var(--colour-white)] transition hover:opacity-90 disabled:opacity-50"
        >
          {generating ? "Generating PDF..." : "Generate PDF"}
        </button>
      </div>
    </div>
  );
}
