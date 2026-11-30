#App Tempo V1

O App Tempo consulta o clima atual de uma cidade e apresenta os dados em uma interface em português do Brasil. O navegador consulta uma API local em Express, que usa a chave da OpenWeather no servidor.

## Funcionalidades

- Busca por nome da cidade, com temperatura em °C, umidade e descrição do tempo.
- Exibição do horário local da cidade no momento da consulta e das temperaturas mínima e máxima retornadas pela OpenWeather para as condições atuais.
- Cenários e ícones que variam conforme a condição meteorológica e o período do dia, com um personagem animado que troca de roupa conforme o clima.
- Mensagens na interface para busca vazia, cidade desconhecida e falha na consulta.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Interface | HTML, CSS e JavaScript com módulos ES. Usa Font Awesome 7.3.0 e a fonte Ubuntu. |
| API | Node.js, Express 5.2.1 e CORS 2.8.6. |
| Dados meteorológicos | API Current Weather Data da OpenWeather, com unidades métricas e descrição em português do Brasil. |
| Desenvolvimento | npm, modo `node --watch` e servidor estático local em Express. O servidor carrega o `.env` com a API nativa do Node.js. |

As versões das dependências npm acima são as registradas no `package-lock.json`.

## Pré-requisitos

- Git, Node.js 20.12 ou superior e npm. Prefira uma versão LTS suportada. O mínimo decorre do uso de [`process.loadEnvFile()`](https://nodejs.org/download/release/v20.17.0/docs/api/process.html#processloadenvfilepath).
- Navegador moderno.
- Acesso à internet e uma [chave da OpenWeather](https://home.openweathermap.org/api_keys) habilitada para consultar o clima atual.

## Instalação e execução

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

### Tratamento de erros

A interface apresenta mensagens diferentes para campo vazio, cidade inexistente e falha de consulta. O último resultado válido permanece no painel. Se a busca falhar, confira se a API está em execução, se a página foi aberta pela origem permitida e se a chave está ativa. Após editar o `.env`, reinicie a API para carregar a configuração.

### Limite de consultas

`GET /clima` aceita até 10 requisições por IP em uma janela de 60 segundos iniciada na primeira requisição. O limite permite buscas consecutivas e reduz chamadas repetidas à OpenWeather. Depois de 10 requisições na mesma janela, a API responde com `429`, corpo JSON com o campo `erro` e `Retry-After` em segundos. A requisição bloqueada não chega à OpenWeather. O contador fica em memória por processo e reinicia com ele.

Localmente, o Express identifica o cliente pelo IP da conexão (`req.ip` com a configuração padrão de `trust proxy`). Em uma implantação de teste no Render, confirme a cadeia de proxies e como ela trata cabeçalhos encaminhados antes de configurar a confiança no Express. Depois, valide com duas redes de origem distintas e confirme que cada uma recebe sua própria cota e que valores encaminhados pelo cliente não determinam a identidade. Até essa homologação, a API pode contar clientes encaminhados pelo mesmo proxy em uma única cota.

## Exemplos de uso

Na interface, digite **São Paulo** e clique na lupa. O cartão exibe o clima atual da cidade. Para testar o tratamento de erros, faça a busca com o campo vazio e depois com um nome de cidade inexistente.

### API local

`GET /clima?cidade=<nome>` recebe o nome da cidade no parâmetro obrigatório `cidade`. O exemplo usa o curl para codificar espaços na URL. No PowerShell, use `curl.exe` no lugar de `curl`.

```bash
curl -i -G "http://localhost:3000/clima" --data-urlencode "cidade=Rio de Janeiro"
```

Exemplo ilustrativo de resposta `200 OK`. Os valores variam a cada consulta.

```json
{
  "cidade": "Rio de Janeiro",
  "temperatura": 27.4,
  "umidade": 72,
  "condição": "Nublado",
  "ehDia": true,
  "timezone": -10800,
  "descricao": "nublado",
  "temperaturaMinima": 25.8,
  "temperaturaMaxima": 28.1
}
```

`timezone` é o deslocamento em segundos em relação ao UTC. `ehDia` indica se o horário dos dados meteorológicos está entre o nascer e o pôr do sol na cidade.

| Status | Quando ocorre | Corpo da resposta |
| --- | --- | --- |
| `400` | Parâmetro ausente ou recebido em formato diferente de texto | `"Valor invalido!"` |
| `400` | Parâmetro vazio ou composto apenas por espaços | `{"erro":"Cidade não informada"}` |
| `404` | Cidade não encontrada pela OpenWeather | `{"erro":"Cidade não encontrada"}` |
| `502` | Outra falha na consulta à OpenWeather | `{"erro":"Não foi possível consultar o clima"}` |

## Estrutura do projeto

```text
app-meteorologico/
├── public/                     # Raiz HTTP do servidor estático
│   ├── index.html
│   ├── style.css
│   ├── index.js
│   ├── api.js
│   ├── visual.js
│   └── assets/
│       ├── dia/
│       ├── noite/
│       └── menino/
├── backend/
│   ├── server.js               # Inicialização do Express e configuração de CORS
│   ├── clima.js                # Validação e resposta da rota /clima
│   └── services/
│       ├── interpretarClimaService.js
│       └── openWeatherService.js
├── scripts/
│   └── serve-frontend.js       # Servidor estático local em Express
├── .vscode/
│   └── settings.json
├── .env                        # Credencial local, ignorada pelo Git
├── .env.example
├── package.json
└── package-lock.json
```

## Capturas de tela

O repositório ainda não inclui capturas da interface. Os [cenários diurnos](public/assets/dia/) e [noturnos](public/assets/noite/) mostram as ilustrações usadas no aplicativo.

## Solução de problemas

| Sintoma | O que verificar |
| --- | --- |
| `process.loadEnvFile is not a function` | Confira a versão com `node --version`. Use Node.js 20.12 ou superior dentro de uma linha suportada. |
| `Defina OPENWEATHER_API_KEY` ao iniciar a API | Preencha a chave no `.env` da raiz ou no ambiente do processo. |
| `EADDRINUSE` | A porta `3000` está ocupada. Encerre o processo que a utiliza e inicie a API novamente. |
| O terminal consulta a API, mas o navegador acusa CORS | Abra a interface em `http://127.0.0.1:5500`. `localhost:5500` e outras portas são origens diferentes. |
| Conexão recusada ou falha ao buscar no navegador | Confira se a API está em execução na porta `3000` e repita a consulta com o exemplo de curl. |
| A API retorna `502` | Confira a conexão com a internet, o preenchimento de `OPENWEATHER_API_KEY` e se a chave está ativa. Reinicie a API após editar o `.env`. |
| A API retorna `404` com a mensagem de cidade não encontrada | Revise a grafia. Se houver cidades homônimas, tente incluir o código do país, como `São Paulo,BR`. |

## Como contribuir

1. Abra uma [issue](https://github.com/roberta2020raa/app-meteorologico/issues) com a proposta ou com os passos para reproduzir o erro. Inclua o resultado esperado e o observado.
2. Faça um fork, clone sua cópia e crie uma branch para a alteração, por exemplo `git switch -c melhoria/minha-alteracao`.
3. Instale as dependências e faça a validação manual. O projeto usa os scripts `start` e `dev` e ainda não define `npm test`. Confira uma consulta válida, uma busca vazia e uma cidade inexistente. Verifique a interface e os códigos HTTP correspondentes.
4. Faça o commit da alteração, envie a branch para seu fork e abra um pull request para `master`. Descreva o que mudou e como você verificou.

## Licença

O projeto é distribuído sob a [licença MIT](LICENSE).
