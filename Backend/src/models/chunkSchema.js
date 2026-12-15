// models/Chunk.js
import { Schema } from "mongoose";

const chunkSchema = new Schema(
  {
    docId: { type: mongoose.Schema.Types.ObjectId, index: true },
    text: String,
    embedding: [Number],
  },
  { timestamps: true },
);

export const Chunk = mongoose.model("Chunk", chunkSchema);
