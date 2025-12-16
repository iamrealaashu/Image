import { z } from "zod";

export const imageStyles = [
  "illustration",
  "diagram",
  "infographic",
  "realistic",
  "concept-art",
  "educational-visual",
] as const;

export type ImageStyle = (typeof imageStyles)[number];

export const imageStyleLabels: Record<ImageStyle, string> = {
  illustration: "Illustration",
  diagram: "Diagram",
  infographic: "Infographic",
  realistic: "Realistic",
  "concept-art": "Concept Art",
  "educational-visual": "Educational Visual",
};

export const aspectRatios = ["1:1", "16:9", "4:3", "9:16"] as const;
export type AspectRatio = (typeof aspectRatios)[number];

export const aspectRatioLabels: Record<AspectRatio, string> = {
  "1:1": "Square (1:1)",
  "16:9": "Landscape (16:9)",
  "4:3": "Standard (4:3)",
  "9:16": "Portrait (9:16)",
};

export const generateRequestSchema = z.object({
  userText: z.string().min(1, "Please enter some information"),
  imageStyle: z.enum(imageStyles),
  aspectRatio: z.enum(aspectRatios).default("1:1"),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

export const fileUploadSchema = z.object({
  filename: z.string(),
  mimetype: z.string(),
  size: z.number(),
  content: z.string(),
});

export type FileUpload = z.infer<typeof fileUploadSchema>;

export const generateResponseSchema = z.object({
  imageUrl: z.string(),
  prompt: z.string(),
  style: z.enum(imageStyles),
});

export type GenerateResponse = z.infer<typeof generateResponseSchema>;

export interface HistoryItem {
  id: string;
  imageUrl: string;
  prompt: string;
  style: ImageStyle;
  userText: string;
  timestamp: number;
}

export interface UserPreferences {
  favoriteStyle: ImageStyle;
  defaultAspectRatio: AspectRatio;
}
