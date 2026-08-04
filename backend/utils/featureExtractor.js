import { pipeline } from "@xenova/transformers";
import fs from "fs";

let extractor = null;

async function getExtractor() {
  if (!extractor) {
    console.log("Loading CLIP pipeline...");
    extractor = await pipeline(
      "image-feature-extraction",
      "Xenova/clip-vit-base-patch32"
    );
    console.log("CLIP pipeline loaded");
  }
  return extractor;
}

export async function extractFeatures(imagePath) {
  // Ensure file exists
  if (!fs.existsSync(imagePath)) {
    throw new Error(`Image file not found: ${imagePath}`);
  }

  const featureExtractor = await getExtractor();

  // Pass file path directly
  const output = await featureExtractor(imagePath);

  // Convert tensor-like output to plain array
  // Depending on version: output may be { data: Float32Array, shape: [...] }
  let vector;
  if (output.data) {
    vector = Array.from(output.data);
  } else if (Array.isArray(output)) {
    // fallback for older versions
    vector = Array.isArray(output[0]) ? output[0][0] || output[0] : output[0];
  } else {
    throw new Error("Unexpected output from feature extractor");
  }

  // Normalize
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
  return vector.map((v) => v / norm);
}

export function cosineSimilarity(vecA, vecB) {
  let dot = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function cosineSimilarity2D(vecA, vecB2D) {
  return vecB2D.map(vecB => cosineSimilarity(vecA, vecB));
}
