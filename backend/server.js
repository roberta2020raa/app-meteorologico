//01 — Importações
import { fileURLToPath } from 'node:url';
import express from 'express';
import { clima } from './clima.js';
import { limitarConsultasClima } from './middleware/limitarConsultasClima.js';
import cors from 'cors';

//02 — Carregamento das variáveis de ambiente
try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

//03 — Validação da chave OpenWeather
if (!process.env.OPENWEATHER_API_KEY?.trim()) {
  console.error('Defina OPENWEATHER_API_KEY no ambiente ou no arquivo .env da raiz.');
  process.exit(1);
}

//04 — Configuração e validação das origens permitidas (CORS)
const allowedOriginsRaw = process.env.ALLOWED_ORIGINS;

if (!allowedOriginsRaw) {
  console.error('ALLOWED_ORIGINS não configurada');
  process.exit(1);
}

const originEntries = allowedOriginsRaw.split(',').map((origin) => origin.trim());
const allowedOrigins = originEntries.filter((origin) => origin !== '');

if (allowedOrigins.length === 0) {
  console.error('Nenhuma origem permitida configurada');
  process.exit(1);
}

for (const [index, origin] of originEntries.entries()) {
  if (!origin) continue;

  const location = `ALLOWED_ORIGINS: entrada ${index + 1}`;
  let url;
  try {
    url = new URL(origin);
  } catch {
    console.error(`${location}: URL inválida.`);
    process.exit(1);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    console.error(`${location}: protocolo deve ser HTTP ou HTTPS.`);
    process.exit(1);
  }
  if (url.origin !== origin) {
    console.error(`${location}: use somente a origem, no formato retornado por URL.origin.`);
    process.exit(1);
  }
}

//05 — Inicialização do Express
const app = express();
app.disable('x-powered-by');

//06 — Middleware CORS
app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET'],
    allowedHeaders: [],
  }),
);

//07 — Rotas
app.head('/clima', (_req, res) => {
  res.set('Allow', 'GET, OPTIONS').status(405).end();
});
app.get('/clima', limitarConsultasClima, clima);

//08 — Configuração e validação da porta
const PORT = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error('Porta invalida');
  process.exit(1);
}

//09 — Inicialização do servidor
const server = app.listen(PORT, '0.0.0.0', (error) => {
  if (error) {
    const message =
      error.code === 'EADDRINUSE'
        ? `Não foi possível iniciar o servidor: a porta ${PORT} já está ocupada.`
        : `Não foi possível iniciar o servidor na porta ${PORT}.`;
    console.error(message);
    process.exitCode = 1;
    return;
  }

  console.log(`Servidor rodando na porta ${PORT}`);
});
//10 — Encerramento controlado do servidor
let isShuttingDown = false;

server.prependListener('request', (_req, res) => {
  res.once('finish', () => {
    if (isShuttingDown) {
      // Aguarda o Node concluir o processamento da resposta antes de fechar sockets ociosos.
      setImmediate(() => server.closeIdleConnections());
    }
  });
});

function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`Sinal recebido: ${signal}`);

  setTimeout(() => {
    console.error('Tempo limite de encerramento excedido.');
    process.exit(1);
  }, 8000).unref();

  server.close((error) => {
    if (error) {
      console.error('Não foi possível encerrar o servidor corretamente.');
      process.exitCode = 1;
      return;
    }

    console.log('Servidor encerrado com sucesso.');
    process.exitCode = 0;
  });
}
//11 — Tratamento dos sinais do sistema operacional
process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
process.on('SIGINT', () => {
  shutdown('SIGINT');
});
