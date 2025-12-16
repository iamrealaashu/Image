import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, RefreshCw, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface GeneratedImageProps {
  imageUrl: string;
  prompt: string;
  onRegenerate: () => void;
  isRegenerating?: boolean;
}

export function GeneratedImage({ 
  imageUrl, 
  prompt, 
  onRegenerate, 
  isRegenerating 
}: GeneratedImageProps) {
  const [showPrompt, setShowPrompt] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ai-generated-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      window.open(imageUrl, "_blank");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-4"
    >
      <Card className="glassmorphism overflow-hidden p-0">
        <div className="relative aspect-square">
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/5">
              <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          <motion.img
            src={imageUrl}
            alt="AI Generated"
            className={`w-full h-full object-cover ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            onLoad={() => setImageLoaded(true)}
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: imageLoaded ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            data-testid="img-generated"
          />
          <div className="absolute inset-0 pointer-events-none border border-white/10 rounded-md" />
        </div>
      </Card>

      <div className="flex flex-wrap gap-3 items-center justify-center">
        <Button
          onClick={handleDownload}
          className="gap-2"
          data-testid="button-download"
        >
          <Download className="w-4 h-4" />
          Download
        </Button>
        <Button
          variant="outline"
          onClick={onRegenerate}
          disabled={isRegenerating}
          className="gap-2"
          data-testid="button-regenerate"
        >
          <RefreshCw className={`w-4 h-4 ${isRegenerating ? "animate-spin" : ""}`} />
          Regenerate
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => window.open(imageUrl, "_blank")}
          data-testid="button-open-new-tab"
        >
          <ExternalLink className="w-4 h-4" />
        </Button>
      </div>

      <button
        onClick={() => setShowPrompt(!showPrompt)}
        className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
        data-testid="button-toggle-prompt"
      >
        {showPrompt ? (
          <>Hide Generated Prompt <ChevronUp className="w-4 h-4" /></>
        ) : (
          <>Show Generated Prompt <ChevronDown className="w-4 h-4" /></>
        )}
      </button>

      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="glassmorphism p-4">
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-generated-prompt">
                {prompt}
              </p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
