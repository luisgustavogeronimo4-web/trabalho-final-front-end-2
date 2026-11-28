const URL_API = "https://rickandmortyapi.com/api/character"; // URL base do endpoint de personagens

// Traduções dos valores porque a API envia em inglês
const STATUS_PT = {
  Alive: "Vivo", // Traduz Alive para Vivo
  Dead: "Morto", // Traduz Dead para Morto
  unknown: "Desconhecido" // Traduz unknown para Desconhecido
};

const ESPECIE_PT = {
  Human: "Humano", // Traduz Human para Humano
  Alien: "Alienígena", // Traduz Alien para Alienígena
  Humanoid: "Humanoide", // Traduz Humanoid para Humanoide
  Robot: "Robô", // Traduz Robot para Robô
  Animal: "Animal", // Traduz Animal para Animal
  Cronenberg: "Cronenberg", // Mantém Cronenberg
  "Mythological Creature": "Criatura mitológica", // Traduz criatura mitológica
  Poopybutthole: "Poopybutthole", // Mantém Poopybutthole
  Disease: "Doença", // Traduz Disease para Doença
  unknown: "Desconhecida" // Traduz unknown para Desconhecida
};

// Selecionando os elementos do HTML
const listaPersonagens = document.getElementById("listaPersonagens"); // Contêiner da grade de cards
const mensagem = document.getElementById("mensagem"); // Elemento de mensagens e erros
const paginacao = document.getElementById("paginacao"); // Contêiner dos links de paginação
const campoBusca = document.getElementById("campoBusca"); // Input de busca por nome
const filtroStatus = document.getElementById("filtroStatus"); // Select de filtro por status

// Lendo os parâmetros da URL
const parametros = new URLSearchParams(window.location.search); // Lê parâmetros da query string atual

const paginaAtual = Number(parametros.get("page")) || 1; // Página atual ou 1 por padrão
const nomeBusca = parametros.get("name") || ""; // Filtro de nome ou vazio
const statusBusca = parametros.get("status") || ""; // Filtro de status ou vazio

// Mantém os filtros preenchidos no formulário
campoBusca.value = nomeBusca; // Preenche campo de nome com valor da URL
filtroStatus.value = statusBusca; // Seleciona status correspondente da URL

// Traduz um valor usando um dos objetos acima; se não tiver tradução, devolve o valor original
function traduzir(tabela, valor) { // Busca tradução na tabela informada
  if (tabela[valor]) { // Verifica se existe chave correspondente
    return tabela[valor]; // Retorna tradução encontrada
  }
  return valor; // Retorna valor original caso não exista
}

// Monta a query string com a página e os filtros atuais de forma segura
function montarFiltros(pagina) { // Gera parâmetros de URL codificados
  const params = new URLSearchParams(); // Instancia construtor de parâmetros
  params.set("page", pagina); // Define número da página
  if (nomeBusca) { // Adiciona nome apenas se estiver preenchido
    params.set("name", nomeBusca); // Codifica e define parâmetro name
  }
  if (statusBusca) { // Adiciona status apenas se estiver preenchido
    params.set("status", statusBusca); // Codifica e define parâmetro status
  }
  return params.toString(); // Retorna query string formatada
}

// Cria uma Promise que termina depois de "ms" milissegundos
function esperar(ms) { // Aguarda tempo determinado em ms
  return new Promise((resolve) => { // Cria nova Promise
    setTimeout(resolve, ms); // Resolve após o tempo indicado
  });
}

// Tenta novamente em caso de limite de requisições (HTTP 429)
async function buscarComRetry(url) { // Executa fetch com retentativas em 429
  for (let tentativa = 1; tentativa <= 4; tentativa++) { // Até 4 tentativas
    const resposta = await fetch(url); // Realiza requisição HTTP

    if (resposta.status !== 429) { // Retorna imediatamente se não for limite excedido
      return resposta; // Devolve resposta da API
    }

    mensagem.textContent = "A API pediu uma pausa. Tentando novamente em 3 segundos..."; // Avisa sobre espera
    await esperar(3000); // Aguarda 3 segundos antes de tentar de novo
  }

  throw new Error("A API está ocupada no momento. Aguarde alguns segundos e recarregue a página."); // Lança erro se continuar bloqueado
}

