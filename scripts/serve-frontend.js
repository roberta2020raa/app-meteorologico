import { fileURLToPath } from "node:url";
import express from "express";

const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
const host = "127.0.0.1";
const port = 5500;
const app = express();
app.disable("x-powered-by");

app.use(express.static(publicDir, { dotfiles: "ignore" }));

app.listen(port, host, (error) => {
    if (error) {
        const message = error.code === "EADDRINUSE"
            ? `A porta ${port} já está ocupada. Libere a porta para iniciar o Front-End.`
            : `Falha ao iniciar o Front-End: ${error.message}`;
        console.error(message);
        process.exitCode = 1;
        return;
    }

    console.log(`Front-End disponível em http://${host}:${port}/`);
});
