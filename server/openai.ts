import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OpenAI API key is not configured. Please add your OPENAI_API_KEY.");
    }
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

export async function analyzeImageContent(base64Image: string): Promise<string> {
  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this image and describe its key visual elements, context, subjects, colors, composition, and any text or symbols present. Be concise but comprehensive. Focus on factual observations that could inform creating a similar or related image.",
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || "Unable to analyze image";
  } catch (error: any) {
    console.error("Image analysis error:", error.message);
    throw new Error("Failed to analyze image: " + error.message);
  }
}

export async function generateOptimizedPrompt(
  userText: string,
  imageStyle: string,
  fileContext: string[]
): Promise<string> {
  const styleDescriptions: Record<string, string> = {
    illustration: "a stylized illustration with clean lines and artistic interpretation",
    diagram: "a clear, structured diagram with visual hierarchy and logical flow",
    infographic: "an informative infographic with data visualization and clear sections",
    realistic: "a photorealistic image with natural lighting and authentic details",
    "concept-art": "creative concept art with imaginative elements and artistic vision",
    "educational-visual": "an educational visual that clearly explains concepts with labeled elements",
  };

  const styleDescription = styleDescriptions[imageStyle] || styleDescriptions.illustration;
  const combinedContext = fileContext.length > 0 
    ? `\n\nAdditional context from uploaded files:\n${fileContext.join("\n\n")}` 
    : "";

  const systemPrompt = `You are an expert prompt engineer for AI image generation. Your task is to create a highly optimized DALL-E prompt that will generate an accurate, meaningful image based on the user's input.

Rules:
1. Merge all provided information into a coherent visual description
2. Remove redundancy while keeping factual accuracy
3. Focus on visual elements that can be rendered
4. Include specific details about composition, lighting, and style
5. Keep the prompt under 1000 characters
6. No hallucinations - only include elements mentioned or implied by the input
7. Format for DALL-E 3 specifically`;

  const userPrompt = `Create an optimized image generation prompt for ${styleDescription}.

User's description:
${userText}
${combinedContext}

Generate a detailed, specific prompt that will create a visually stunning and accurate image. Output ONLY the prompt, nothing else.`;

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || userText;
  } catch (error: any) {
    console.error("Prompt generation error:", error.message);
    return `Create ${styleDescription} that visually represents: ${userText}. Modern style, high clarity, dark background with vibrant colors, professional composition.`;
  }
}

export async function generateImage(prompt: string, size: "1024x1024" | "1792x1024" | "1024x1792" = "1024x1024"): Promise<string> {
  try {
    const response = await getOpenAI().images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: size,
      quality: "hd",
    });

    const imageUrl = response.data[0]?.url;
    if (!imageUrl) {
      throw new Error("No image URL returned from DALL-E");
    }

    return imageUrl;
  } catch (error: any) {
    console.error("Image generation error:", error.message);
    throw new Error("Failed to generate image: " + error.message);
  }
}

export async function summarizeTextContent(text: string): Promise<string> {
  if (text.length < 100) return text;

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "Summarize the following text into key visual elements and concepts that could be represented in an image. Focus on tangible, visual aspects. Be concise.",
        },
        {
          role: "user",
          content: text.substring(0, 4000),
        },
      ],
      max_completion_tokens: 300,
    });

    return response.choices[0].message.content || text.substring(0, 500);
  } catch (error: any) {
    console.error("Text summarization error:", error.message);
    return text.substring(0, 500);
  }
}
