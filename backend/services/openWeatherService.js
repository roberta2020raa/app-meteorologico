const OPENWEATHER_TIMEOUT_MS = 5_000;

export class OpenWeatherTimeoutError extends Error {
    constructor() {
        super("A OpenWeather excedeu o prazo da consulta.");
    }
}

export async function consultarOpenWeather(cidade) {
    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.search = new URLSearchParams({
        q: cidade,
        appid: process.env.OPENWEATHER_API_KEY.trim(),
        units: "metric",
        lang: "pt_br"
    });
    const signal = AbortSignal.timeout(OPENWEATHER_TIMEOUT_MS);
    try {
        const resposta = await fetch(url, { signal });

        if (resposta.ok === false) {
            const error = new Error("Erro ao consultar a OpenWeather");
            error.status = resposta.status;
            throw error;
        }
        return await resposta.json();
    } catch (error) {
        if (signal.aborted) {
            throw new OpenWeatherTimeoutError();
        }
        throw error;
    }
}
