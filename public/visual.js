const condicoesDeNuvens = ["Poucas nuvens", "Nublado", "Muito nublado"];

const roupasPorCondicao = new Map([
    ["Ensolarado", "meninoAmarelo"],
    ...condicoesDeNuvens.map(condicao => [condicao, "meninoVerde"]),
    ["Chuva", "meninoAzul"],
    ["Tempestade", "meninoAzul"],
    ["Garoa", "meninoAzul"],
    ["Névoa", "meninoVerde"],
    ["Noite", "meninoVermelho"],
    ["Neve", "meninoNeve"]
    
]);

const cenariosPorCondicao = new Map([
    ["Ensolarado", ["ceu-limpo-dia", "ceu-limpo-dia"]],
    ["Noite", ["ceu-limpo-noite", "ceu-limpo-noite"]],
    ["Poucas nuvens", ["poucas-nuvens-dia", "poucas-nuvens-noite"]],
    ["Nublado", ["nublado-dia", "nublado-noite"]],
    ["Muito nublado", ["muito-nublado-dia", "muito-nublado-noite"]],
    ["Chuva", ["chuva-dia", "chuva-noite"]],
    ["Garoa", ["garoa-dia", "garoa-noite"]],
    ["Tempestade", ["tempestade-dia", "tempestade-noite"]],
    ["Névoa", ["nevoa-dia", "nevoa-noite"]],
    ["Neve", ["neve-dia", "neve-noite"]]
]);

const classesDeCenario = new Set([...cenariosPorCondicao.values()].flat());

function aplicarCenario(condicao, body, wrapper, ehDia) {
    body.classList.remove(...classesDeCenario);
    wrapper.style.color = condicao === "Ensolarado" ? "black" : "";

    const cenarios = cenariosPorCondicao.get(condicao);
    if (!cenarios) return;

    if (condicao === "Ensolarado") {
        body.classList.add(cenarios[0]);
    } else if (condicao === "Noite") {
        body.classList.add(cenarios[1]);
    } else if (ehDia === true || ehDia === false) {
        body.classList.add(cenarios[ehDia ? 0 : 1]);
    }
}

export function aplicarVisual(condicao, body, menino, wrapper, ehDia, temperatura) {
    aplicarCenario(condicao, body, wrapper, ehDia);
    menino.classList.remove(...roupasPorCondicao.values(), "meninoFrio");

    let roupa = roupasPorCondicao.get(condicao);
    const temPrecipitacao = roupa === "meninoNeve" || roupa === "meninoAzul";
    if (Number.isFinite(temperatura) && temperatura <= -10) {
        roupa = "meninoNeve";
    } else if (!temPrecipitacao && Number.isFinite(temperatura)) {
        if (temperatura < 15) {
            roupa = "meninoFrio";
        } else if (ehDia === true && condicao === "Poucas nuvens") {
            roupa = "meninoAmarelo";
        } else if (ehDia === false && condicao === "Muito nublado") {
            roupa = "meninoVerde";
        } else if (ehDia === false) {
            roupa = "meninoVermelho";
        }
    }
    if (roupa) menino.classList.add(roupa);
}
