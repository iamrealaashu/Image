import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, AlertCircle } from "lucide-react";
import { ParticleBackground } from "@/components/ParticleBackground";
import { FileUploadZone, type UploadedFile } from "@/components/FileUploadZone";
import { ImageStyleSelector } from "@/components/ImageStyleSelector";
import { GeneratedImage } from "@/components/GeneratedImage";
import { LoadingState } from "@/components/LoadingState";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";
import type { ImageStyle, GenerateResponse } from "@shared/schema";

export default function Home() {
  const [userText, setUserText] = useState("");
  const [imageStyle, setImageStyle] = useState<ImageStyle>("illustration");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [generatedResult, setGeneratedResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateMutation = useMutation({
    mutationFn: async () => {
      setError(null);
      
      const formData = new FormData();
      formData.append("userText", userText);
      formData.append("imageStyle", imageStyle);
      
      files.forEach((uploadedFile) => {
        formData.append("files", uploadedFile.file);
      });

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Generation failed" }));
        throw new Error(errorData.message || "Failed to generate image");
      }

      return response.json() as Promise<GenerateResponse>;
    },
    onSuccess: (data) => {
      setGeneratedResult(data);
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleGenerate = () => {
    if (!userText.trim()) {
      setError("Please enter some information to generate an image");
      return;
    }
    generateMutation.mutate();
  };

  const handleRegenerate = () => {
    generateMutation.mutate();
  };

  const isGenerating = generateMutation.isPending;
  const canGenerate = userText.trim().length > 0 && !isGenerating;

  return (
    <div className="min-h-screen relative">
      <ParticleBackground />
      
      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="py-8 px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-glow" data-testid="text-title">
              AI Image Generator
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-lg mx-auto">
              Transform your ideas into stunning visuals with AI
            </p>
          </motion.div>
        </header>

        <main className="flex-1 flex items-start justify-center px-4 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full max-w-3xl"
          >
            <Card className="glassmorphism p-6 md:p-8 space-y-6">
              <div className="space-y-2">
                <label 
                  htmlFor="user-input" 
                  className="text-sm font-medium text-foreground"
                >
                  Describe your vision
                </label>
                <Textarea
                  id="user-input"
                  value={userText}
                  onChange={(e) => setUserText(e.target.value)}
                  placeholder="Enter any information, concepts, or ideas you want to visualize..."
                  className="min-h-32 bg-white/5 border-white/10 focus:border-purple-500 focus:ring-purple-500/20 resize-none text-base"
                  disabled={isGenerating}
                  data-testid="input-user-text"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Upload reference files (optional)
                </label>
                <FileUploadZone
                  files={files}
                  onFilesChange={setFiles}
                  disabled={isGenerating}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Select image style
                </label>
                <ImageStyleSelector
                  value={imageStyle}
                  onChange={setImageStyle}
                  disabled={isGenerating}
                />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription data-testid="text-error">{error}</AlertDescription>
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                onClick={handleGenerate}
                disabled={!canGenerate}
                size="lg"
                className={`w-full gap-2 ${isGenerating ? "" : "animate-pulse-glow"}`}
                data-testid="button-generate"
              >
                <Wand2 className="w-5 h-5" />
                {isGenerating ? "Generating..." : "Generate Image"}
              </Button>

              <AnimatePresence mode="wait">
                {isGenerating && (
                  <LoadingState message="Creating your masterpiece..." />
                )}

                {!isGenerating && generatedResult && (
                  <GeneratedImage
                    imageUrl={generatedResult.imageUrl}
                    prompt={generatedResult.prompt}
                    onRegenerate={handleRegenerate}
                    isRegenerating={isGenerating}
                  />
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        </main>

        <footer className="py-6 text-center text-sm text-muted-foreground">
          <p>Powered by AI and creativity</p>
        </footer>
      </div>
    </div>
  );
}
