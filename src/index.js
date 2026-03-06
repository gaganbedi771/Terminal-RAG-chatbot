import { GoogleGenAI } from "@google/genai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CloudClient } from "chromadb";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import "dotenv/config";
import promptSync from "prompt-sync";

const prompt = promptSync({});
const ai = new GoogleGenAI({});

const chat = ai.chats.create({
  model: "gemini-3-flash-preview",
  history: [],
});

async function main() {
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-embedding-001", // 768 dimensions
    taskType: TaskType.RETRIEVAL_DOCUMENT,
    title: "input",
  });

  const vectorStore = new Chroma(null, {
    collectionName: "pdf_chunks",
    chromaCloudAPIKey: process.env.CHROMA_KEY,
    clientParams: {
      host: "api.trychroma.com",
      port: 8000,
      ssl: true,
      tenant: process.env.CHROMA_TENANT,
      database: "Chat_Bot",
    },
  });

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  const model = genAI.getGenerativeModel({
    model: "gemini-3-flash-preview",
  });

  while (true) {
    const input = prompt("you: ");

    if (input.toLowerCase() == "exit") {
      break;
    }

    const queryVector = await embeddings.embedQuery(input);

    const results = await vectorStore.similaritySearchVectorWithScore(
      queryVector,
      1,
    );

    const context = results.map(([doc]) => doc.pageContent).join("\n\n");

    const promptWithContext = `
        You are a document assistant.

          Answer ONLY using the provided context.
          If the answer is not present in the context, say:
          "I cannot find the answer in the document."
          
          Context:
          ${context}

          Question:
          ${input}
          `;
    const result = await model.generateContent(promptWithContext);
    const response = await result.response;
    const answer = response.text();

    console.log("👑:", answer);
  }
}
main().catch(console.error);
