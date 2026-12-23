import { GoogleGenAI } from "@google/genai";

export const askAI = async (req, res) => {
    try {
        const { question, difficulty } = req.body;

        // Validate question
        if (!question || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a question."
            });
        }

        // Validate difficulty
        const allowedLevels = [
            "Beginner",
            "Intermediate",
            "Advanced"
        ];

        const selectedDifficulty = allowedLevels.includes(difficulty)
            ? difficulty
            : "Beginner";

        // Check API key
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is not configured."
            });
        }

        // Initialize Gemini
        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        // Structured prompt
        const systemPrompt = `
            You are LearnAI, an intelligent and friendly
            educational assistant.

            Your responsibility is to help students
            understand academic and technical concepts.

            Follow these instructions:

            1. Explain concepts according to the selected
               difficulty level.

            2. Use simple and understandable language.

            3. Include practical examples wherever useful.

            4. Use headings and bullet points for clarity.

            5. Explain difficult technical terms.

            6. Provide a short summary at the end.

            7. If the question is unrelated to learning,
               politely explain that you are designed
               primarily to help with educational topics.

            Selected difficulty: ${selectedDifficulty}
        `;

        // Generate AI response
        const response = await ai.interactions.create({
            model: "gemini-3.8-flash",
            system_instruction: systemPrompt,
            input: question,
            generation_config: {
                max_output_tokens: 1200
            }
        });

        const answer = response.output_text;

        if (!answer) {
            throw new Error("AI returned an empty response.");
        }

        // Send response to frontend
        return res.status(200).json({
            success: true,
            message: "AI response generated successfully.",
            data: {
                question,
                difficulty: selectedDifficulty,
                answer
            }
        });

       } catch (error) {

        console.error("Gemini API Error:", error.message);

        // Gemini daily request limit reached
        if (
            error.status === 429 ||
            error.statusCode === 429
        ) {
            return res.status(429).json({
                success: false,
                message: "Daily AI request limit reached. Please try again after some time."
            });
        }

        // Gemini service temporarily unavailable
        if (
            error.status === 503 ||
            error.statusCode === 503
        ) {
            return res.status(503).json({
                success: false,
                message: "AI service is currently busy. Please try again shortly."
            });
        }

        // Other errors
        return res.status(500).json({
            success: false,
            message: "Unable to generate an AI response. Please try again."
        });
    }
};