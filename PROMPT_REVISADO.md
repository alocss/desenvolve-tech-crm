# Prompt revisado — CRM Desenvolve Tech

Desenvolva um CRM web em PT-BR para o dono único da Desenvolve Tech acompanhar prospecção de negócios locais, principalmente por WhatsApp. Entregue código executável, migrações, seed fictício, documentação e validação. Trate esta especificação como requisitos do produto; não publique nem envie dados a terceiros sem instrução do dono.

## Stack e arquitetura

- Next.js App Router com TypeScript; Tailwind CSS; Prisma ORM e PostgreSQL externo; deploy preparado para Vercel.
- Interface mobile-first, com componentes acessíveis, estados vazios e ações disponíveis por toque além de arrastar e soltar.
- Camada de regras compartilhada entre interface e API para evitar divergência de validação e cálculo.
- Banco com `Lead`, `Interaction`, `Client`, `Payment` e `ApiKey`, índices para etapa, segmento, follow-up e vencimento. Valores monetários em centavos inteiros e datas em UTC, exibidas em `America/Sao_Paulo`.
- Não adicione envio automático de mensagens nem processamento de pagamentos sem integração explicitamente definida.

## Segurança

- Login de um único dono por e-mail e senha forte; hash bcrypt, sessão assinada em cookie HttpOnly, Secure em produção e SameSite Strict. Proteger todas as telas, inclusive exportação, configurações e documentação.
- API autenticada por Bearer token aleatório de 256 bits; guardar somente hash, mostrar a chave uma vez, permitir nomear e revogar. Nunca colocar segredos em URL, logs ou repositório.
- Validar e limitar dados na entrada; retornar códigos HTTP e erros JSON consistentes. Limitar tentativas de login e abuso da API em produção por meio de proteção de borda persistente.
- Não expor `DATABASE_URL`, senha, hash ou chave de API ao cliente. Usar `.env.example` sem valores reais.

## Domínio e regras

- Segmentos: barbearia, profissional liberal, corretor e outro. Ofertas: agendamento online, link na bio, site completo e vídeo de tour. Permitir texto de oferta livre para casos especiais.
- Agendamento para barbearias: mês 1 R$ 29,90; meses 2 a 4 R$ 49,90/mês; mês 5 em diante R$ 79,90/mês; sem fidelidade. Definir claramente mês da assinatura e o evento que avança para o mês seguinte.
- Link na bio: R$ 199,90 único. Site completo: valor variável. Vídeo: primeiro R$ 97,90, seguintes R$ 150,00, pacote de quatro R$ 400,00. Os preços são sugestões editáveis, salvo regra da assinatura.

## Funcionalidades

1. Cadastro e edição de leads: negócio, decisor, segmento, categoria, cidade, bairro, Instagram e seguidores, WhatsApp, telefone, site, ferramenta atual, gancho, oferta, observações, etapa e próximo follow-up.
2. Funil Kanban com etapas Novo, Qualificado, Abordagem enviada, Respondeu, Interessado, Demonstração enviada, Ligação/Reunião, Proposta enviada, Fechado e Perdido; etapas laterais Semente e Follow-up agendado. Cartão com segmento, local, última interação e atraso. Permitir mudar etapa por seleção no celular.
3. Timeline por lead com tipo, data/hora, resumo, tipo e texto da resposta, próxima ação. Registrar interação e follow-up numa ação.
4. Visões de follow-ups de hoje e vencidos; concluir e agendar próximo no mesmo fluxo. Dia de referência: fuso de São Paulo.
5. Conversão de lead em cliente e registro de serviço, valor, cobrança única/mensal, início, vencimento e pagamentos. Métricas de recebido no mês, MRR previsto, pendente e atrasado. Distinguir previsão de pagamento recebido.
6. Dashboard por segmento com leads por etapa, abordagens, respostas e taxa de resposta, interessados, vendas e financeiro. Explicitar o período e a fórmula das métricas.
7. Importar/exportar CSV UTF-8; documentar colunas, enums, limites e comportamento em linhas inválidas.

## API REST

Implementar `GET/POST /api/v1/leads`, `GET/PATCH /api/v1/leads/{id}`, `GET/POST /api/v1/leads/{id}/interactions`, `GET /api/v1/followups?due=today|overdue`, `GET/POST /api/v1/clients`, `GET/POST /api/v1/clients/{id}/payments`, `PATCH /api/v1/payments/{id}` e `GET /api/v1/stats`. Usar JSON, paginação para listas volumosas, autenticação Bearer e esquema OpenAPI navegável em `/api/docs`.

## Entrega e critérios de aceite

- README com instalação local, migração, seed, deploy Vercel, variáveis, geração/revogação de chave e exemplos `curl`.
- Migrações versionadas e seed idempotente com dados fictícios cobrindo o funil.
- Verificar compilação, validações, autenticação, CRUD, CSV e fluxos financeiros com banco de teste. Registrar o que não pôde ser testado e o motivo.
- Não considerar deploy concluído sem banco, credenciais e URL de produção fornecidos pelo dono.
