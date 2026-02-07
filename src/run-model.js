const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

const MODEL_ID = "claude-opus-4-6";

async function runModel(prompt, options = {}) {
  const { maxTokens = 4096, systemPrompt, stream = false } = options;

  const params = {
    model: MODEL_ID,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
  };

  if (systemPrompt) {
    params.system = systemPrompt;
  }

  if (stream) {
    const response = await client.messages.stream(params);
    for await (const event of response) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        process.stdout.write(event.delta.text);
      }
    }
    process.stdout.write("\n");
    return response.finalMessage();
  }

  const message = await client.messages.create(params);
  return message;
}

async function runConversation() {
  const conversationHistory = [];

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("=== Cihan Operations - Claude Opus 4.6 ===");
  console.log('Type your message and press Enter. Type "exit" to quit.\n');

  const askQuestion = () => {
    rl.question("You: ", async (input) => {
      const trimmed = input.trim();

      if (trimmed.toLowerCase() === "exit") {
        console.log("Goodbye!");
        rl.close();
        return;
      }

      if (!trimmed) {
        askQuestion();
        return;
      }

      conversationHistory.push({ role: "user", content: trimmed });

      try {
        process.stdout.write("Opus 4.6: ");
        const response = await client.messages.stream({
          model: MODEL_ID,
          max_tokens: 4096,
          messages: conversationHistory,
        });

        let fullResponse = "";
        for await (const event of response) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            process.stdout.write(event.delta.text);
            fullResponse += event.delta.text;
          }
        }
        process.stdout.write("\n\n");

        conversationHistory.push({ role: "assistant", content: fullResponse });
      } catch (error) {
        console.error(`\nError: ${error.message}\n`);
      }

      askQuestion();
    });
  };

  askQuestion();
}

// Run as CLI if executed directly
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length > 0) {
    // Single prompt mode: node src/run-model.js "your prompt here"
    const prompt = args.join(" ");
    runModel(prompt, { stream: true }).catch((err) => {
      console.error("Error:", err.message);
      process.exit(1);
    });
  } else {
    // Interactive conversation mode
    runConversation();
  }
}

module.exports = { runModel, MODEL_ID };
