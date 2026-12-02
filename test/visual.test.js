import assert from "node:assert/strict";
import { test } from "node:test";
import { interpretarClima } from "../backend/services/interpretarClimaService.js";
import { aplicarVisual } from "../public/visual.js";

const condicoes = {
    limpo: [800, "Clear", "ceu-limpo", "meninoAmarelo", "meninoVermelho"],
    poucas: [801, "Clouds", "poucas-nuvens", "meninoAmarelo", "meninoVermelho"],
    nublado: [802, "Clouds", "nublado", "meninoVerde", "meninoVermelho"],
    muito: [803, "Clouds", "muito-nublado", "meninoVerde", "meninoVerde"],
    encoberto: [804, "Clouds", "muito-nublado", "meninoVerde", "meninoVerde"],
    chuva: [500, "Rain", "chuva", "meninoAzul", "meninoAzul"],
    tempestade: [211, "Thunderstorm", "tempestade", "meninoAzul", "meninoAzul"],
    garoa: [300, "Drizzle", "garoa", "meninoAzul", "meninoAzul"],
    nevoa: [741, "Fog", "nevoa", "meninoVerde", "meninoVermelho"],
    neve: [600, "Snow", "neve", "meninoNeve", "meninoNeve"]
};

function elemento(...classes) {
    const tokens = new Set(classes);
    return {
        tokens,
        style: {},
        classList: {
            add: (...novas) => novas.forEach(token => tokens.add(token)),
            remove: (...antigas) => antigas.forEach(token => tokens.delete(token))
        }
    };
}

function testarVisual(nome, temperatura, roupaEsperada, ehDia) {
    const [id, main, cenario, roupaDia, roupaNoite] = condicoes[nome];
    const { condicaoTraduzida, ehDia: periodo } = interpretarClima({
        weather: [{ id, main }],
        dt: ehDia ? 200 : 300,
        sys: { sunrise: 100, sunset: 300 }
    });
    const outroPeriodo = ehDia ? "noite" : "dia";
    const body = elemento("neve-" + outroPeriodo);
    const menino = elemento("img-menino", "meninoVerde", "meninoNeve", "meninoCaminhando");
    const wrapper = elemento("wrapper");

    aplicarVisual(condicaoTraduzida, body, menino, wrapper, periodo, temperatura);

    assert.equal(periodo, ehDia);
    assert.deepEqual([...body.tokens], [cenario + (ehDia ? "-dia" : "-noite")]);
    assert.deepEqual([...menino.tokens], [
        "img-menino", "meninoCaminhando", roupaEsperada ?? (ehDia ? roupaDia : roupaNoite)
    ]);
    assert.equal(wrapper.style.color, nome === "limpo" && ehDia ? "black" : "");
}

const casos = [
    ["nublado", -20, "meninoNeve"],
    ["limpo", -10.1, "meninoNeve"],
    ["nublado", -10, "meninoNeve"],
    ["nublado", -9.9, "meninoFrio"],
    ["limpo", -5, "meninoFrio"],
    ["neve", 0, "meninoNeve"],
    ["neve", 5, "meninoNeve"],
    ["chuva", -12, "meninoNeve"],
    ["tempestade", -15, "meninoNeve"],
    ["garoa", -11, "meninoNeve"],
    ["limpo", 20],
    ["limpo", 14.9, "meninoFrio"],
    ["limpo", 15],
    ["chuva", -9.9],
    ["garoa", 0],
    ["tempestade", 0],
    ["neve", 20]
];

for (const ehDia of [true, false]) {
    const periodo = ehDia ? "dia" : "noite";
    for (const [nome, temperatura, roupa] of casos) {
        test(`${nome} a ${temperatura} °C de ${periodo}`, () => {
            testarVisual(nome, temperatura, roupa, ehDia);
        });
    }
    for (const nome of Object.keys(condicoes).filter(nome => nome !== "limpo" && nome !== "neve")) {
        test(`Regressão de ${nome} a 20 °C de ${periodo}`, () => {
            testarVisual(nome, 20, undefined, ehDia);
        });
    }
}
