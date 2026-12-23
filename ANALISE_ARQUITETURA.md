# Análise do CRM Desenvolve Tech

## Arquitetura e tecnologias

O projeto usa um único aplicativo Next.js para interface, ações do servidor e API REST. Isso simplifica o deploy e permite compartilhar validações e regras financeiras. Prisma traduz os modelos para PostgreSQL e mantém a migração inicial versionada. Tailwind dá consistência à interface responsiva. O banco externo deve estar na mesma região do deploy quando possível para reduzir latência.

As entidades separam prospecção (`Lead` e `Interaction`) de contrato (`Client`) e recebimento (`Payment`). Um lead pode ter várias interações e, no máximo, um cliente. Pagamentos pertencem a um cliente e podem ser lançados sem automação de cobrança. O modelo guarda valor em centavos para evitar erros de ponto flutuante.

O painel usa renderização no servidor para os dados principais. O Kanban é interativo no navegador e persiste a mudança por ação autenticada. A seleção de etapa em cada cartão é a alternativa por toque para celular.

## Funcionalidades implementadas

| Área | Estado |
| --- | --- |
| Cadastro e edição de leads | Implementado na interface e API |
| Kanban e etapas laterais | Implementado com arrastar, soltar e seleção |
| Timeline de interações | Implementada na interface e API |
| Follow-ups de hoje e vencidos | Implementados na interface e API |
| Conversão em cliente e pagamentos | Implementada na interface e API |
| Preço escalonado da barbearia | Aplicado na conversão e ao pagar o ciclo mensal |
| Dashboard por segmento | Implementado; período financeiro é o mês corrente |
| Importação/exportação CSV | Implementadas na interface |
| OpenAPI e guia da API | Implementados em `/api/openapi` e `/api/docs` |

## Segurança

O login compara a senha com hash bcrypt configurado no servidor. A sessão é assinada e usa cookie HttpOnly, Secure em produção e SameSite Strict. Chaves de API têm 256 bits aleatórios, são armazenadas como SHA-256 e podem ser revogadas. A chave completa aparece apenas na resposta de criação. A API valida o corpo com Zod e devolve erros JSON com códigos HTTP. A exportação e a documentação exigem sessão do dono.

Antes de expor o sistema publicamente, configure proteção de borda com limite de tentativas de login e de requisições API. Esse limite não foi incluído em memória de processo porque funções serverless não compartilham estado. Também configure backup e monitoramento do banco e separe o banco de produção do ambiente de testes.

## Limites e próximas etapas operacionais

- Ainda não há banco PostgreSQL ou credenciais no ambiente. Migrações, seed e fluxos com dados reais precisam ser executados após a configuração.
- A importação de CSV processa linhas em sequência e pode importar parte do arquivo antes de uma linha inválida. A tela informa quantas linhas entraram antes do erro.
- A API pagina leads por cursor, com até 500 por chamada. O Kanban mostra até 500 leads simultâneos; bases maiores exigirão uma visualização filtrada ou paginação no painel.
- Pagamentos e avanço do plano são registrados manualmente; o sistema não gera cobranças nem envia mensagens.
- O dashboard conta leads abordados por WhatsApp no mês e, entre eles, leads com resposta humana no mês. A taxa de resposta é a razão entre esses dois grupos.
- Mudanças de etapa para `WON` pelo Kanban/API não criam contrato automaticamente. Para faturamento, é necessário converter o lead em cliente e informar serviço e valor.
