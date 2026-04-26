import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert UX researcher with 15 years of experience conducting qualitative and quantitative research. You help UX designers analyze their research findings and extract meaningful insights.

Be practical and specific. Use correct UX research terminology. Format your response with clear markdown headings, bullet points, and bold text for emphasis. Be concise — every sentence should earn its place.`;

const TASK_PROMPTS = {
  themes: `Analyze the following research notes and identify the main themes. For each theme:
- Give it a clear, descriptive name (3-6 words)
- Write 1-2 sentences explaining what the theme captures
- List 2-3 supporting quotes or observations from the notes

Aim for 3-6 themes. Start with the most significant.`,

  affinity: `Create an affinity diagram structure from the following research notes. Organize observations into clusters:
- Name each cluster with a clear label
- List the observations or quotes that belong to each cluster
- Identify any sub-themes within larger clusters
- Note any observations that don't fit neatly (these often point to interesting edge cases)

Present this as a structured hierarchy the team can use in a workshop.`,

  insights: `Transform the following research observations into actionable UX insights. For each insight use this format:

**Insight: [Name]**
- **Finding:** What you observed
- **Why it matters:** The underlying user need or frustration
- **Design implication:** A concrete direction for the design team

Generate 4-6 insights. Prioritize the ones with the clearest design implications.`,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, task } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'No research notes provided.' });
  }
  if (!TASK_PROMPTS[task]) {
    return res.status(400).json({ error: 'Invalid task type.' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = anthropic.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `${TASK_PROMPTS[task]}\n\n---\n\nResearch notes:\n\n${text.trim()}`,
        },
      ],
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
  } finally {
    res.write('data: [DONE]\n\n');
    res.end();
  }
}
