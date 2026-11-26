import { fileURLToPath } from "node:url";
import express from "express";
import { clima } from "./clima.js";
import cors from "cors";

try {
    process.loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch (error) {
    if (error.code !== "ENOENT") throw error;
}

if (!process.env.OPENWEATHER_API_KEY?.trim()) {
    console.error("Defina OPENWEATHER_API_KEY no ambiente ou no arquivo .env da raiz.");
    process.exit(1);
}

const app = express();
app.use(cors({origin:"http://127.0.0.1:5500"}));

const PORT = 3000;

app.get("/clima", clima);

app.listen(PORT, ()=>{
console.log(`Servidor rodando na porta ${PORT}`);
});
