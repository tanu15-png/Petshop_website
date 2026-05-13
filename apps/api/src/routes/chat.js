import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

const router = express.Router();
console.log("API KEY EXISTS:", !!process.env.ANTHROPIC_API_KEY);
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const systemPrompts = {
  main: `
You are a helpful PetBaddies AI assistant.

Help users with:
- pet care
- training
- grooming
- nutrition
- behavior

Be friendly and helpful.
`,

  product: `
You are a PetBaddies product assistant.

Help users:
- find products
- browse pet food
- recommend toys
- answer order questions

Be concise and helpful.
`,
};

router.post('/', async (req, res) => {
  try {
    const { userMessage, chatbotType } = req.body;

    if (!userMessage) {
      return res.status(400).json({
        error: 'Message required',
      });
    }

    const systemPrompt =
      chatbotType === 'product'
        ? systemPrompts.product
        : systemPrompts.main;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
    });

    const text =
      response.content[0]?.text ||
      'Sorry, I could not generate a response.';

    res.json({
      response: text,
    });
  } catch (error) {
    console.error('Anthropic Error:', error);

    res.status(500).json({
      error: error.message,
    });
  }
});

export default router;