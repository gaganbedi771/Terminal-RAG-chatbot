# Terminal RAG Chatbot (Node.js + LangChain + Chroma Cloud + Gemini)

A **Retrieval-Augmented Generation (RAG)** chatbot that runs in the **terminal**.
It reads a PDF file, converts it into embeddings, stores them in **Chroma Cloud**, and answers user questions using **Gemini** with context retrieved from the PDF.

The system ensures answers are based on the **actual document content** instead of general LLM knowledge.

---

# Architecture

The pipeline works as follows:

```
PDF
↓
Text Extraction
↓
Chunking
↓
Embedding Generation (Gemini)
↓
Vector Storage (Chroma Cloud)

User Question
↓
Query Embedding
↓
Vector Similarity Search
↓
Relevant Document Chunks
↓
Prompt + Context
↓
Gemini LLM
↓
Final Answer
```


# Features

* Terminal-based chatbot
* PDF ingestion pipeline
* Vector embeddings using **Gemini embedding model**
* Vector storage in **Chroma Cloud**
* Semantic similarity search
* Retrieval-Augmented Generation (RAG)
* Context-aware answers based only on document content

# Installation

Clone the repository:

```
git clone <your-repo-url>
cd <project-folder>
```

Install dependencies:

npm install
```

# Required Packages

Main libraries used in this project:

* LangChain
* ChromaDB
* Google Generative AI
* Gemini Embeddings
* prompt-sync
* pdf-parse


# Environment Variables

Create a `.env` file in the root directory.

Example:

```
GEMINI_API_KEY=your_gemini_api_key

CHROMA_KEY=your_chroma_api_key
CHROMA_TENANT=your_chroma_tenant
```

# Step 1 — Ingest the PDF

Place your PDF inside the **data** folder.

Example:

```
data/sample.pdf
```

Run the ingestion script:

```
node src/ingest.js
```

This script will:

1. Read the PDF
2. Extract text
3. Split into chunks
4. Generate embeddings
5. Store vectors in Chroma Cloud

---

# Step 2 — Run the Chatbot

Start the chatbot:

```
node src/index.js
```

# Example Interaction

```
you: What does the document explain?

👑: The document explains how retrieval-augmented generation systems work
using embeddings and vector databases.
```

---

# Key Concepts Used

### Embeddings

Text is converted into numerical vectors representing semantic meaning.

### Vector Database

Chroma Cloud stores and searches embeddings efficiently.

### Similarity Search

When a user asks a question, the system finds the most relevant chunks from the document.

### Retrieval-Augmented Generation

The LLM receives:

* the user question
* retrieved document context

and generates an answer grounded in the document.


