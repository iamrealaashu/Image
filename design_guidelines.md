# Design Guidelines: AI Image Generator

## Design Approach
**Reference-Based:** Gen-Z Dark Rave aesthetic inspired by modern creative tools (Linear's typography, Vercel's restraint) with experimental visual treatment. This is a single-page application with animated hero section and centered workflow.

## Core Design Elements

### Typography
- **Headings:** Bold, oversized sans-serif (Inter or Space Grotesk) - weights 700-900
- **Body:** Clean sans-serif (Inter) - weights 400-500
- **Accent text:** Tight letter-spacing for futuristic feel
- **Hierarchy:** Large hero text (4xl-6xl), medium section headers (2xl-3xl), standard body (base-lg)

### Layout System
**Spacing:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 24 for consistent rhythm
- Hero section: Full viewport height (100vh) with centered content
- Main workflow card: Centered, max-width 3xl (768px)
- Padding: p-6 to p-8 for cards, p-4 for form elements
- Gaps: gap-4 for form inputs, gap-6 for sections

### Component Library

**Hero Section:**
- Full-screen Three.js animated background (particles/waves/gradients)
- Centered heading + subheading
- Subtle noise/grain overlay (opacity 3-5%)
- Dark base (#0a0a0a to #121212)
- Neon glow accents radiating from text

**Input Card (Glassmorphism):**
- Semi-transparent background (bg-opacity-10 to 20%)
- Blur backdrop filter (backdrop-blur-xl)
- Subtle border with neon gradient (1px, purple/cyan)
- Soft inner glow
- Rounded corners (rounded-2xl)
- Padding p-8

**Form Elements:**
- **Textarea:** Dark background (#1a1a1a), neon purple border on focus, soft glow, rounded-lg, min-height 32
- **File Upload Zone:** Dashed border, hover state with neon highlight, drag-and-drop visual feedback
- **Style Selector:** Horizontal button group or dropdown, active state with neon background glow
- **Generate Button:** Primary CTA with neon gradient background, pulsing glow animation during loading state, disabled state (opacity-50)

**Output Display:**
- Generated image container with fade-in animation (500ms ease)
- Shadow with neon glow matching theme
- Action buttons below: Download (primary), Regenerate (secondary)
- Optional "Show Generated Prompt" toggle with smooth expand/collapse

**Loading State:**
- Animated spinner with neon glow
- Pulsing particles or progress indicator
- Status text updates

**File Upload Indicators:**
- File cards showing preview thumbnails for images
- File type icons for PDFs/TXT
- Remove button (X) with hover glow
- Compact grid layout (grid-cols-2 md:grid-cols-3)

### Color Palette
- **Base:** Near-black (#0a0a0a, #121212, #1a1a1a)
- **Neon Accents:** Electric purple (#a855f7, #9333ea), cyan (#06b6d4, #0891b2), electric blue (#3b82f6, #2563eb)
- **Text:** White (#ffffff) for primary, gray-300 for secondary
- **Borders:** Neon gradients with low opacity backgrounds

### Visual Effects
- **Glow:** box-shadow with neon colors, blur 20-40px, spread 0-10px
- **Noise/Grain:** CSS filter or SVG overlay at 3-5% opacity
- **Gradients:** Radial gradients for glows, linear for borders (purple to cyan)
- **Glassmorphism:** backdrop-blur-xl + bg-white/10

### Animations
**Three.js Background:**
- Animated particles or wave motion (subtle, not distracting)
- Responds to mouse movement (parallax)
- Performance-optimized (60fps target)

**Barba.js Transitions:**
- Fade between states (300ms)
- Maintained across navigation
- No full page reloads

**UI Micro-interactions:**
- Fade-in for generated image (500ms ease-out)
- Button hover: scale(1.02) + enhanced glow (200ms)
- Input focus: border glow expansion (150ms)
- Loading: Continuous pulsing/rotation

### Responsive Behavior
- **Desktop (lg+):** Full three-column file preview, larger card width
- **Tablet (md):** Two-column file grid, slightly narrower card
- **Mobile:** Single column, reduced padding (p-4), stacked buttons, simplified Three.js background

### Images
**No hero image needed** - Three.js animated background serves as the hero visual element. File upload previews will display user-uploaded images as thumbnails within the workflow card.