# App Meteorológico

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

Aplicação web em português do Brasil para consultar o clima atual por cidade. As condições meteorológicas mudam a paisagem, o ícone e a vestimenta de um personagem animado.

**[Acessar o App Meteorológico em produção](https://app-meteorologico.vercel.app/)**

![Painel com neve leve e −3 °C em Oslo, com um personagem agasalhado à beira de um lago](docs/screenshots/04-neve.png)

*Oslo, −3 °C, neve leve. Captura da aplicação publicada com dados simulados.*

## Sobre o projeto

O App Meteorológico reúne temperatura, umidade, condição, mínima, máxima e horário local em um painel. A interface estática consome uma API REST própria, que consulta a OpenWeather e interpreta os dados meteorológicos. A versão 1.0.0 está em produção, com o Front-End na Vercel e o Back-End no Render. A publicação anterior na HostGator continua ativa.

## Funcionalidades

- Busca por cidade com normalização de espaços e preservação de acentos.
- Temperaturas em Celsius e horário local calculado a partir do deslocamento UTC retornado pela API. A mínima e a máxima são as da consulta de condições atuais.
- **18 cenários**, com fundos diurnos e noturnos para céu limpo, poucas nuvens, nublado, muito nublado, chuva, garoa, tempestade, névoa e neve. O período é determinado pelo horário da observação em relação ao nascer e ao pôr do sol.
- **Personagem animado** que caminha por seis segundos, para e volta a caminhar após cada consulta válida. A roupa prioriza neve ou frio extremo (até −10 °C), depois outras condições de precipitação, frio abaixo de 15 °C e regras de condição e período.
- Ícones meteorológicos em SVG, layout responsivo e mensagens para campo vazio, cidade inexistente e falha na consulta.
- Favicon e metadados de compartilhamento Open Graph e Twitter/X publicados.

## Galeria

| Dia ensolarado | Noite | Chuva |
| --- | --- | --- |
| ![Guarulhos a 28 °C, céu limpo e personagem com roupa leve](docs/screenshots/01-dia-ensolarado.png) | ![São Paulo a 21 °C, ícone de lua e personagem diante de um lago à noite](docs/screenshots/02-noite.png) | ![Curitiba a 19 °C, chuva moderada e personagem com capa e guarda-chuva](docs/screenshots/03-chuva.png) |
| Guarulhos · dados simulados | São Paulo · dados simulados | Curitiba · dados simulados |

### Versão mobile

<img src="docs/screenshots/05-mobile.png" width="390" alt="Interface mobile com o clima de Guarulhos a 19 °C, campo de busca e personagem visível abaixo do painel">

*Consulta real de Guarulhos em 390 × 844. O painel e os controles cabem na largura da tela, com campo e botão de aproximadamente 44 px de altura.*

## Tecnologias

| Camada | Implementação |
| --- | --- |
| Front-End | HTML, CSS responsivo e JavaScript com módulos ES e Fetch API. Ícones SVG, Font Awesome 7.3.0 e fonte Ubuntu via Google Fonts. |
| Back-End | Node.js 24, Express 5.2.1 e middleware `cors` 2.8.6. |
| Dados | OpenWeather Current Weather Data (`/data/2.5/weather`), com unidades métricas e descrição em português. |
| Infraestrutura | Vercel para os arquivos estáticos de `public/` e Render para a API. Docker para empacotar o Back-End. |
| Testes | `node:test` para as regras visuais. Playwright com Chrome foi usado na homologação em navegador. |

As versões de Express e `cors` correspondem às resolvidas no arquivo de lock. O ambiente local de validação usa Node.js 24.19.0 e npm 11.17.0.

## Arquitetura

```mermaid
flowchart LR
  Browser["Navegador"]
  Vercel["Vercel · Front-End estático"]
  Render["Render · API Node.js / Express"]
  Weather["OpenWeather · condições atuais"]
  Browser -->|"HTTPS · HTML, CSS, JS e assets"| Vercel
  Browser -->|"HTTPS · GET /clima?cidade=..."| Render
  Render -->|"HTTPS · consulta com chave do servidor"| Weather
```

1. [public/index.js](public/index.js) coordena a busca, ignora respostas atrasadas de consultas anteriores e atualiza o painel. [public/api.js](public/api.js) lê a origem da API na meta tag `api-base-url` e envia a cidade.
2. [backend/clima.js](backend/clima.js) valida e normaliza a entrada, consulta a OpenWeather e devolve os dados usados pela interface. O serviço meteorológico determina a condição e se a observação é diurna ou noturna.
3. [public/visual.js](public/visual.js) aplica as classes de fundo e vestimenta. [public/style.css](public/style.css) define o layout e as animações.

A API de produção está em `https://app-meteorologico-api.onrender.com`. O servidor estático local serve apenas `public/` em `127.0.0.1:5500`.

<details>
<summary>Contrato da API e manutenção dos recursos estáticos</summary>

`GET /clima` recebe um único parâmetro `cidade`. Exemplo de consulta local no PowerShell:

```powershell
curl.exe -i -G "http://127.0.0.1:3000/clima" --data-urlencode "cidade=São Paulo"
```

Exemplo ilustrativo de resposta HTTP `200`:

```json
{
  "cidade": "São Paulo",
  "temperatura": 21.4,
  "umidade": 72,
  "condição": "Poucas nuvens",
  "ehDia": true,
  "timezone": -10800,
  "descricao": "algumas nuvens",
  "temperaturaMinima": 20.1,
  "temperaturaMaxima": 22.8
}
```

O campo `timezone` indica o deslocamento em segundos em relação ao UTC. A API responde com `400` para uma entrada inválida, `404` para cidade não encontrada, `429` quando o limite de consultas é atingido, `502` para falha da OpenWeather e `504` quando a consulta externa excede o prazo.

A meta tag `api-base-url` aceita uma origem HTTP ou HTTPS com barra final opcional. Sem a tag, o Front-End consulta `/clima` na origem da própria página. Um valor explícito inválido gera a mensagem de falha.

Ao publicar mudanças no CSS ou JavaScript, mantenha o mesmo parâmetro de revisão nas referências ao CSS e ao módulo principal em `public/index.html` e nos dois imports locais em `public/index.js`. A revisão atual dos recursos é `1.0.1`.

</details>

## Segurança e tratamento de erros

- **Credenciais no servidor.** A chave da OpenWeather é lida do ambiente do Back-End. O arquivo `.env` fica fora do Git e da raiz pública.
- **CORS com lista de origens.** O Express compara a origem do navegador com os valores configurados em `ALLOWED_ORIGINS`. A comunicação em produção usa HTTPS.
- **Limite de consultas.** A rota aceita até 10 consultas por `req.ip` em uma janela de 60 segundos, com contador em memória por processo. Ao atingir o limite, devolve `429` e `Retry-After` sem chamar a OpenWeather. O Express usa a configuração padrão de `trust proxy`, então clientes atrás de um mesmo proxy podem compartilhar a cota.
- **Falhas previsíveis.** A consulta externa tem prazo de cinco segundos. A interface anuncia erros em uma região `aria-live` e preserva o último resultado válido. Os ícones decorativos acompanham a descrição textual. A conformidade com WCAG ainda não foi avaliada.

![Busca de cidade inexistente com mensagem de erro abaixo do campo e último resultado válido de Guarulhos preservado](docs/screenshots/06-tratamento-erro.png)

*Resposta real HTTP 404 após uma busca válida. A mensagem explica como corrigir a entrada e o painel mantém o clima de Guarulhos.*

## Testes e homologação

| Verificação | Resultado |
| --- | --- |
| Regras visuais com `node:test` | **50/50 aprovados**, 25 cenários de teste diurnos e 25 noturnos. Inclui limites de temperatura para a escolha da roupa. |
| Homologação Vercel × Render | **15/15 casos aprovados**. Cobertura de recursos estáticos, buscas reais, cidade com acento, entradas inválidas, CORS, HostGator, exposição de arquivos e recuperação de falha simulada. |
| Responsividade no Chrome | **1440 × 900**, **390 × 844** e **320 × 642**. Controles acessíveis e sem rolagem horizontal nos tamanhos testados. |
| Compartilhamento | Tags sociais verificadas em produção e imagem PNG de **1200 × 630** acessível por HTTPS com HTTP 200. |

```bash
node --test test/visual.test.js
```

<details>
<summary>Registros históricos de validação da V1</summary>

Em 28/11/2026, os registros da V1 documentaram **294/294 verificações de regressão** (277 da suíte histórica, incluindo regressões meteorológicas e da interface, e 17 verificações específicas de normalização), **18/18 cenários** e **15/15 caminhos privados bloqueados**. Naquela data, as execuções de `npm audit` e `npm audit --omit=dev` registraram zero vulnerabilidades conhecidas. Esses resultados correspondem à auditoria daquela data.

</details>

## Estrutura de diretórios

```text
app-meteorologico/
├── backend/
│   ├── clima.js
│   ├── server.js
│   ├── middleware/
│   └── services/
├── docs/
│   └── screenshots/
├── public/
│   ├── index.html
│   ├── style.css
│   ├── index.js
│   ├── api.js
│   ├── visual.js
│   └── assets/
│       ├── dia/
│       ├── noite/
│       ├── menino/
│       ├── favicon.svg
│       └── og-image.png
├── scripts/
│   └── serve-frontend.js
├── test/
│   └── visual.test.js
├── .env.example
├── .dockerignore
├── Dockerfile
├── LICENSE
├── package.json
├── package-lock.json
└── readme.md
```

## Execução local

Use Git, Node.js 24, npm, um navegador com suporte a módulos ES, acesso à internet e uma [chave da OpenWeather](https://home.openweathermap.org/api_keys). Deixe as portas `3000` e `5500` livres.

1. Na raiz do projeto, instale as dependências e crie o `.env` somente se ele ainda não existir.

   ```powershell
   npm.cmd ci
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

2. Preencha o `.env` com a chave e a origem local do Front-End conforme a seção de variáveis de ambiente. Para testar o Back-End local, aponte temporariamente a meta tag `api-base-url` em `public/index.html` para `http://127.0.0.1:3000`. A cópia versionada aponta para o Render. Restaure esse valor antes de publicar.
3. Inicie a API com `npm.cmd start`. Para reiniciar a API automaticamente durante edições, use `npm.cmd run dev`.
4. Em outro terminal na raiz, execute `npm.cmd run start:frontend` e abra [http://127.0.0.1:5500/](http://127.0.0.1:5500/).

Em macOS ou Linux, use `npm` no lugar de `npm.cmd`. Se escolher outra porta para a API, ajuste `PORT` e `api-base-url` em conjunto. Um valor de `PORT` definido no ambiente do processo tem precedência sobre o valor no `.env`. Após editar o `.env`, reinicie a API para recarregar as variáveis.

## Execução com Docker

O [Dockerfile](Dockerfile) empacota o Back-End com Node.js 24, instala as dependências de produção e executa como usuário `node`. Com o `.env` configurado e `PORT` ausente ou igual a `3000`, execute na raiz:

```bash
docker build -t app-meteorologico-api .
docker run --rm --env-file .env -p 127.0.0.1:3000:3000 app-meteorologico-api
```

Sirva o Front-End à parte com `npm.cmd run start:frontend` e use a mesma configuração local de `api-base-url`. O Docker recebe o `.env` em tempo de execução.

## Variáveis de ambiente

| Variável | Uso | Exemplo local |
| --- | --- | --- |
| `OPENWEATHER_API_KEY` | Obrigatória. Chave lida exclusivamente pelo Back-End. | `sua_chave_aqui` |
| `ALLOWED_ORIGINS` | Obrigatória. Origens do Front-End separadas por vírgula, com protocolo e porta quando aplicável. Use a origem sem caminhos, barra final, parâmetros ou curingas. | `http://127.0.0.1:5500` |
| `PORT` | Opcional. Porta inteira de 1 a 65535. O padrão é `3000`. | `3000` |

Em produção, configure as variáveis do Back-End no Render. A meta tag `api-base-url` é uma configuração pública que informa ao navegador o endereço da API.

## Contribuição

Abra uma issue com os passos para reprodução, o resultado esperado e a resolução da tela quando relevante. Para propor uma alteração, trabalhe em uma branch do seu fork, execute os testes e descreva no pull request para `master` como a mudança foi verificada. [Issues do projeto](https://github.com/roberta2020raa/app-meteorologico/issues) · [Pull requests](https://github.com/roberta2020raa/app-meteorologico/pulls)

## Licença

Distribuído sob a licença [MIT](LICENSE).

## Autoria

Desenvolvido por **Roberta da Anunciação Alves**. [Perfil no GitHub](https://github.com/roberta2020raa)
