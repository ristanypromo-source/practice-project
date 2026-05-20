console.log("NEW BOT ACTIVE");

import TelegramBot from "node-telegram-bot-api";
import OpenAI from "openai";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

const usersFile = "./users.json";

import { tarotCards }
from "./data/tarotCards.js";

dotenv.config();

const bot = new TelegramBot(
  process.env.TELEGRAM_TOKEN,
  {
    polling: true,
  }
);

const openai = new OpenAI({
  apiKey:
    process.env.OPENAI_API_KEY,
});

// DELAY

const delay = (ms) =>
  new Promise(resolve =>
    setTimeout(resolve, ms)
  );

// RANDOM TEXTS

const intros = [

  "🌙 Maison чувствует твою энергию...",

  "🌙 Сегодня карты особенно неспокойны...",

  "🌙 Что-то в этом раскладе отличается...",

  "🌙 Maison начинает читать твой путь...",

  "🌙 Некоторые карты не любят открываться сразу..."
];

const rareMessages = [

  "🌙 Эта карта появляется редко.",

  "🌙 Maison задержался на этой карте...",

  "🌙 Очень странная энергия.",

  "🌙 Здесь есть что-то глубже обычного.",

  "🌙 Maison будто уже видел этот расклад..."
];

const endings = [

  "И всё же...\nодна деталь в этом раскладе остаётся странной.",

  "🌙 Не игнорируй то,\nчто почувствовал во время чтения.",

  "🌙 Некоторые расклады\nприходят не случайно.",

  "🌙 Иногда карты говорят раньше,\nчем жизнь показывает.",

  "🌙 Maison советует\nне забывать этот расклад."
];

const channelMessages = [

  "🌙 Сегодня Maison выложил\nособенное послание в канал.\n\nhttps://t.me/+2W3hXcf1FTpmZjQ0",

  "🌙 Некоторые мысли Maison\nпоявляются только в канале.\n\nhttps://t.me/+2W3hXcf1FTpmZjQ0",

  "🌙 Иногда карты —\nэто только начало.\n\nhttps://t.me/+2W3hXcf1FTpmZjQ0",

  "🌙 Больше раскладов и атмосферы:\n\nhttps://t.me/+2W3hXcf1FTpmZjQ0"
];

// START

bot.onText(/\/start/, (msg) => {

  bot.sendMessage(

    msg.chat.id,

`🌙 Maison Moon

Твой личный AI tarot reader.`,

    {
      reply_markup: {

        keyboard: [

          [
            {
              text:
                "🎴 Расклад дня"
            }
          ]

        ],

        resize_keyboard: true,
      },
    }
  );
});

// DAILY READING

bot.on("message", async (msg) => {

  const text = msg.text;

  if (
    text !==
    "🎴 Расклад дня"
  ) return;

  const chatId = msg.chat.id;

  // DAILY LIMIT

let users = {};

if (fs.existsSync(usersFile)) {

  const data =
    fs.readFileSync(
      usersFile,
      "utf-8"
    );

  users =
    data ? JSON.parse(data) : {};
}

const today =
  new Date().toDateString();

if (
  users[chatId] === today
) {

  return bot.sendMessage(

    chatId,

`🌙 Maison уже открыл тебе карты сегодня.

Иногда ответы приходят
только после паузы.

Новый расклад будет доступен завтра.`
  );
}

users[chatId] = today;

fs.writeFileSync(
  usersFile,
  JSON.stringify(users, null, 2)
);

  // RANDOM INTRO

  const randomIntro =
    intros[
      Math.floor(
        Math.random() *
        intros.length
      )
    ];

  await bot.sendMessage(
    chatId,
    randomIntro
  );

  await delay(1800);

  await bot.sendMessage(
    chatId,
    "🎴 Карты начинают открываться..."
  );

  await delay(1600);

  // RANDOM CARDS

  const shuffled =
    [...tarotCards].sort(
      () => 0.5 - Math.random()
    );

  const cards =
    shuffled.slice(0, 3);

  // POSITIONS

  const positions = [
    "Прошлое",
    "Настоящее",
    "Будущее"
  ];

  // SEND CARDS

  for (let i = 0; i < cards.length; i++) {

    const card = cards[i];

    const imagePath =
      path.resolve(
        `./cards/${card.image
          .replace("/cards/", "")}`
      );

    // RARE MESSAGE

    if (Math.random() > 0.7) {

      const rareMessage =

        rareMessages[
          Math.floor(
            Math.random() *
            rareMessages.length
          )
        ];

      await delay(1200);

      await bot.sendMessage(
        chatId,
        rareMessage
      );
    }

    await delay(1400);

    await bot.sendMessage(
      chatId,
      `🃏 ${positions[i]}`
    );

    await delay(1000);

    await bot.sendPhoto(

      chatId,

      fs.createReadStream(
        imagePath
      ),

      {
        caption:
`🎴 ${card.name}

${card.meaning}

🌙 ${card.interpretation}`
      }
    );
  }

  // BEFORE FINAL READING

  await delay(1800);

  await bot.sendMessage(
    chatId,
    "🌙 Maison собирает расклад воедино..."
  );

  await delay(2500);

  // AI READING

  try {

    const completion =
      await openai.chat.completions.create({

        model: "gpt-4.1-mini",

        temperature: 0.9,

        messages: [

          {
            role: "system",

            content: `
Ты Maison.

Ты не просто таролог.

Ты ощущаешь человека
по его энергии и раскладу.

Ты говоришь:
- атмосферно
- эмоционально
- современно
- иногда тревожно
- иногда слишком точно

Ты НЕ пишешь:
- как ChatGPT
- как эзотерический сайт
- как фэнтези книга

Никаких:
- вселенных
- древних сил
- магии
- ретроградов
- пафоса

Твой стиль:
- короткие абзацы
- естественная речь
- ощущение тайны
- ощущение,
будто ты знаешь больше,
чем говоришь

Не объясняй карты отдельно.

Сделай цельный reading,
будто реально читаешь человека.

1 карта = прошлое
2 карта = настоящее
3 карта = будущее
`
          },

          {
            role: "user",

            content: `
Карты расклада:

${cards.map((card, index) => `
Позиция: ${positions[index]}
Карта: ${card.name}
Значение: ${card.meaning}
Интерпретация: ${card.interpretation}
`).join("\n")}
`
          },
        ],
      });

    const reading =
      completion.choices[0]
      .message.content;

    // FINAL READING

    await bot.sendMessage(

      chatId,

`🌙 Maison закончил расклад.

${reading}`
    );

    // RANDOM ENDING

    const randomEnding =

      endings[
        Math.floor(
          Math.random() *
          endings.length
        )
      ];

    await delay(1800);

    await bot.sendMessage(
      chatId,
      randomEnding
    );

    // CHANNEL MESSAGE

    const randomChannelMessage =

      channelMessages[
        Math.floor(
          Math.random() *
          channelMessages.length
        )
      ];

    await delay(1600);

    await bot.sendMessage(
      chatId,
      randomChannelMessage
    );

  } catch (error) {

    console.log(error);

    bot.sendMessage(
      chatId,
      "⚠️ Maison временно не видит карты..."
    );
  }
});

console.log(
  "Telegram bot running 🌙"
);