import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Tarot AI Backend работает 🔮");
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/tarot-reading", async (req, res) => {

  try {

    const { cards } = req.body;

    const completion =
      await openai.chat.completions.create({
        model: "gpt-4.1-mini",

        messages: [
          {
            role: "system",

            content:
              "Ты мистический таролог. Делай красивые mystical readings на русском языке.",
          },

          {
            role: "user",

            content:
              `Сделай tarot reading для карт: ${cards.join(", ")}`,
          },
        ],
      });

    console.log(completion);

    const aiText =
  completion.choices[0].message.content;

console.log(aiText);

res.json({
  reading: aiText,
});

  } catch (error) {

    console.log(error.message);

console.log(error);

    res.status(500).json({
      error: "Ошибка AI",
    });
  }
});

app.listen(3001, () => {
  console.log(
    "Server running on port 3001"
  );
});
