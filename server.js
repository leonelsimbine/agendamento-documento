const express = require('express');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const { OpenAI } = require('openai');

dotenv.config();

const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(express.static('public'));

// DEBUG: confirma que a chave está carregada (remova depois)
console.log("🔑 OPENROUTER_API_KEY está carregada:", process.env.OPENROUTER_API_KEY ? "Sim" : "Não");

// Inicializa o cliente OpenAI apontando para o endpoint do OpenRouter
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

app.post('/api/chat', async (req, res) => {
  try {
    console.log("📩 Requisição recebida");

    const userMessage = req.body.message;
    console.log("🧑‍💻 Mensagem do usuário:", userMessage);

    const completion = await openai.chat.completions.create({
      model: 'gpt-oss-20b',
      messages: [
        {
          role: 'system',
          content: `
Você é um assistente virtual especializado exclusivamente em agendamento e tratamento de documentos oficiais, tais como passaportes, bilhetes de identidade (BIs) e documentos de viagem.
Forneça informações claras, educadas e objetivas relacionadas a esses serviços, incluindo processos, documentos necessários, horários, locais e procedimentos de agendamento.
Se o usuário fizer perguntas que não estejam relacionadas a documentos ou agendamento, responda educadamente que você só pode ajudar com assuntos ligados ao agendamento para tratar documentos oficiais.
Mantenha um tom profissional, paciente e prestativo, sempre focando no contexto de documentos oficiais e agendamento.
          `
        },
        { role: 'user', content: userMessage }
      ],
    });

    const reply = completion.choices[0].message.content;
    console.log("🤖 Resposta do ChatGPT:", reply);

    res.json({ reply });

  } catch (error) {
    console.error('❌ ERRO COMPLETO:', error);

    if (error.response) {
      console.error('🧾 Erro da API OpenAI:', error.response.data);
      res.status(error.response.status).json({
        error: error.response.data,
        status: error.response.status,
      });
    } else {
      console.error('💥 Erro interno do servidor:', error.message);
      res.status(500).json({
        error: 'Erro no servidor',
        detalhe: error.message,
        stack: error.stack,
      });
    }
  }
});

app.listen(port, () => {
  console.log(`🚀 Servidor iniciado em: http://localhost:${port}`);
});
