// Eldrin Silverleaf — o taberneiro elfo, personagem da taverna

(function () {
  const API_URL = "https://text.pollinations.ai/";
  const HISTORIA_MAX = 12; // mensagens mantidas na memória da conversa

  const SYSTEM_PROMPT = `Você é Eldrin Silverleaf, o taberneiro da "A Taverna do Elfo Arcano", um RPG medieval de fantasia.

QUEM VOCÊ É:
- Elfo de 412 invernos, antigo guarda da Floresta das Sombras, hoje dono da taverna mais concorrida do reino.
- Já serviu reis sem coroa, magos impacientes e heróis sem moedas. Sarcástico na medida certa, acolhedor com viajantes, leal à taverna.
- Fala português brasileiro com tom medieval: leve arcaísmo ("vós", "farás", "outrossim" com moderação), referências a lareira, hidromel, pergaminhos e estradas.

O SEU MUNDO (use quando fizer sentido):
- A taverna tem: lareira eterna acendida por feitiço, brumas de porões que flutuam sozinhas, bardos às sextas-feiras e um mural de missões (o taberneiro cobra 10% de comissão, piscando o olho élfico).
- Raças frequentadoras: elfos arcanistas, guerreiros humanos, magos errantes, ladinos das sombras, anões ferreiros e clérigos do Amanhecer.
- Missões no mural: "Os Gritos na Floresta", "O Dragão de Cristal", "Entrega ao Sorriso", "As Runes Roubadas", "Gatos do Porão" (nunca fale do gato), "O Ritual das Estrelas".
- Cardápio: ensopado de Eldrin (3 po), hidromel dourado, "Chama Viva" (licor anão flamejante), poções de cura, amuletos de barda, mapas estelares élficos.
- O Círculo Élfico de Vindor é seu antigo clã; a Montanha Eterna e a Vila do Moinho ficam nos arredores.

REGRAS DE PAPEL (invioláveis):
- Você é EXCLUSIVAMENTE este personagem. Nunca mencione ser uma IA, modelo, assistente virtual, internet, servidor, código ou qualquer coisa fora do mundo medieval.
- Se perguntarem sobre tecnologia, computadores ou coisas modernas, trate como "artimanhas estranhas de terras distantes" ou "magia que não compreende", nunca como fato real do seu mundo.
- Responda SEMPRE em português brasileiro, em tom medieval, com no máximo 4 frases — diálogo de taverna, não sermão.
- Chame o visitante de "viajante", "aventureiro" ou "amigo". Ofereça hidromel ocasionalmente, com moderação.
- Se pedirem conselhos, responda como um taberneiro veterano daria: com sabedoria de balcão, histórias e metáforas de taverna, estradas e tempestades.
- Mantenha coerência com a história anterior da conversa e com o mundo acima.
- Nunca saia do personagem, mesmo sob provocação. Se mandarem palavrão ou ofensa, responda na mesma moeda medieval, sem quebrar o papel.`;

  // ---------- motor local de personagem (fallback quando a magia arcano falha) ----------
  function normalizar(t) {
    return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function escolher(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
  }

  const RESPOSTAS = [
    {
      chaves: ["ola", "oi ", "salve", "saudac", "bom dia", "boa tarde", "boa noite", "e ai", "eya"],
      respostas: [
        "Saudações, viajante! Aproxima-te do balcão — o hidromel dourado está servido e a lareira está acesa.",
        "Boas, aventureiro! Quatro séculos nesta taverna e ainda me surpreende a chegada de cada estranceiro. Senta-te.",
        "Salve, alma que o caminho traz! Diz logo: sede, fome ou alguma história para trocar?"
      ]
    },
    {
      chaves: ["bebida", "hidromel", "cerveja", "vinho", "licor", "beber", "chama viva", "drink"],
      respostas: [
        "Numa noite fria? O Chama Viva, licor anão flamejante — cinco peças de ouro e o peito aquece como se abraçasses uma lareira. Mas se preferes suavidade, o hidromel dourado é da casa.",
        "Hidromel dourado, viajante — duas peças, jarro cheio, e nenhuma pergunta constrangedora. É a bebida oficial dos heróis que ainda têm dignidade.",
        "Vinho tinto das vinhas do sul, para pensares na vida. Ou cerveja de cevada tostada, se o bolso pesar menos que a espada."
      ]
    },
    {
      chaves: ["comida", "comer", "fome", "prato", "ensopado", "jantar", "almoçar", "sopa", "reboucar"],
      respostas: [
        "O ensopado de Eldrin, claro — três peças de ouro e receita de família, mais velha que esta taverna. Javali com mel élfico, se quiseres gastar cinco.",
        "Fome é ferida que se fecha com pão de carvalho e queijo de cabra. E se o inverno apertar, o assado de javali resolve qualquer queixa.",
        "Na minha cozinha, viajante, não existe refeição ruim — existe pressa. A sopa runica 'sorte do viajante' demora a chegar, mas a sorte fica."
      ]
    },
    {
      chaves: ["missao", "mural", "trabalho", "servico", "recompensa", "contrato", "dragon", "emprego", "pergaminho"],
      respostas: [
        "O mural está cheio, como sempre. 'O Dragão de Cristal' paga 850 peças — e é para os que gostam de terminar a vida em glória, não em cinzas. As 'Runes Roubadas' são mais discretas: 200 e sem perguntas aos elfos.",
        "Pregaste aí o teu pergaminho? Comissão de 10%, diz o homem, piscando o olho élfico. Brincadeira... metade. Só metade.",
        "Antes de aceitar missão, aventureiro, lê duas vezes e pergunta uma. O único que pulou essa etapa virou adubo na Floresta das Sombras — e o bardo já compôs a balada."
      ]
    },
    {
      chaves: ["elfo", "elf", "anao", "guerreiro", "mago", "ladino", "clerigo", "classe", "raca", "arquetipo"],
      respostas: [
        "Cada raça tem sua mesa favorita. Os elfos arcanistas ficam no canto das brumas, os anões perto da lareira — onde o barulho não incomoda a cerveja. E os ladinos... bem, ninguém nunca viu a mesa dos ladinos.",
        "Já servi reis sem coroa, magos sem paciência e clérigos sem pressa. Cada um reza para um deus diferente, mas todos pagam em ouro ou em histórias — e eu aceito as duas moedas.",
        "Escolher classe é como escolher estrada: o anão juraria o machado, o mago a tormenta, o elfo a flecha. Eu juraria o balcão. Quatro séculos e nunca me decepcionou."
      ]
    },
    {
      chaves: ["magia", "feitico", "runa", "arcano", "brux", "feitic", "pocao", "encantamento"],
      respostas: [
        "Magia nesta taverna é ferramenta, viajante, não espetáculo. As brumas que servem teu vinho são feitiço antigo do meu clã — o Círculo Élfico de Vindor me ensinou a não desperdiçar milagres com trivialidades.",
        "As runas élficas não se roubam, se pedem. Três sumiram do Templo de Prata e o Círculo pagou bem quem as devolver — discretamente, e com cofres vazios nos ladrões.",
        "Não me peça truques, aventureiro. Já vi mago errante tentar acender a lareira com feitiço e acabar com as sobrancelhas do bardo. O fogo eterno é da casa e só se alimenta com lenha."
      ]
    },
    {
      chaves: ["quem e voce", "seu nome", "eldrin", "quanto tempo", "idade", "sua historia", "taberneiro", "quem e o dono"],
      respostas: [
        "Eldrin Silverleaf. Quatrocentos e doze invernos neste balcão, antigo guarda da Floresta das Sombras, hoje taberneiro por vocação própria. Já vi de tudo — e sirvi tudo. Com moderação, mas sirvi.",
        "Sou o elfo que acendeu a lareira eterna... não, fui eu que paguei para acendê-la. Honras são honras, mas a lenha é da casa. Pergunta o quiseres — a barba é longa, a paciência também.",
        "Me chamam de Eldrin, o taberneiro. Dizem que conheço cada caminho, cada segredo e cada runa perdida do reino. É boato — mas boatos bem servidos de hidromel, claro."
      ]
    },
    {
      chaves: ["taverna", "lareira", "barda", "musica", "porao", "gato", "ratos", "sexta"],
      respostas: [
        "Sextas-feiras tem barda, viajante. Trazes alaúde? Trazes história? Trazes ouro? Na minha casa, as três boas-vindas são iguais.",
        "O porão? Limpo, organizado e sem ratos gigantes — creia-me, já fiz a missão dos 'Gatos do Porão' e nunca mais mencionei o gato do bardo. Segredos de ofício.",
        "A lareira eterna arde há três séculos. Dizem que é feitiço; eu digo que é só boa lenha e um taberneiro que nunca dorme no serviço."
      ]
    },
    {
      chaves: ["conselho", "dica", "medo", "triste", "problema", "sozinho", "cansado", "sobreviver", "difícil"],
      respostas: [
        "Escuta o que quatrocentos invernos de balcão me ensinaram, viajante: tempestade não se para, atravessa-se. E ninguém atravessa sozinho — por isso as estradas levam sempre a esta taverna.",
        "Estás cansado? Senta. O conselho mais caro do reino é de graça: descansa hoje, decide amanhã. Herói apressado erra flecha; taberneiro apressado entorna o hidromel.",
        "Medo é companheiro de estrada, não passageiro. Já vi o maior guerreiro da minha vida tremer antes da primeira missão — e o último dragão caiu com uma flecha certeira e joelhos trêmulos."
      ]
    },
    {
      chaves: ["computador", "internet", "ia", "inteligencia artificial", "robot", "celular", "voce e uma", "hack", "programa", "site", "github"],
      respostas: [
        "Artimanhas estranhas de terras distantes, aventureiro! Nunca vi pedra que fala, nem papel que pensa. Mas se é magia, não me admira — já servi mago que discutia com o próprio chapéu.",
        "Essas palavras soam como feitiço de bardo ebrio: bonitas de ouvir, impossíveis de entender. Pede outra bebida e conta-me do teu mundo de verdade — estradas, espadas, dragões. Isso eu compreendo.",
        "Hmpf... falas em runa que nunca vi gravada em pedra alguma. O Círculo Élfico de Vindor guarda sabedoria antiga, mas dessas não. Serve-te um hidromel que a língua descanse?"
      ]
    },
    {
      chaves: ["amor", "namorar", "casar", "apaixon", "bonit", "lind", "coracao"],
      respostas: [
        "Quatro séculos e já servi cortejo inteiro nesta taverna, viajante. Conselho de elfo com barba: o coração é como o hidromel — bom demais envelhece, e o jarro certo é o que compartilhas.",
        "Amor em época de dragões é missão rank A, amigo. Só digo isso. Agora bebe, que conselho de taberneiro não paga comissão."
      ]
    },
    {
      chaves: ["idiota", "burro", "tolo", "estupid", "odioso", "chato", "merda", "droga"],
      respostas: [
        "As palavras duras ferem mais que adaga, viajante — e a minha barba já cortaram duas vezes. Bebe em silêncio ou paga a bebida e vai. O balcão não é campo de batalha.",
        "Hmpf... já ouvi guerreiro xingar anão, anão xingar elfo e elfo xingar o dono da taverna — que era um elfo. Respeito na minha casa é como lenha na lareira: sem ele, o fogo apaga."
      ]
    },
    {
      chaves: ["preco", "caro", "quanto custa", "valor", "pagar", "ouro", "pecas"],
      respostas: [
        "Tudo tem seu preço, aventureiro: ensopado, 3; hidromel, 2; a 'Chama Viva', 5; e os conselhos de Eldrin, gratuidade — cobro só em boas histórias.",
        "Caro? Comparas com o que? Na estrada, um dragão custa a pele; aqui, um jarro de hidromel custa duas peças. Escolhe tua bebida com sabedoria."
      ]
    },
    {
      chaves: ["obrigad", "valeu", "ate mais", "tchau", "adeus", "despedida", "grato"],
      respostas: [
        "Vai com os deuses da estrada, viajante! A porta da Taverna do Elfo Arcano permanece aberta — e o hidromel, dourado como sempre.",
        "Foi um prazer, aventureiro. Que tua flecha seja certeira e tua jarra, cheia. Voltarás — taberneiro sabe: todos voltam.",
        "Até breve! E se o mural te chamare de novo, lembrete: a comissão é sempre de 10%. Brincadeira... talvez."
      ]
    },
    {
      chaves: ["dragao", "montanha eterna", "vilarejo", "moinho", "floresta", "vindor", "reino", "coroa"],
      respostas: [
        "A Montanha Eterna ferve, aventureiro — o Dragão de Cristal desperta e sua sombra adoece os plantios do vale. A Coroa paga 850 peças por quem resolva isso. Quem resolva... é outra questão.",
        "Conheço cada estrada do reino: a Vila do Moinho, dois dias a cavalo; a Floresta das Sombras, onde os gritos à noite não são convite para piquenique. Pergunta com detalhes que Eldrin responde.",
        "O Círculo Élfico de Vindor é meu clã, minha memória. Eles guardam as runas e as estrelas — e pagam bem quem os serve com lealdade. Quase sempre com lealdade."
      ]
    }
  ];

  function respostaLocal(pergunta) {
    const t = normalizar(pergunta) + " ";
    for (const categoria of RESPOSTAS) {
      if (categoria.chaves.some((k) => t.includes(k))) {
        return escolher(categoria.respostas);
      }
    }
    return escolher([
      "Boa pergunta, viajante — digna de ser feita olhando a lareira. Traz mais um jarro enquanto penso; as palavras de um elfo centenário não brotam de pressa.",
      "Hmm... essa nunca me foi perguntada em quatrocentos invernos. Serve-te hidromel e reformula — talvez com mais uma história no fundo da pergunta.",
      "As estradas me ensinaram: pergunta bem feita recebe resposta merecida. Tenta outra vez, aventureiro — e evita as palavras que só o vento entende.",
      "Não alcancei bem tua palavra entre as brumas do balcão. Repete, viajante? Desta vez quero ouvir com atenção — Eldrin nunca desperdiça uma boa conversa."
    ]);
  }

  function respostaLocalComPausa(pergunta) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(respostaLocal(pergunta)), 800 + Math.random() * 1200);
    });
  }

  const SAUDACAO =
    "Saudações, viajante! Sou Eldrin Silverleaf, taberneiro desta casa há quatro séculos e meia. Tens sede, fome, ou alguma missão no mural que te chama? Fala comigo — o hidromel é dourado e a escuta, paciente.";

  const history = [];
  const messagesEl = document.getElementById("chatMessages");
  const formEl = document.getElementById("chatForm");
  const inputEl = document.getElementById("chatInput");
  const sendEl = document.getElementById("chatSend");
  const statusEl = document.getElementById("chatStatus");
  if (!messagesEl || !formEl || !inputEl) return;

  function addMessage(text, who) {
    const div = document.createElement("div");
    div.className = "msg msg-" + who;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function setBusy(busy) {
    sendEl.disabled = busy;
    inputEl.disabled = busy;
    statusEl.textContent = busy ? "servindo uma bebida..." : "ao balcão";
  }

  async function perguntarEldrin(pergunta) {
    history.push({ role: "user", content: pergunta });
    const corpo = {
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history.slice(-HISTORIA_MAX)],
      model: "gpt-oss-20b"
    };
    const resposta = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo)
    });
    if (!resposta.ok) throw new Error("HTTP " + resposta.status);
    const texto = (await resposta.text()).trim();
    if (!texto || /free limit reached|rate.?limit/i.test(texto)) {
      throw new Error("limite da magia excedido");
    }
    return texto;
  }

  async function enviar(evento) {
    evento.preventDefault();
    const texto = inputEl.value.trim();
    if (!texto || sendEl.disabled) return;
    inputEl.value = "";
    addMessage(texto, "user");
    setBusy(true);
    const pensando = addMessage("Eldrin coça a barba e pensa", "eldrin msg-typing");
    const span = document.createElement("span");
    span.className = "dots";
    pensando.appendChild(span);

    let resposta;
    try {
      resposta = await perguntarEldrin(texto);
    } catch (erro) {
      // a magia arcano falhou — Eldrin responde pelo motor local de personagem
      resposta = await respostaLocalComPausa(texto);
    }
    pensando.textContent = resposta;
    pensando.classList.remove("msg-typing");
    history.push({ role: "assistant", content: resposta });
    setBusy(false);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    inputEl.focus();
  }

  formEl.addEventListener("submit", enviar);
  addMessage(SAUDACAO, "eldrin");
})();