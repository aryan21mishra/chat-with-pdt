import {
  asyncHandler,
  gettingPdfText,
  ApiError,
  ApiResponse,
} from "../libs/index.js";
import { Document } from "../models/documentSchema.js";
import { Chunk } from "../models/chunkSchema.js";

export const fileUpload = asyncHandler(async (req, res) => {
  const inputDocument = req.file;
  // Validate file exists
  if (!inputDocument) {
    throw new ApiError(400, "No file uploaded");
  }

  // Extract text from PDF
  const pdfText = await gettingPdfText(inputDocument.buffer);

  if (!pdfText) {
    throw new ApiError(400, "Failed to extract text from the PDF");
  }

  // Save document record to DB
  const doc = await Document.create({ name: inputDocument.originalname });

  if (!doc) {
    throw new ApiError(500, "Failed to save document to the database");
  }

  // Chunk, embed, and store
  const chunks = chunkText(pdfText);
  const docs = [];
  for (const text of chunks) {
    docs.push({ docId: doc._id, text, embedding: await embed(text) });
  }

  await Chunk.insertMany(docs);

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { docId: doc._id, chunks: chunks.length },
        "File uploaded and processed successfully",
      ),
    );
});
