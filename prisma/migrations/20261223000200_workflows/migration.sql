-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('TODO', 'ACTIVE', 'WAITING', 'DONE');

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "cadenceId" TEXT,
ADD COLUMN     "cadenceNextAt" TIMESTAMP(3),
ADD COLUMN     "cadenceStep" INTEGER,
ADD COLUMN     "signals" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "Cadence" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Cadence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CadenceStep" (
    "cadenceId" TEXT NOT NULL,
    "day" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT,

    CONSTRAINT "CadenceStep_pkey" PRIMARY KEY ("cadenceId","day")
);

-- CreateTable
CREATE TABLE "Template" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "body" TEXT[],

    CONSTRAINT "Template_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "clientId" TEXT,
    "title" TEXT NOT NULL,
    "customer" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "conditions" TEXT NOT NULL,
    "validity" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Brief" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "questions" TEXT[],
    "answers" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "Brief_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'TODO',
    "deadline" TIMESTAMP(3),

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Template_kind_idx" ON "Template"("kind");

-- CreateIndex
CREATE INDEX "Lead_cadenceNextAt_idx" ON "Lead"("cadenceNextAt");

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_cadenceId_fkey" FOREIGN KEY ("cadenceId") REFERENCES "Cadence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CadenceStep" ADD CONSTRAINT "CadenceStep_cadenceId_fkey" FOREIGN KEY ("cadenceId") REFERENCES "Cadence"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brief" ADD CONSTRAINT "Brief_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "Template" (id,kind,title,category,body) VALUES
('intro','message','Primeiro contato','Por situação',ARRAY['Olá, {{nome}}! Posso compartilhar uma ideia para divulgar {{negocio}} em {{cidade}}?']),
('return','message','Retomar conversa','Follow-up',ARRAY['Oi, {{nome}}! Conseguiu avaliar a ideia para {{negocio}}?']),
('budget','message','Ajustar escopo','Preço/negociação',ARRAY['{{nome}}, quais entregas são prioridade para ajustarmos o orçamento?']),
('proposal','doc','Proposta comercial','proposal',ARRAY['{{cliente}}, propomos {{servico}} para {{negocio}}.

{{descricao}}

Investimento de {{valor}}
{{condicoes}}

Proposta válida até {{validade}}.']),
('site','doc','Prestação de serviço de site','contract',ARRAY['{{cliente}} contrata a Desenvolve Tech para criação do site de {{negocio}}.

Escopo e entregas
{{descricao}}

Valor de {{valor}}
{{condicoes}}']),
('bio','doc','Link na bio','contract',ARRAY['{{cliente}} contrata a criação de uma página de links para {{negocio}}.

{{descricao}}

Valor de {{valor}}
{{condicoes}}']),
('monthly','doc','Agendamento e mensalidade','contract',ARRAY['{{cliente}} contrata o sistema de agendamento para {{negocio}}.

{{descricao}}

Mensalidade de {{valor}}
{{condicoes}}']),
('package','doc','Pacote de serviços','contract',ARRAY['{{cliente}} contrata o pacote {{servico}}.

Itens incluídos
{{descricao}}

Valor de {{valor}}
{{condicoes}}']);

INSERT INTO "Template" (id,kind,title,category,body)
SELECT 'brief-' || segment,'brief',title,segment,ARRAY[question,'Qual é o objetivo principal?','Quais materiais já estão disponíveis?'] FROM (VALUES
('BARBERSHOP','Barbearia','Como são feitos os agendamentos?'),
('PROFESSIONAL','Profissional liberal','Quais serviços oferece?'),
('REALTOR','Corretor','Quais regiões e imóveis atende?'),
('OTHER','Geral','Quem é o público do negócio?')) AS t(segment,title,question);

INSERT INTO "Cadence" (id,name) VALUES ('warm','Aquecimento');
INSERT INTO "CadenceStep" ("cadenceId",day,title,text) VALUES
('warm',1,'Conhecer o perfil',NULL),('warm',2,'Interagir com um story',NULL),('warm',3,'Iniciar conversa','Olá, {{nome}}! Posso compartilhar uma ideia?'),('warm',5,'Retomar contato',NULL),('warm',8,'Encerrar sequência',NULL);
