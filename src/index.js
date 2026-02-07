const { runModel, MODEL_ID } = require("./run-model");

async function main() {
  console.log(`Running model: ${MODEL_ID}\n`);

  const prompt =
    process.argv.slice(2).join(" ") || "Hello! Introduce yourself briefly.";

  try {
    const response = await runModel(prompt, { stream: true });
    console.log(`\n[Tokens used: ${response.usage.input_tokens} in / ${response.usage.output_tokens} out]`);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

main();
