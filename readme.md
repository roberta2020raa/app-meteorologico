# App Meteorológico

![Versão 1.0.0](https://img.shields.io/badge/vers%C3%A3o-1.0.0-2563eb)
![18 cenários meteorológicos](https://img.shields.io/badge/cen%C3%A1rios-18-0f766e)

Consulte o clima atual de uma cidade em uma interface em português do Brasil. A aplicação reúne temperatura, umidade, condição meteorológica e horário local em um painel. A paisagem muda de acordo com o clima e o período do dia, e um personagem animado troca de roupa conforme as condições da consulta.

![Painel do App Meteorológico com neve e 0 °C em Novosibirsk, sobre uma paisagem noturna à beira de um lago](public/assets/og-image.png)

## O problema que o aplicativo resolve

Uma busca por clima atual pode entregar dados separados, como temperatura, umidade e descrição da condição. O App Meteorológico reúne esses dados em uma única consulta por nome de cidade. O painel mostra as informações textuais, enquanto a paisagem, o ícone e o personagem ajudam a identificar rapidamente a condição e o período local.

## Funcionalidades

- Busca por cidade, com normalização de espaços extras e preservação de acentos.
- Painel com temperatura em Celsius, umidade, nome retornado pela OpenWeather, descrição da condição, horário local e temperaturas mínima e máxima da consulta.
- **18 cenários dedicados**, com nove condições em versões diurna e noturna.
- **Personagem animado** que caminha, para e reinicia a caminhada a cada nova consulta válida, inclusive para a mesma cidade.
- - **Vestimenta dinâmica** com prioridade para temperaturas iguais ou inferiores a −10 °C, seguidas pelas condições de precipitação, temperaturas abaixo de 15 °C e regras específicas por condição e período do dia.
- Ícones meteorológicos em SVG, incluindo floco de neve, e mensagens para busca vazia, cidade inexistente e falha na consulta.
- Preservação da última consulta válida em caso de erro.
- Favicon e metadados Open Graph e Twitter/X Cards configurados para desenvolvimento.

## Tecnologias e versões

| Tecnologia                              | Versão ou configuração verificada                              |
| --------------------------------------- | -------------------------------------------------------------- |
| HTML, CSS e JavaScript                  | HTML com módulos ES, CSS responsivo e Web APIs do navegador    |
| Node.js e npm                           | Node.js **24.19.0** e npm **11.17.0** no ambiente de validação |
| Express                                 | **5.2.1**                                                      |
| CORS                                    | **2.8.6**                                                      |
| Reinício do Back-End em desenvolvimento | Modo nativo `node --watch` do Node.js                          |
| Font Awesome                            | **7.3.0**, referenciado no HTML                                |
| Ubuntu                                  | Fonte referenciada via Google Fonts, sem versão fixada no HTML |
| OpenWeather                             | Current Weather Data, endpoint `/data/2.5/weather`             |

As versões das dependências npm são as resolvidas no `package-lock.json`.

## Arquitetura

1. **Interface.** `public/index.js` coordena a busca, atualiza o painel e ignora respostas atrasadas de consultas anteriores. `public/api.js` chama a API local. `public/visual.js` seleciona a paisagem e a roupa. `public/style.css` define o layout, os fundos e as animações.
2. **API local.** `backend/server.js` carrega a configuração, inicia o Express na porta configurada (padrão `3000`) e configura o CORS. `backend/clima.js` valida e normaliza o parâmetro `cidade` e monta a resposta.
3. **Serviços.** `openWeatherService.js` consulta a OpenWeather com a chave do servidor. `interpretarClimaService.js` interpreta a condição e determina o período diurno ou noturno.
4. **Servidor estático.** `scripts/serve-frontend.js` usa uma instância Express dedicada ao desenvolvimento local. Serve somente `public/` em `127.0.0.1:5500`. O Back-End e as credenciais ficam fora da raiz pública. A URL pública da API é configurada em `public/index.html`.

### Estrutura de pastas

```text
app-meteorologico/
├── backend/
│   ├── clima.js
│   ├── server.js
│   ├── middleware/
│   │   └── limitarConsultasClima.js
│   └── services/
│       ├── interpretarClimaService.js
│       └── openWeatherService.js
├── public/
│   ├── api.js
│   ├── index.html
│   ├── index.js
│   ├── style.css
│   ├── visual.js
│   └── assets/
│       ├── dia/           # Nove fundos diurnos
│       ├── noite/         # Nove fundos noturnos
│       ├── menino/        # Seis sprites do personagem
│       ├── favicon.svg
│       └── og-image.png
├── scripts/
│   └── serve-frontend.js
├── test/
│   └── visual.test.js
├── .vscode/
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
├── package-lock.json
└── readme.md
```

## Cenários, animação e vestimentas

| Condição      | Fundo diurno            | Fundo noturno             |
| ------------- | ----------------------- | ------------------------- |
| Céu limpo     | `ceu-limpo-dia.png`     | `ceu-limpo-noite.png`     |
| Poucas nuvens | `poucas-nuvens-dia.png` | `poucas-nuvens-noite.png` |
| Nublado       | `nublado-dia.png`       | `nublado-noite.png`       |
| Muito nublado | `muito-nublado-dia.png` | `muito-nublado-noite.png` |
| Chuva         | `chuva-dia.png`         | `chuva-noite.png`         |
| Garoa         | `garoa-dia.png`         | `garoa-noite.png`         |
| Tempestade    | `tempestade-dia.png`    | `tempestade-noite.png`    |
| Névoa         | `nevoa-dia.png`         | `nevoa-noite.png`         |
| Neve          | `neve-dia.png`          | `neve-noite.png`          |

O aplicativo considera diurna uma observação registrada a partir do nascer do sol e antes do pôr do sol. A cada resultado válido, o Front-End remove a classe do cenário anterior e aplica o fundo correspondente. A animação de caminhada dura seis segundos, com um ciclo de passos de 1,2 segundo. Ao fim da caminhada, o personagem entra no estado parado.

### Ordem de prioridade da roupa

| Prioridade | Condição                                                                            | Roupa aplicada   |
| ---------- | ----------------------------------------------------------------------------------- | ---------------- |
| 1          | Temperatura igual ou inferior a −10 °C, independentemente da condição meteorológica | `meninoNeve`     |
| 2          | Neve, em qualquer temperatura ou período                                            | `meninoNeve`     |
| 3          | Chuva, garoa ou tempestade, acima de −10 °C                                         | `meninoAzul`     |
| 4          | Demais condições acima de −10 °C e abaixo de 15 °C                                  | `meninoFrio`     |
| 5          | Ensolarado ou Poucas nuvens de dia, a partir de 15 °C                               | `meninoAmarelo`  |
| 5          | Nublado, Muito nublado ou Névoa de dia, a partir de 15 °C                           | `meninoVerde`    |
| 5          | Muito nublado à noite, a partir de 15 °C                                            | `meninoVerde`    |
| 6          | Demais condições noturnas sem precipitação, a partir de 15 °C                       | `meninoVermelho` |

## Integração com a OpenWeather

A consulta é feita pelo Back-End a `https://api.openweathermap.org/data/2.5/weather`. O serviço envia a cidade em `q`, a chave em `appid`, `units=metric` para Celsius e `lang=pt_br` para a descrição em português. A chave é lida no servidor.

O código `800` produz `Ensolarado` ou `Noite` conforme o período. Os códigos `801`, `802` e `803–804` produzem, respectivamente, `Poucas nuvens`, `Nublado` e `Muito nublado`. `Mist` e `Fog`, incluindo o código `741`, são exibidos como `Névoa`. A descrição retornada pela OpenWeather segue no campo `descricao`.

## API local

### GET /clima

O parâmetro obrigatório `cidade` recebe um único texto. A API remove espaços nas extremidades e reduz sequências de espaços em branco, inclusive tabulações, a um espaço. Acentos e pontuação válida são preservados.

```bash
curl -i -G "http://localhost:3000/clima" --data-urlencode "cidade=São Paulo"
curl -i -G "http://localhost:3000/clima" --data-urlencode "cidade=  Rio    de   Janeiro  "
```

No PowerShell, use `curl.exe` no lugar de `curl`.

Exemplo ilustrativo de resposta `200 OK`. Os valores variam conforme a consulta.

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

`timezone` é o deslocamento local em segundos em relação ao UTC. O Front-End usa esse valor para exibir o horário local no momento da consulta. As temperaturas mínima e máxima são as retornadas pela OpenWeather para as condições atuais.

| HTTP  | Quando ocorre                                                                      | Corpo                                                                  |
| ----- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `200` | Consulta aceita                                                                    | Objeto de dados meteorológicos                                         |
| `400` | Parâmetro ausente, repetido ou de tipo inválido                                    | `"Valor invalido!"`                                                    |
| `400` | Cidade vazia após normalização                                                     | `{"erro":"Cidade não informada"}`                                      |
| `404` | Cidade não encontrada pela OpenWeather                                             | `{"erro":"Cidade não encontrada"}`                                     |
| `502` | Falha de conexão ou outra falha da OpenWeather, incluindo rejeição de autenticação | `{"erro":"Não foi possível consultar o clima"}`                        |
| `429` | Limite de consultas excedido                                                       | `{"erro":"Limite de consultas atingido. Tente novamente mais tarde."}` |
| `504` | Tempo limite da consulta à OpenWeather excedido                                    | `{"erro":"Não foi possível consultar o clima"}`                        |

O retorno HTTP 429 inclui o cabeçalho `Retry-After`,
que informa quantos segundos o cliente deve aguardar
antes de realizar uma nova tentativa.

## Instalação e execução local

### Pré-requisitos

- Git, Node.js **24** e npm. A combinação usada nos testes foi Node.js **24.19.0** com npm **11.17.0**.
- Navegador com suporte a módulos ES e acesso à internet para consultar a OpenWeather.
- Uma chave da OpenWeather habilitada para consultar o clima atual. [Painel de chaves da OpenWeather](https://home.openweathermap.org/api_keys)
- Portas locais `3000` e `5500` disponíveis.

### Instalar e configurar

Execute na raiz do projeto em PowerShell. Se já tiver um `.env`, mantenha-o e confira as variáveis abaixo.

```powershell
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

No `.env` da raiz, substitua `sua_chave_aqui` pela chave habilitada no [painel da OpenWeather](https://home.openweathermap.org/api_keys).

```dotenv
OPENWEATHER_API_KEY=sua_chave_aqui
ALLOWED_ORIGINS=http://127.0.0.1:5500
# PORT=3001
```

`ALLOWED_ORIGINS` recebe as origens do **Front-End**, separadas por vírgulas. Uma origem contém protocolo HTTP ou HTTPS, hostname e porta quando aplicável. Use o formato exibido pelo navegador, sem caminho, barra final, parâmetros ou fragmento. Exemplo com duas origens: `http://127.0.0.1:5500,https://app.example.com`. O `.env` é ignorado pelo Git. `PORT` é opcional. Quando ausente, a API usa `3000`. Se informada, deve ser um inteiro de 1 a 65535.

### Iniciar na porta padrão

Mantenha `PORT` comentada no `.env`. Em um terminal PowerShell na raiz, execute:

```powershell
Remove-Item Env:PORT -ErrorAction SilentlyContinue
npm.cmd start
```

Em outro terminal na raiz, execute:

```powershell
npm.cmd run start:frontend
```

Abra [http://127.0.0.1:5500/](http://127.0.0.1:5500/) e busque uma cidade. O navegador usa o valor público abaixo, já presente em `public/index.html` antes do módulo da aplicação:

```html
<meta name="api-base-url" content="http://127.0.0.1:3000" />
```

A tag informa o endereço do **Back-End**, enquanto `ALLOWED_ORIGINS` recebe o endereço do **Front-End**. Para reiniciar o Back-End automaticamente durante a edição, use `npm.cmd run dev` em lugar de `npm.cmd start`.

### Testar em uma porta alternativa

Encerre sua instância anterior da API com Ctrl+C. No terminal do Back-End, defina a porta para o processo iniciado a seguir:

```powershell
$env:PORT = '3001'
npm.cmd start
```

Altere o `content` da tag `api-base-url` para `http://127.0.0.1:3001` e recarregue a página na porta `5500`. A origem permitida continua sendo `http://127.0.0.1:5500`. Ao voltar ao padrão, restaure a tag, comente `PORT` no `.env` e use os comandos da porta padrão.

A URL da API aceita uma origem HTTP ou HTTPS, com ou sem barra final. Um valor explícito vazio ou inválido interrompe a consulta e a interface exibe a mensagem de erro. Se a tag estiver ausente, a consulta usa `/clima` na própria origem da página. Esse fallback serve para uma publicação em que página e API compartilham a origem. Os dois servidores locais atuais usam origens distintas e exigem a tag.

### Configurar HostGator e Render

Os domínios abaixo são ilustrativos. Substitua-os pelos endereços efetivos ao preparar a publicação.

- Na HostGator, publique todos os arquivos de `public/`. Em `index.html`, defina o `content` de `api-base-url` como a origem HTTPS pública do Back-End no Render, por exemplo `https://api.example.com`.
- No Render, use `npm start` e configure `OPENWEATHER_API_KEY` e `ALLOWED_ORIGINS` no ambiente do serviço. Em `ALLOWED_ORIGINS`, informe a origem HTTPS do Front-End, como `https://app.example.com`. O servidor lê a variável `PORT` fornecida pela plataforma e escuta em `0.0.0.0`.
- Mantenha a chave e o `.env` fora dos arquivos publicados. A origem da API é o único valor de configuração que a página precisa expor.

### Revisão dos recursos estáticos

Antes de republicar mudanças no CSS ou JavaScript do front-end, escolha um novo identificador de revisão. Atualize o parâmetro `v` nas referências ao CSS e ao módulo principal em `public/index.html` e nos imports locais em `public/index.js`. Use o mesmo valor nas quatro URLs e publique os arquivos de `public/` juntos. A revisão atual é `1.0.1` e pode ser atualizada independentemente da versão do `package.json`.

### Tratamento de erros

A interface apresenta mensagens diferentes para campo vazio, cidade inexistente e falha de consulta. O último resultado válido permanece no painel. Se a busca falhar, confira se a API está em execução, se a página foi aberta pela origem permitida e se a chave está ativa. Após editar o `.env`, reinicie a API para carregar a configuração.

### Limite de consultas

`GET /clima` aceita até 10 requisições por IP em uma janela de 60 segundos iniciada na primeira requisição. O limite permite buscas consecutivas e reduz chamadas repetidas à OpenWeather. Depois de 10 requisições na mesma janela, a API responde com `429`, corpo JSON com o campo `erro` e `Retry-After` em segundos. A requisição bloqueada não chega à OpenWeather. O contador fica em memória por processo e reinicia com ele.

Localmente, o Express identifica o cliente pelo IP da conexão (`req.ip` com a configuração padrão de `trust proxy`). Em uma implantação de teste no Render, confirme a cadeia de proxies e como ela trata cabeçalhos encaminhados antes de configurar a confiança no Express. Depois, valide com duas redes de origem distintas e confirme que cada uma recebe sua própria cota e que valores encaminhados pelo cliente não determinam a identidade. Até essa homologação, a API pode contar clientes encaminhados pelo mesmo proxy em uma única cota.

## Responsividade e acessibilidade

O CSS usa dimensões fluidas e uma regra responsiva até `48rem`. Em telas estreitas, o cartão se ajusta à largura disponível, os controles de busca têm altura mínima de 44 px e o personagem para mais perto do centro da cena.

A página declara `lang="pt-BR"`. O painel apresenta a condição em texto junto dos ícones SVG decorativos, que têm `aria-hidden="true"` e `focusable="false"`. As mensagens de erro usam uma região `aria-live="polite"`. O campo usa placeholder e o botão de busca tem apenas o ícone. A conformidade com WCAG ainda não foi avaliada.

## Testes realizados

A validação da V1 usou consultas reais, respostas controladas e verificações no Chrome. O manifesto atual não define um script `npm test`.

| Verificação                          | Resultado registrado                                                                                                                                                                            |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Consulta real e normalização         | `São   Paulo` foi normalizado para `São Paulo` e retornou HTTP 200 em consulta real.                                                                                                            |
| Validação e falhas externas          | Campo vazio retornou 400 e cidade desconhecida retornou 404. Falhas externas controladas retornaram 502, com preservação do último resultado no painel.                                         |
| Cenários, sprites, roupas e animação | Os 18 cenários e seis sprites retornaram HTTP 200. Foram verificadas as transições, a prioridade das roupas e a caminhada, parada e repetição.                                                  |
| Desktop e mobile                     | Chrome em 1440 × 900 e emulação de 375 × 812. Painel e controles visíveis, sem rolagem horizontal nos casos testados.                                                                           |
| Regressões da V1                     | **277/277** aprovadas na reexecução do favicon. A contagem inclui 193 da suíte principal, 14 de Mist/Fog, 10 do ícone de neve, 12 de transição de cor e 48 da prévia offline.                   |
| Normalização da cidade               | **17/17** testes controlados aprovados e reexecutados com a correção do favicon.                                                                                                                |
| Proteção local                       | A chave ficou fora do Git e dos arquivos públicos localmente verificados. Os caminhos privados testados retornaram HTTP 403 ou 404.                                                             |
| Favicon e compartilhamento           | Favicon SVG e imagem Open Graph retornaram HTTP 200. O Chrome gerou o favicon em 16 e 32 px. O PNG de compartilhamento mede 1200 × 630 px e as 17 meta tags foram verificadas sem duplicidades. |

### Testes automatizados das regras visuais

Os testes utilizam o módulo nativo `node:test` do Node.js,
sem dependências adicionais.

A suíte contempla 50 testes automatizados, sendo 25 para
cenários diurnos e 25 para cenários noturnos.

Também contempla a regra de vestimenta de neve para
temperaturas iguais ou inferiores a −10 °C.

Resultado: 50/50 testes aprovados, sem falhas.

Para executar a suíte:

```bash
node --test test/visual.test.js
```

### Auditoria final de segurança

Em 28/11/2026, foram realizadas as auditorias finais
das dependências e os testes de regressão da V1.

| Verificação                   | Resultado                     |
| ----------------------------- | ----------------------------- |
| npm audit                     | 0 vulnerabilidades conhecidas |
| npm audit --omit=dev          | 0 vulnerabilidades conhecidas |
| Regressões funcionais         | 294/294 aprovadas             |
| Cenários meteorológicos       | 18/18 aprovados               |
| Proteção de caminhos privados | 15/15 bloqueados              |

O Nodemon e o Live Server foram removidos, reduzindo
a quantidade de dependências externas do projeto.

## Concluído e etapas futuras

- **Concluído na V1 local:** consulta meteorológica, 18 cenários, personagem animado, regras dinâmicas de vestimenta, ícones, mensagens de erro e favicon.
- **Concluído para desenvolvimento:** Open Graph e Twitter/X Cards com a imagem aprovada.
- **Planejado:** configuração de Docker e preparação da publicação em Render e HostGator. Quando houver domínio de produção, preencher `og:url` com a URL canônica HTTPS, configurar as URLs absolutas de `og:image` e `twitter:image` e validar o compartilhamento público.

## Contribuição

1. Abra uma issue com a proposta ou os passos para reproduzir o problema. Inclua o comportamento esperado, o observado e a resolução da tela quando for relevante. [Issues do projeto](https://github.com/roberta2020raa/app-meteorologico/issues)
2. Faça um fork, clone sua cópia e crie uma branch para a mudança com `git switch -c melhoria/nome-da-alteracao`.
3. Execute a aplicação localmente. Confira uma cidade válida, uma inexistente e uma busca vazia. Para alterações visuais, confira desktop e mobile. Preserve os arquivos de credencial fora da contribuição.
4. Envie a branch ao seu fork e abra um pull request para `master`. Descreva a mudança, os testes executados e eventuais limitações. [Pull requests do projeto](https://github.com/roberta2020raa/app-meteorologico/pulls)

## Autoria e licença

O manifesto identifica `roberta2020raa` como autora. [Perfil no GitHub](https://github.com/roberta2020raa)

Este projeto está licenciado sob a licença **MIT**.
Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.
