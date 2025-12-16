import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { processMultipleFiles, cleanupFiles } from "./fileProcessor";
import { generateOptimizedPrompt, generateImage } from "./openai";
import { generateRequestSchema, type ImageStyle } from "@shared/schema";
import { log } from "./index";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
    "text/plain",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/generate", upload.array("files", 5), async (req, res) => {
    const files = (req.files as Express.Multer.File[]) || [];

    try {
      const { userText, imageStyle } = req.body;

      if (!userText || typeof userText !== "string" || !userText.trim()) {
        cleanupFiles(files);
        return res.status(400).json({ message: "Please provide some text to generate an image" });
      }

      const validStyles: ImageStyle[] = [
        "illustration",
        "diagram",
        "infographic",
        "realistic",
        "concept-art",
        "educational-visual",
      ];

      const style = validStyles.includes(imageStyle as ImageStyle) 
        ? (imageStyle as ImageStyle) 
        : "illustration";

      log(`Processing generation request: style=${style}, files=${files.length}`);

      let fileContexts: string[] = [];
      if (files.length > 0) {
        try {
          const processedFiles = await processMultipleFiles(files);
          fileContexts = processedFiles.map(
            (f) => `[${f.type.toUpperCase()}: ${f.filename}] ${f.context}`
          );
          log(`Processed ${processedFiles.length} files successfully`);
        } catch (error: any) {
          log(`File processing warning: ${error.message}`);
        }
      }

      const optimizedPrompt = await generateOptimizedPrompt(
        userText.trim(),
        style,
        fileContexts
      );
      log(`Generated prompt: ${optimizedPrompt.substring(0, 100)}...`);

      const imageUrl = await generateImage(optimizedPrompt, "1024x1024");
      log(`Image generated successfully`);

      cleanupFiles(files);

      res.json({
        imageUrl,
        prompt: optimizedPrompt,
        style,
      });
    } catch (error: any) {
      log(`Generation error: ${error.message}`);
      cleanupFiles(files);

      if (error.message.includes("content_policy")) {
        return res.status(400).json({
          message: "Your request was blocked by content policy. Please try different input.",
        });
      }

      if (error.message.includes("rate_limit")) {
        return res.status(429).json({
          message: "Too many requests. Please wait a moment and try again.",
        });
      }

      res.status(500).json({
        message: error.message || "Failed to generate image. Please try again.",
      });
    }
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return httpServer;
}
