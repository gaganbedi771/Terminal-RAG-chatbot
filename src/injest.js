import fs from "fs";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { Document } from "@langchain/core/documents";

import "dotenv/config";

//read file

async function getFile() {
  const buffer = fs.readFileSync("./data/sample.pdf");
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  // console.log(result.pages[0].text);
  //   console.log(result.text);
  return result.text;
}

// getFile();

//chunks

async function getChunks() {
  const text = await getFile();
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  const chunks = await splitter.splitText(text);
  //   console.log(chunks);
  return { chunks, text };
}

//make embeddings
async function getEmbeddings() {
  const data = await getChunks();
  const { chunks, text } = data;
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-embedding-001", // 768 dimensions
    taskType: TaskType.RETRIEVAL_DOCUMENT,
    title: "Sample.pdf",
  });
  const vectors = await embeddings.embedDocuments(chunks);
  //   console.log(vectors);
  return { chunks, vectors };
}

//put then in db
async function addToDB() {
  const data = await getEmbeddings();
  const { chunks, vectors } = data;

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

  const docs = chunks.map((c,i) => new Document({ pageContent: c, metadata: {
      source: "sample.pdf",
      chunk: i
    } }));
  const ids = chunks.map((_, i) => `chunk_${i}`);

  await vectorStore.addVectors(vectors, docs, { ids });
}

addToDB();
