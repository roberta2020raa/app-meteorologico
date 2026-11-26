export async function consultarOpenWeather(cidade) {
    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.search = new URLSearchParams({
        q: cidade,
        appid: process.env.OPENWEATHER_API_KEY.trim(),
        units: "metric",
        lang: "pt_br"
    });
    const resposta = await fetch(url);

    if(resposta.ok === false){
        const error = new Error("Erro ao consultar a OpenWeather");
        error.status = resposta.status;
        throw error;
    }
    const dados = await resposta.json();
    return dados;
}
