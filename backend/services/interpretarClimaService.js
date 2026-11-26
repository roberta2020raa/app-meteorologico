export function interpretarClima(dadosClima) {
    const condicaoClima = dadosClima.weather[0].main;
    const horarioAtualClima = dadosClima.dt;
    const nascerDoSol = dadosClima.sys.sunrise;
    const porDoSol = dadosClima.sys.sunset;
    const ehDia = (horarioAtualClima >= nascerDoSol && horarioAtualClima < porDoSol);
    const ehNoite = (horarioAtualClima < nascerDoSol || horarioAtualClima >= porDoSol);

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
    if (condicaoClima === "Mist") {
        condicaoTraduzida = "Névoa";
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
