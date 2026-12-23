export const niches = [
  "Arquitetos",
  "Médicos",
  "Psicólogos",
  "Nutricionistas",
  "Dentistas",
  "Advogados",
  "Estética",
  "Fisioterapeutas",
];
export const phases = ["Início da cadência", "Cadência em movimento", "Terceiro dia de aquecimento", "Abordagem"];
const tasks = [
  [
    "Selecione 15 perfis do nicho na lista de leads.",
    "Siga os perfis no Instagram.",
    "Curta duas publicações de cada perfil.",
    "Comente quando tiver algo relevante a dizer.",
    "Confira se há um site e teste a experiência.",
    "Registre uma observação útil em cada lead.",
    "Marque o Dia 1 da cadência para o grupo.",
  ],
  [
    "Volte aos 15 perfis de ontem.",
    "Curta dois posts novos de cada perfil.",
    "Continue conversas abertas nos comentários.",
    "Responda às interações recebidas.",
    "Atualize os sinais Tem site e Sem site.",
    "Marque o Dia 2 da cadência.",
  ],
  [
    "Faça o terceiro contato com os perfis.",
    "Assista aos stories e responda a um quando fizer sentido.",
    "Separe quem está pronto para uma conversa.",
    "Anote um detalhe específico para citar na mensagem.",
    "Marque o Dia 3 da cadência.",
  ],
  [
    "Revise quem completou os três dias de aquecimento.",
    "Adapte a mensagem de Dia 1 com um comentário pessoal.",
    "Aborde individualmente até 15 perfis selecionados.",
    "Registre cada abordagem no CRM.",
    "Anote as respostas recebidas.",
    "Atualize a etapa dos leads.",
    "Registre as objeções e o próximo passo.",
  ],
];
const extras = [
  "Envie o briefing aos interessados.",
  "Reforce a lista com novos perfis qualificados.",
  "Envie uma proposta para quem avançou.",
  "Retome propostas, briefings e conversas que esfriaram.",
];
const topics = [
  "Primeira impressão|O que aparece primeiro no seu site?|Seu cliente precisa entender em segundos o que você oferece.|Abra sua página no celular. O que chama a atenção?",
  "Contato|Quantos toques separam seu cliente de uma conversa?|Um botão visível evita que uma dúvida vire desistência.|Seu WhatsApp abre direto na conversa?",
  "Confiança|Antes de contratar, o que você procura?|Um depoimento específico dá contexto ao resultado.|Escolha uma avaliação que conte a história do trabalho.",
  "Bastidores|Todo site começa com uma boa pergunta.|Antes do layout, defino o objetivo da página.|Que ação você gostaria que seu visitante fizesse?",
  "Velocidade|Uma foto bonita também pode pesar.|Reduzir o arquivo pode melhorar o carregamento.|Teste a página com a internet do celular.",
  "Agenda|Marcar horário precisa ser simples.|Horários e canais claros economizam mensagens.|Como seus clientes agendam hoje?",
  "Dúvidas|Qual pergunta você mais recebe?|Transforme essa resposta numa seção do site.|Me conte uma dúvida que sempre volta.",
  "Portfólio|Uma imagem mostra o resultado.|Uma legenda pode explicar qual era o problema.|Experimente mostrar uma decisão do processo.",
  "Texto|Seu título fala com quem precisa do serviço?|Troque o jargão por um benefício concreto.|Leia a primeira frase em voz alta.",
  "Localização|Seu cliente sabe onde você atende?|Cidade e área de atendimento ajudam na decisão.|Confira o endereço e o mapa do seu negócio.",
  "Biografia|Seu perfil pode ser a porta de entrada.|Organize os links em ordem de prioridade.|Qual deles merece o primeiro lugar?",
  "Formulários|Pedir tudo de uma vez pode cansar.|Comece pelos dados essenciais para responder.|Qual campo você conseguiria retirar?",
  "Serviços|Um nome de serviço nem sempre explica a entrega.|Mostre para quem é e quando faz sentido.|Como você explicaria isso a um cliente novo?",
  "Fotos|Uma foto real aproxima o visitante.|Mostre um detalhe do seu espaço ou processo.|Que cena representa seu negócio?",
  "Leitura|Seu texto fica confortável no celular?|Contraste e espaço entre linhas fazem diferença.|Tente ler a página sob luz natural.",
  "Proposta|O que acontece depois do primeiro contato?|Explique as etapas e o que o cliente recebe.|O próximo passo está claro na sua página?",
  "Navegação|Um menu curto facilita a escolha.|Use nomes que o cliente reconhece.|Onde você procuraria os serviços?",
  "Marca|O site parece parte do seu negócio?|Repita elementos que seus clientes já reconhecem.|Compare sua página com o seu perfil.",
  "Orçamento|Seu formulário ajuda a entender o pedido?|Perguntas objetivas orientam o primeiro contato.|Qual informação faz falta nas conversas?",
  "Oferta|Uma página pode ter uma meta principal.|Dê destaque à ação que mais importa.|Se tivesse um só botão, qual seria?",
  "Processo|Antes de desenhar, organizo as ideias.|Um rascunho ajuda a testar a ordem dos conteúdos.|Quer ver como uma ideia vira página?",
  "Atualizações|Quando você revisou seu site pela última vez?|Horários e links podem mudar sem a gente notar.|Separe cinco minutos para conferir os contatos.",
  "Resultados|O que significa um bom resultado para você?|Pedidos e conversas contam mais do que visitas isoladas.|Qual ação você acompanha?",
  "Projetos|Uma entrega começa pelo escopo.|Combinar limites evita surpresas durante a criação.|O que não pode faltar no seu projeto?",
  "Acessibilidade|Nem todo mundo navega da mesma forma.|Textos alternativos ajudam a explicar imagens.|O que sua foto comunica sem a legenda?",
  "Equipe|Quem está por trás do atendimento?|Uma apresentação aproxima pessoas antes da primeira conversa.|Como você apresentaria sua equipe?",
  "Pagamento|O cliente sabe como pode pagar?|Explique as opções antes da decisão.|Você recebe dúvidas sobre formas de pagamento?",
  "Experiência|Já tentou contratar o seu próprio serviço?|Percorra o caminho como se fosse um visitante.|Em qual passo você hesitou?",
  "Domínio|Seu endereço é fácil de lembrar?|Um nome simples ajuda quem chega por indicação.|Tente ditar o endereço para alguém.",
  "Manutenção|Publicar é só o começo.|Um calendário de revisão ajuda a manter tudo em dia.|Qual conteúdo precisa de uma atualização?",
  "Próximo passo|Que detalhe melhoraria seu site hoje?|Escolha uma mudança pequena e acompanhe o resultado.|Quer conversar sobre a sua página?",
];
export const cycle = (number: number) => Math.floor((number - 1) / 4);
export const phase = (number: number) => (number - 1) % 4;
export function dayDate(start: string, n: number) {
  const date = new Date(start + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + n - 1);
  return date.toISOString().slice(0, 10);
}
export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
export function plan(n: number) {
  const p = phase(n),
    rotation = cycle(n) % 4;
  const [topic, ...texts] = topics[n - 1].split("|");
  return {
    description: [
      "Conheça os perfis do nicho e registre uma oportunidade real para cada contato.",
      "Retome as interações de ontem com atenção ao que mudou.",
      "Escolha os contatos com quem faz sentido conversar.",
      "Faça convites individuais e registre o retorno de cada conversa.",
    ][p],
    why: [
      "Observar o perfil antes de escrever ajuda a identificar necessidades específicas.",
      "Retomar um assunto mostra atenção ao trabalho de quem está do outro lado.",
      "Um detalhe concreto ajuda a começar uma conversa natural.",
      "Uma pergunta personalizada dá espaço para a pessoa contar o que precisa.",
    ][p],
    lesson: [
      "Cadência: como aquecer um contato antes de abordar",
      "Interação que gera reconhecimento, sem parecer forçada",
      "Preparando a primeira abordagem: o que olhar antes de mandar",
      rotation === 3 ? "Follow-up sem parecer insistente" : "Como iniciar uma conversa personalizada",
    ][p],
    url:
      p === 1 || p === 2
        ? "https://hotmart.com/pt-BR/club/descomplicandosites/products/5728944/content/" +
          (p === 1 ? "NOwQqQD1em" : "_4qTj1yG_eg")
        : "",
    tasks: p === 3 ? [...tasks[p], extras[rotation]] : tasks[p],
    support:
      "Divida os 15 perfis em três grupos de cinco, de manhã, à tarde e no fim do dia. Priorize quem anuncia, publica, responde e tem mais seguidores.",
    message: [
      "Gostei de como você mostrou o processo. Como surgiu essa ideia?",
      "Vi a continuação do seu post. Qual foi a parte mais importante para você?",
      "Vi seu story e fiquei com uma dúvida sobre o atendimento. Posso perguntar?",
      "Olá, {{nome}}! Vi seu trabalho e pensei numa ideia para {{negocio}}. Posso compartilhar?",
    ][p],
    topic,
    stories: texts.map((text, i) => ({
      text,
      film:
        [
          "Grave uma pergunta olhando para a câmera sobre ",
          "Mostre na tela um exemplo prático de ",
          "Finalize com um convite para conversar sobre ",
        ][i] +
        topic.toLowerCase() +
        ".",
    })),
  };
}
export type Plan = ReturnType<typeof plan>;
