import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: "AIzaSyBNUbpIyNCTun6GUipltXF1yeoM9q-pNAw" });
async function test() {
  try {
    const models = await ai.models.list();
    for await (const m of models) {
      console.log(m.name);
    }
  } catch (e) {
    console.error("Error:", e);
  }
}
test();
