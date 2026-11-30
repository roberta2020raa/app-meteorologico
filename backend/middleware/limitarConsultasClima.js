const LIMITE_CONSULTAS = 10;
const JANELA_MS = 60_000;
const janelasPorIp = new Map();

setInterval(() => {
    const agora = performance.now();
    for (const [ip, janela] of janelasPorIp) {
        if (janela.expiraEm <= agora) janelasPorIp.delete(ip);
    }
}, JANELA_MS).unref();

export function limitarConsultasClima(req, res, next) {
    // O Express também encaminha HEAD para rotas GET sem handler próprio.
    if (req.method !== "GET") return next();

    const ip = req.ip;
    const agora = performance.now();
    let janela = janelasPorIp.get(ip);
    if (!janela || janela.expiraEm <= agora) {
        janela = { consultas: 0, expiraEm: agora + JANELA_MS };
        janelasPorIp.set(ip, janela);
    }

    if (janela.consultas >= LIMITE_CONSULTAS) {
        const segundos = Math.ceil((janela.expiraEm - agora) / 1_000);
        res.set("Retry-After", String(segundos));
        return res.status(429).json({ erro: "Limite de consultas atingido. Tente novamente mais tarde." });
    }

    janela.consultas++;
    return next();
}
