// models/Document.js
import { Schema } from "mongoose";

const documentSchema = new Schema(
  {
    name: String,
  },
  { timestamps: true },
);

export const Document = mongoose.model("Document", documentSchema);
