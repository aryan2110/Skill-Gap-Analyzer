export const DEFAULT_MAX_RESUME_BYTES = 8 * 1024 * 1024;

export interface BrowserExtractionResult {
  ok: true;
  text: string;
  fileType: "pdf" | "docx";
}

export interface BrowserExtractionError {
  ok: false;
  message: string;
}

export async function extractResumeTextInBrowser(
  file: File,
  maxBytes = DEFAULT_MAX_RESUME_BYTES,
): Promise<BrowserExtractionResult | BrowserExtractionError> {
  const lowerName = file.name.toLowerCase();
  const isPdf = lowerName.endsWith(".pdf") || file.type === "application/pdf";
  const isDocx =
    lowerName.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  if (!isPdf && !isDocx) {
    return {
      ok: false,
      message: "Unsupported file format. Please upload a PDF or DOCX resume, or use manual entry.",
    };
  }

  if (file.size === 0) {
    return {
      ok: false,
      message: "The selected file is empty. Please choose a valid resume or enter details manually.",
    };
  }

  if (file.size > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      ok: false,
      message: `File exceeds the ${mb} MB limit. Please upload a smaller file or paste text manually.`,
    };
  }

  try {
    const buffer = await file.arrayBuffer();
    if (isPdf) {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
      const pdf = await loadingTask.promise;
      const pageTexts: string[] = [];
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const strings = content.items
          .map((item) => ("str" in item && typeof item.str === "string" ? item.str : ""))
          .filter(Boolean);
        pageTexts.push(strings.join(" "));
      }
      const combined = pageTexts.join("\n").trim();
      if (combined.length < 30) {
        return {
          ok: false,
          message:
            "No readable text was found in this PDF (it may be a scanned/image-only PDF). OCR is not performed—please paste your resume text or enter your profile manually.",
        };
      }
      return { ok: true, text: combined, fileType: "pdf" };
    }

    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    const combined = result.value.trim();
    if (combined.length < 30) {
      return {
        ok: false,
        message:
          "No readable text was found in this DOCX file. Please paste your resume text or enter your profile manually.",
      };
    }
    return { ok: true, text: combined, fileType: "docx" };
  } catch {
    return {
      ok: false,
      message:
        "Could not read this file in your browser. Please paste your resume text or use manual entry.",
    };
  }
}
