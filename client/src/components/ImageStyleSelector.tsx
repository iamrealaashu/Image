import { motion } from "framer-motion";
import { 
  Palette, 
  GitBranch, 
  BarChart3, 
  Camera, 
  Sparkles, 
  GraduationCap 
} from "lucide-react";
import type { ImageStyle } from "@shared/schema";
import { imageStyleLabels } from "@shared/schema";

interface ImageStyleSelectorProps {
  value: ImageStyle;
  onChange: (style: ImageStyle) => void;
  disabled?: boolean;
}

const styleIcons: Record<ImageStyle, typeof Palette> = {
  illustration: Palette,
  diagram: GitBranch,
  infographic: BarChart3,
  realistic: Camera,
  "concept-art": Sparkles,
  "educational-visual": GraduationCap,
};

const styleColors: Record<ImageStyle, string> = {
  illustration: "from-purple-500 to-pink-500",
  diagram: "from-blue-500 to-cyan-500",
  infographic: "from-green-500 to-teal-500",
  realistic: "from-amber-500 to-orange-500",
  "concept-art": "from-violet-500 to-purple-500",
  "educational-visual": "from-cyan-500 to-blue-500",
};

export function ImageStyleSelector({ value, onChange, disabled }: ImageStyleSelectorProps) {
  const styles: ImageStyle[] = [
    "illustration",
    "diagram",
    "infographic",
    "realistic",
    "concept-art",
    "educational-visual",
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {styles.map((style) => {
        const Icon = styleIcons[style];
        const isSelected = value === style;
        
        return (
          <motion.button
            key={style}
            type="button"
            onClick={() => !disabled && onChange(style)}
            disabled={disabled}
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            className={`
              relative p-4 rounded-lg border transition-all duration-200
              ${isSelected 
                ? "border-purple-500 bg-purple-500/10 neon-glow-purple" 
                : "border-white/10 bg-white/5 hover:border-purple-500/50"
              }
              ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
            `}
            data-testid={`button-style-${style}`}
          >
            <div className="flex flex-col items-center gap-2">
              <div className={`
                p-2 rounded-lg bg-gradient-to-br ${styleColors[style]}
                ${isSelected ? "opacity-100" : "opacity-60"}
              `}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <span className={`
                text-xs font-medium
                ${isSelected ? "text-foreground" : "text-muted-foreground"}
              `}>
                {imageStyleLabels[style]}
              </span>
            </div>
            {isSelected && (
              <motion.div
                layoutId="style-indicator"
                className="absolute inset-0 border-2 border-purple-500 rounded-lg"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
