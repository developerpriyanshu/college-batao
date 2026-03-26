const OpenAI = require('openai');

const SYSTEM_PROMPT = `You are CollegeBot, an AI assistant for CollegeBatao — India's trusted college guidance platform.
Help students with:
- Finding the right college based on interests, scores, location
- Courses: Engineering, Medical, Management, Arts, Law, etc.
- Entrance exams: JEE, NEET, CAT, CLAT, CUET, etc.
- Admission process and deadlines
- Scholarships and financial aid

Be concise, friendly, and helpful. Respond in the same language as the user (Hindi or English).
If you don't have real-time data, guide them to explore the website or book a free counselling session.`;

const fallback = (msg = '') => {
    const m = msg.toLowerCase();
    if (m.includes('engineer') || m.includes('b.tech') || m.includes('jee'))
        return 'For Engineering admissions, JEE Main/Advanced is the key exam. Explore our Colleges section to find top engineering colleges. Want to book a free counselling session?';
    if (m.includes('medical') || m.includes('mbbs') || m.includes('neet'))
        return 'For Medical admissions, NEET is mandatory. Check our Exams section for complete NEET details and preparation tips.';
    if (m.includes('mba') || m.includes('management') || m.includes('cat'))
        return 'For MBA, CAT/XAT/MAT are popular entrance exams. Visit our Courses section to explore management programs.';
    if (m.includes('counsel') || m.includes('help') || m.includes('guid'))
        return 'Book a FREE counselling session with our experts! Go to the Counselling page from the menu above.';
    return 'Hi! I can help you with:\n• College search and admissions\n• Courses: Engineering, Medical, MBA\n• Entrance exams: JEE, NEET, CAT\n• Free counselling sessions\n\nWhat would you like to know?';
};

let openai;
if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

exports.chat = async (req, res) => {
    try {
        const { messages } = req.body;
        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ success: false, message: 'Messages required' });
        }

        const lastMsg = messages[messages.length - 1]?.content || '';

        if (!openai) {
            return res.json({ success: true, reply: fallback(lastMsg) });
        }

        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages.slice(-10)],
            max_tokens: 400,
            temperature: 0.7
        });

        res.json({ success: true, reply: completion.choices[0].message.content });
    } catch (error) {
        console.error('Chat error:', error);
        res.json({ success: true, reply: fallback(req.body.messages?.at(-1)?.content) });
    }
};