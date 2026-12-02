export function interpretarClima(dadosClima) {
    const { id: codigoClima, main: condicaoClima } = dadosClima.weather[0];
    const horarioAtualClima = dadosClima.dt;
    const nascerDoSol = dadosClima.sys.sunrise;
    const porDoSol = dadosClima.sys.sunset;
    const ehDia = (horarioAtualClima >= nascerDoSol && horarioAtualClima < porDoSol);
    const ehNoite = (horarioAtualClima < nascerDoSol || horarioAtualClima >= porDoSol);

    if (codigoClima === 800 && (ehDia || ehNoite)) {
        return { condicaoTraduzida: ehDia ? "Ensolarado" : "Noite", ehDia };
    }
    if (codigoClima === 801) {
        return { condicaoTraduzida: "Poucas nuvens", ehDia };
    }
    if (codigoClima === 802) {
        return { condicaoTraduzida: "Nublado", ehDia };
    }
    if (codigoClima === 803 || codigoClima === 804) {
        return { condicaoTraduzida: "Muito nublado", ehDia };
    }

    if (codigoClima === 741 || condicaoClima === "Fog" || condicaoClima === "Mist") {
        return { condicaoTraduzida: "Névoa", ehDia };
    }

    let condicaoTraduzida = condicaoClima;
    if (condicaoClima === "Rain") {
        condicaoTraduzida = "Chuva"
    }
    if (condicaoClima === "Thunderstorm") {
        condicaoTraduzida = "Tempestade";
    }
    if (condicaoClima === "Drizzle") {
        condicaoTraduzida = "Garoa";
    }
    if (condicaoClima === "Clouds") {
        condicaoTraduzida = "Nublado"
    }
    if (condicaoClima === "Snow") {
        condicaoTraduzida = "Neve"
    }
    if (condicaoClima === "Clear" && ehDia) {
        condicaoTraduzida = "Ensolarado"
    }
    if (condicaoClima === "Clear" && ehNoite) {
        condicaoTraduzida = "Noite"
    }
    
    return{condicaoTraduzida,ehDia};
}
