BEGIN;

UPDATE "Template" SET category = 'Abertura' WHERE kind = 'message' AND category = 'Por situação';
UPDATE "Template" SET category = 'Fechamento' WHERE kind = 'message' AND category = 'Preço/negociação';

ALTER TABLE "Document"
  ADD COLUMN "templateId" TEXT,
  ADD COLUMN "deadline" TEXT,
  ADD COLUMN "clauses" TEXT;

-- Os documentos emitidos conservam o texto original. Os quatro modelos antigos
-- continuam editáveis, mesmo que tenham sido personalizados pelo proprietário.
INSERT INTO "Template" (id,kind,title,category,body) VALUES
('service','doc','Prestação de serviços','contract',ARRAY['1. Objeto
{{cliente}} contrata a Desenvolve Tech para executar {{servico}}.
{{descricao}}

2. Prazo de execução
{{prazo}}

3. Pagamento
O valor do serviço é {{valor}}. {{condicoes}}

4. Entrega
As partes registrarão a entrega e as revisões acordadas por escrito.']),
('maintenance','doc','Mensalidade/Manutenção','contract',ARRAY['1. Manutenção
A Desenvolve Tech prestará a {{cliente}} o serviço de {{servico}}.
{{descricao}}

2. Vigência e periodicidade
{{prazo}}

3. Mensalidade
{{valor}} por mês. {{condicoes}}

4. Atendimento
Demandas fora do escopo dependem de orçamento e aprovação.']),
('closed-package','doc','Pacote fechado','contract',ARRAY['1. Itens incluídos
{{cliente}} contrata o pacote {{servico}}.
{{descricao}}

2. Cronograma
{{prazo}}

3. Preço total
{{valor}}. {{condicoes}}

4. Alterações
Itens adicionais exigem acordo prévio sobre custo e prazo.']),
('partnership','doc','Parceria','contract',ARRAY['1. Finalidade
{{cliente}} e Desenvolve Tech firmam parceria para {{servico}}.

2. Responsabilidades das partes
{{descricao}}

3. Vigência e encerramento
{{prazo}}

4. Remuneração e repasses
{{valor}}. {{condicoes}}']),
('acceptance','doc','Termo de aceite de proposta','contract',ARRAY['1. Proposta aceita
{{cliente}} confirma o aceite da proposta de {{servico}} identificada abaixo.
{{descricao}}

2. Prazo acordado
{{prazo}}

3. Valor e condições aprovadas
{{valor}}. {{condicoes}}

4. Confirmação
Ao assinar, as partes confirmam os termos acima.']);

COMMIT;
