import { PDFParse } from "pdf-parse";

export const gettingPdfText = async (pdf) => {
  const parser = new PDFParse({ url: pdf });
  return await parser.getText();
};
