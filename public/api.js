function resolverOrigemApi() {
    const configuracao = document.querySelector('meta[name="api-base-url"]');
    if (!configuracao) return window.location.origin;

    const endereco = configuracao.content.trim();
    if (/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(endereco)) {
        try {
            return new URL(endereco).origin;
        } catch {
            // O diagnóstico abaixo omite o valor configurado.
        }
    }
    throw new Error("Endereço da API inválido.");
}

export async function buscarClima(cidade) {
    const url = `${resolverOrigemApi()}/clima?cidade=${encodeURIComponent(cidade)}`;
    const resposta = await fetch(url);
    if(resposta.ok === false){
        const error = new Error("Erro ao consultar o clima");
        error.status = resposta.status;
        throw error;
    }
    const dados = await resposta.json();
    return dados;
}
