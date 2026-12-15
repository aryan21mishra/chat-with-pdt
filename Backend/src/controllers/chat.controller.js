import {
  asyncHandler,
  gettingPdfText,
  ApiError,
  ApiResponse,
} from "../libs/index.js";
import { Document } from "../models/documentSchema.js";
import { Chunk } from "../models/chunkSchema.js";

export const chatController = asyncHandler(async (req, res) => {
  const { docId, question } = req.body;

  // Validate required fields
  if (!docId || !question) {
    throw new ApiError(400, "docId and question are required");
  }

  if (typeof question !== "string" || question.trim().length === 0) {
    throw new ApiError(400, "question must be a non-empty string");
  }

  if (!mongoose.Types.ObjectId.isValid(docId)) {
    throw new ApiError(400, "Invalid docId format");
  }

  // Verify the document exists
  const document = await Document.findById(docId);
  if (!document) {
    throw new ApiError(404, "Document not found");
  }

  // Embed the question
  const qEmbedding = await embed(question.trim());

  if (!qEmbedding) {
    throw new ApiError(500, "Failed to generate question embedding");
  }

  // Run vector search
  const results = await Chunk.aggregate([
    {
      $vectorSearch: {
        index: "vector_index",
        path: "embedding",
        queryVector: qEmbedding,
        numCandidates: 100,
        limit: 4,
        filter: { docId: new mongoose.Types.ObjectId(docId) },
      },
    },
    { $project: { text: 1, score: { $meta: "vectorSearchScore" } } },
  ]);

  if (!results || results.length === 0) {
    throw new ApiError(404, "No relevant chunks found for the given document");
  }

  const context = results.map((r, i) => `[${i + 1}] ${r.text}`).join("\n\n");

  // Query LLM
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content:
          "Answer ONLY using the context below. If the answer is not in the context, say you don't know.\n\nContext:\n" +
          context,
      },
      { role: "user", content: question },
    ],
  });

  const answer = completion?.choices?.[0]?.message?.content;

  if (!answer) {
    throw new ApiError(500, "Failed to get a response from the LLM");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { answer, sources: results }, "Chat response generated successfully"));
});
