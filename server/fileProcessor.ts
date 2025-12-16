import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { analyzeImageContent, summarizeTextContent } from "./openai";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

export interface ProcessedFile {
  filename: string;
  type: "image" | "pdf" | "text";
  context: string;
}

export async function processUploadedFile(
  filePath: string,
  mimetype: string,
  filename: string
): Promise<ProcessedFile> {
  const fileBuffer = fs.readFileSync(filePath);

  if (mimetype.startsWith("image/")) {
    const base64 = fileBuffer.toString("base64");
    const context = await analyzeImageContent(base64);
    return { filename, type: "image", context };
  }

  if (mimetype === "application/pdf") {
    try {
      const pdfData = await pdfParse(fileBuffer);
      const text = pdfData.text.trim();
      const context = await summarizeTextContent(text);
      return { filename, type: "pdf", context };
    } catch (error: any) {
      console.error("PDF parsing error:", error.message);
      return { filename, type: "pdf", context: "PDF content could not be extracted" };
    }
  }

  if (mimetype === "text/plain") {
    const text = fileBuffer.toString("utf-8").trim();
    const context = await summarizeTextContent(text);
    return { filename, type: "text", context };
  }

  throw new Error(`Unsupported file type: ${mimetype}`);
}

export async function processMultipleFiles(
  files: Express.Multer.File[]
): Promise<ProcessedFile[]> {
  const results: ProcessedFile[] = [];

  for (const file of files) {
    try {
      const processed = await processUploadedFile(
        file.path,
        file.mimetype,
        file.originalname
      );
      results.push(processed);
    } catch (error: any) {
      console.error(`Error processing file ${file.originalname}:`, error.message);
    }
  }

  return results;
}

export function cleanupFiles(files: Express.Multer.File[]): void {
  for (const file of files) {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (error) {
      console.error("Error cleaning up file:", error);
    }
  }
}
