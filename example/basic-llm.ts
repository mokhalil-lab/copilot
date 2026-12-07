import OpenAI from "openai";
import { z } from "zod";
import { zodResponseFormat, zodFunction } from "openai/helpers/zod.mjs";

//const MovieReview = z.object({
// title: z.string(),
// rating: z.number().min(1).max(10).describe("rating from 1 to 10"),
// summery: z.string(),
// pros: z.array(z.string()),
// cons: z.array(z.string()),
//});

// zod schema for the tool's arguments
const TemperatureArgs = z.object({
  location: z.string().describe("City or place name, e.g. 'Cairo'"),
});

// builds the correctly-nested ChatCompletionTool for you:
// { type: "function", function: { name, description, parameters } }
const getTemperatureTool = zodFunction({
  name: "get_temperature",
  description: "Get the current temperature for a location",
  parameters: TemperatureArgs,
});

const tools: OpenAI.Chat.ChatCompletionTool[] = [getTemperatureTool];

const client = new OpenAI({
  apiKey: process.env.API_KEY,
  baseURL: process.env.BASE_URL,
  timeout: 300_000, // 5 min instead of 20s
  maxRetries: 1, // NVIDIA occasionally returns 429/503; one retry helps
});

const response = await client.chat.completions.create({
  model: "z-ai/glm-5.3-flash",
  messages: [{ role: "user", content: "the weather in alexandria egypt as of today" }],
  // response_format: zodResponseFormat(MovieReview, "movie review"),
  stream: true,
  reasoning_effort: "high",
  tools,
});

//console.log("baseURL =", process.env.BASE_URL);
//console.log("apiKey  =", process.env.API_KEY?.slice(0, 6) + "...");
for await (const chunk of response) {
  const text = chunk.choices[0]?.delta?.content ?? "";
  process.stdout.write(text);
}
