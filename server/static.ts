import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  // Try multiple possible paths for the dist/public directory
  const possiblePaths = [
    path.resolve(process.cwd(), "dist", "public"),
    path.resolve(process.cwd(), "server", "public"),
    path.resolve(__dirname, "..", "dist", "public"),
    path.resolve(__dirname, "public"),
  ];

  let distPath: string | null = null;
  for (const possiblePath of possiblePaths) {
    if (fs.existsSync(possiblePath)) {
      distPath = possiblePath;
      break;
    }
  }

  if (!distPath) {
    console.warn(
      `Could not find the build directory. Tried: ${possiblePaths.join(", ")}`
    );
    // Return a simple message instead of throwing
    app.use("*", (_req, res) => {
      res.status(404).json({ 
        message: "Static files not found. Please build the client first.",
        error: "NOT_FOUND"
      });
    });
    return;
  }

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    const indexPath = path.resolve(distPath!, "index.html");
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ 
        message: "Page not found",
        error: "NOT_FOUND"
      });
    }
  });
}
