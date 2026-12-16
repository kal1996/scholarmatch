const fs = require("fs/promises");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const { createWorker } = require("tesseract.js");
const { matchGpaInCv } = require("./cvValidation");

const TRANSCRIPT_KEYWORDS = [
  "transcript",
  "grade",
  "course",
  "credit",
  "semester",
  "university",
  "registrar",
];

async function extractTranscriptText(file) {
  const buffer = await fs.readFile(file.path);
  const extension = path.extname(file.originalname).toLowerCase();

  if (extension === ".pdf") {
    if (!buffer.subarray(0, 1024).includes(Buffer.from("%PDF-"))) {
      throw new Error("The uploaded transcript is not a valid PDF.");
    }

    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      const selectableText = result.text || "";
      if (selectableText.trim().length >= 40) return selectableText;

      const screenshots = await parser.getScreenshot({
        scale: 1.5,
        imageBuffer: true,
        imageDataUrl: false,
      });
      return await recognizePages((screenshots.pages || []).map((page) => page.data));
    } finally {
      await parser.destroy();
    }
  }

  if (extension === ".jpg" || extension === ".jpeg") {
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
      throw new Error("The uploaded transcript is not a valid JPEG image.");
    }
    return recognizePages([buffer]);
  }

  if (extension === ".png") {
    const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (!buffer.subarray(0, 8).equals(pngSignature)) {
      throw new Error("The uploaded transcript is not a valid PNG image.");
    }
    return recognizePages([buffer]);
  }

  throw new Error("Upload a PDF, JPG, JPEG, or PNG transcript.");
}

async function recognizePages(images) {
  if (!images.length) return "";
  const worker = await createWorker("eng");
  try {
    const recognizedPages = [];
    for (const image of images) {
      const result = await worker.recognize(image);
      recognizedPages.push(result.data.text || "");
    }
    return recognizedPages.join("\n");
  } finally {
    await worker.terminate();
  }
}

function validateTranscriptText(text) {
  const normalizedText = String(text || "").replace(/\s+/g, " ").trim();
  const keywordMatches = TRANSCRIPT_KEYWORDS.filter((keyword) =>
    new RegExp(`\\b${keyword}\\b`, "i").test(normalizedText)
  );
  const isValid = normalizedText.length >= 30 && keywordMatches.length >= 2;

  return {
    isValid,
    isReadable: normalizedText.length >= 30,
    keywordMatches,
  };
}

function matchGpaInTranscript(text, gpa) {
  return matchGpaInCv(text, gpa);
}

module.exports = {
  TRANSCRIPT_KEYWORDS,
  extractTranscriptText,
  validateTranscriptText,
  matchGpaInTranscript,
};