// Consulta a API com fetch() + async/await
async function carregarPersonagens() { // Carrega lista de personagens conforme filtros e página
  try {
    const params = new URLSearchParams(); // Cria parâmetros da requisição
    params.set("page", paginaAtual); // Define página consultada
    if (nomeBusca) { // Inclui filtro de nome se houver
      params.set("name", nomeBusca); // Define parâmetro name
    }
    if (statusBusca) { // Inclui filtro de status se houver
      params.set("status", statusBusca); // Define parâmetro status
    }

    const url = URL_API + "?" + params.toString(); // Monta URL completa com query string
    const resposta = await buscarComRetry(url); // Busca dados na API com retry

    // A API responde 404 quando a busca não encontra ninguém
    if (resposta.status === 404) { // Trata ausência de resultados
      throw new Error("Nenhum personagem encontrado. Tente outro nome ou filtro."); // Lança mensagem amigável
    }

    if (!resposta.ok) { // Trata outros erros HTTP
      throw new Error("Não foi possível carregar os personagens."); // Lança erro genérico de carregamento
    }

    const dados = await resposta.json(); // Converte resposta JSON em objeto

    const total = dados.info.count; // Quantidade total de personagens encontrados
    const totalPaginas = dados.info.pages; // Quantidade total de páginas

    if (total === 1) { // Ajusta singular ou plural na mensagem
      mensagem.textContent = "1 personagem encontrado — página " + paginaAtual + " de " + totalPaginas; // Mensagem para 1 resultado
    } else {
      mensagem.textContent = total + " personagens encontrados — página " + paginaAtual + " de " + totalPaginas; // Mensagem para vários resultados
    }

    dados.results.forEach((personagem) => { // Percorre personagens retornados na página
      const card = criarCard(personagem); // Cria elemento card do personagem
      listaPersonagens.appendChild(card); // Insere card na grade
    });

    criarPaginacao(totalPaginas); // Renderiza controles de paginação
  } catch (erro) { // Captura falhas de rede ou erros lançados
    console.log("Erro:", erro.message); // Exibe erro no console
    mensagem.textContent = erro.message; // Mostra mensagem de erro na tela
    mensagem.classList.add("mensagem--erro"); // Aplica estilo de erro
  }
}

