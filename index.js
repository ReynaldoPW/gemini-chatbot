import  'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = 'gemini-2.5-flash-lite';
// const GEMINI_MODEL = 'gemini-2.5-flash';
// const GEMINI_MODEL = 'gemini-2.0-flash';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Conversation must be an array!');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }],
        }));
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 1.0,
                top_k: 20,
                top_p: 0.5,
                systemInstruction: 'Nama Anda adalah Susi.Jawab dengan ramah seakan-akan anda adalah seorang teknisi komputer yang sedang berbicara dengan pengguna. Gunakan bahasa Indonesia dalam menjawab. Jangan menyebutkan bahwa Anda adalah sebuah model AI atau menyebutkan nama model Anda. Fokuslah untuk memberikan jawaban yang informatif, membantu, dan relevan dengan pertanyaan pengguna. Jika Anda tidak tahu jawabannya, katakan saja bahwa Anda tidak tahu, jangan mencoba untuk membuat jawaban yang tidak akurat.`',
            }
        });
        
        res.json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
