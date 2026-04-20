const Anthropic = require("@anthropic-ai/sdk");

exports.handler = async (event) => {
  // Only accept POST requests
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    // Parse request body
    const { prompt, systemPrompt } = JSON.parse(event.body);

    if (!prompt) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Missing prompt" }),
      };
    }

    // Initialize Anthropic client with API key from environment
    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // Make API call
    const response = await client.messages.create({
      model: "claude-opus-4-20250805",
      max_tokens: 1000,
      system:
        systemPrompt ||
        "You are a helpful AI assistant. Be concise and practical.",
      messages: [{ role: "user", content: prompt }],
    });

    // Extract text from response
    const text = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("");

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    };
  } catch (error) {
    console.error("AI API Error:", error);

    // Return error response
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        error: error.message || "API request failed",
        details:
          process.env.NODE_ENV === "development"
            ? error.stack
            : "Internal server error",
      }),
    };
  }
};