// Cria dinamicamente o card de um personagem
function criarCard(personagem) { // Monta estrutura HTML de um card
  const card = document.createElement("article"); // Cria elemento article para o card
  card.classList.add("card"); // Adiciona classe do card

  const figura = document.createElement("figure"); // Cria contêiner figure da imagem
  figura.classList.add("card__figura"); // Adiciona classe da figura

  const imagem = criarImagem(personagem); // Cria elemento img com retry de erro
  figura.appendChild(imagem); // Insere imagem na figura

  const corpo = document.createElement("div"); // Cria área de texto e botão do card
  corpo.classList.add("card__corpo"); // Adiciona classe do corpo do card

  const nome = document.createElement("h3"); // Cria título do personagem
  nome.classList.add("card__nome"); // Adiciona classe do nome
  nome.textContent = personagem.name; // Define nome do personagem

  // Selo de status: a classe muda conforme o status (Alive, Dead ou unknown)
  const selo = document.createElement("p"); // Cria parágrafo de status e espécie
  selo.classList.add("selo"); // Adiciona classe base do selo
  selo.classList.add("selo--" + personagem.status); // Adiciona classe de cor do status
  selo.textContent = traduzir(STATUS_PT, personagem.status) + " • " + traduzir(ESPECIE_PT, personagem.species); // Monta texto traduzido

  const local = document.createElement("p"); // Cria parágrafo da última localização
  local.classList.add("card__local"); // Adiciona classe de estilo da localização
  if (personagem.location.name === "unknown") { // Verifica se localização é desconhecida
    local.textContent = "Última localização: Desconhecida"; // Texto traduzido
  } else {
    local.textContent = "Última localização: " + personagem.location.name; // Exibe localização informada
  }

  // Link para a Rota 2 levando ID e filtros atuais
  const link = document.createElement("a"); // Cria link para página de detalhes
  link.classList.add("botao"); // Aplica estilo de botão
  link.classList.add("card__botao"); // Aplica estilo específico no card
  link.textContent = "Ver detalhes"; // Texto do link
  link.href = "paginaInfo/info.html?id=" + personagem.id + "&" + montarFiltros(paginaAtual); // Monta URL de detalhes com contexto

  corpo.appendChild(nome); // Adiciona nome ao corpo
  corpo.appendChild(selo); // Adiciona selo ao corpo
  corpo.appendChild(local); // Adiciona localização ao corpo
  corpo.appendChild(link); // Adiciona botão ao corpo

  card.appendChild(figura); // Adiciona figura ao card
  card.appendChild(corpo); // Adiciona corpo ao card

  return card; // Retorna card pronto
}

// Cria a imagem do personagem com até 3 novas tentativas em caso de falha
function criarImagem(personagem) { // Cria elemento img resiliente a falhas
  const imagem = document.createElement("img"); // Cria tag img
  imagem.classList.add("card__imagem"); // Adiciona classe da imagem
  imagem.src = personagem.image; // Define URL da imagem
  imagem.alt = "Imagem de " + personagem.name; // Define texto alternativo

  let tentativas = 0; // Contador de novas tentativas da imagem

  imagem.addEventListener("error", () => { // Dispara quando imagem falha ao carregar
    if (tentativas < 3) { // Limita a 3 tentativas
      tentativas++; // Incrementa contador
      setTimeout(() => { // Aguarda 3 segundos antes de tentar novamente
        imagem.src = personagem.image + "?tentativa=" + tentativas; // Força recarregamento da imagem
      }, 3000);
    }
  });

  return imagem; // Retorna elemento img
}

// Cria os links "Anterior" e "Próxima"
function criarPaginacao(totalPaginas) { // Monta botões de navegação entre páginas
  if (paginaAtual > 1) { // Mostra "Anterior" apenas após a primeira página
    const anterior = document.createElement("a"); // Cria link para página anterior
    anterior.classList.add("botao"); // Aplica estilo de botão
    anterior.classList.add("botao--secundario"); // Aplica variação secundária
    anterior.textContent = "← Anterior"; // Texto do link anterior
    anterior.href = "index.html?" + montarFiltros(paginaAtual - 1); // Define URL da página anterior
    paginacao.appendChild(anterior); // Insere link na paginação
  }

  const indicador = document.createElement("span"); // Cria indicador numérico de página
  indicador.classList.add("paginacao__indicador"); // Adiciona classe de estilo
  indicador.textContent = paginaAtual + " / " + totalPaginas; // Exibe página atual e total
  paginacao.appendChild(indicador); // Insere indicador na paginação

  if (paginaAtual < totalPaginas) { // Mostra "Próxima" enquanto houver páginas seguintes
    const proxima = document.createElement("a"); // Cria link para próxima página
    proxima.classList.add("botao"); // Aplica estilo de botão
    proxima.classList.add("botao--secundario"); // Aplica variação secundária
    proxima.textContent = "Próxima →"; // Texto do link próxima
    proxima.href = "index.html?" + montarFiltros(paginaAtual + 1); // Define URL da próxima página
    paginacao.appendChild(proxima); // Insere link na paginação
  }
}

carregarPersonagens(); // Dispara o carregamento inicial da listagem