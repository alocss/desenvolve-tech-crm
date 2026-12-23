BEGIN;
-- AlterTable
ALTER TABLE "Template" ADD COLUMN     "controls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "intro" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "niche" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "details" JSONB,
ADD COLUMN     "publicToken" TEXT;

-- AlterTable
ALTER TABLE "Brief" ADD COLUMN     "controls" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "intro" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "leadId" TEXT,
ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "publicToken" TEXT,
ADD COLUMN     "submittedAt" TIMESTAMP(3),
ALTER COLUMN "clientId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Sprint" (
    "id" TEXT NOT NULL,
    "start" TEXT NOT NULL,
    "niches" TEXT[],
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sprint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SprintDay" (
    "id" TEXT NOT NULL,
    "sprintId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "plan" JSONB NOT NULL,
    "checked" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "notes" TEXT NOT NULL DEFAULT '',
    "completedAt" TIMESTAMP(3),
    "count" INTEGER,
    "enrolled" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SprintDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SprintLead" (
    "dayId" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,

    CONSTRAINT "SprintLead_pkey" PRIMARY KEY ("dayId","leadId")
);

-- CreateIndex
CREATE UNIQUE INDEX "SprintDay_sprintId_number_key" ON "SprintDay"("sprintId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "Document_publicToken_key" ON "Document"("publicToken");

-- CreateIndex
CREATE UNIQUE INDEX "Brief_publicToken_key" ON "Brief"("publicToken");

-- AddForeignKey
ALTER TABLE "Brief" ADD CONSTRAINT "Brief_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brief" ADD CONSTRAINT "Brief_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SprintDay" ADD CONSTRAINT "SprintDay_sprintId_fkey" FOREIGN KEY ("sprintId") REFERENCES "Sprint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SprintLead" ADD CONSTRAINT "SprintLead_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "SprintDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SprintLead" ADD CONSTRAINT "SprintLead_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
UPDATE "Brief" b SET "leadId"=c."leadId" FROM "Client" c WHERE b."clientId"=c.id;
ALTER TABLE "Brief" ADD CONSTRAINT "Brief_target" CHECK ("clientId" IS NOT NULL OR "leadId" IS NOT NULL);
ALTER TABLE "SprintDay" ADD CONSTRAINT "SprintDay_range" CHECK ("number" BETWEEN 1 AND 31);

INSERT INTO "Template" (id,kind,title,category,body,intro,controls,niche) VALUES
('terms-21','terms','Contrato de serviços','contract',ARRAY['Objeto
{{customer}} contrata {{provider}} para {{serviceType}}. Trabalho previsto: {{scope}}.','Entregas incluídas
Fazem parte do serviço: {{included}}.','Fora do escopo
Ficam de fora: {{excluded}}. Itens adicionais dependem de orçamento aprovado por escrito.','Obrigações do contratado
O contratado executará as entregas, comunicará impedimentos e informará o andamento pelo canal acordado.','Obrigações do cliente
O cliente fornecerá informações corretas, acessos e materiais que tenha autorização para utilizar.','Prazos
Prazo de entrega: {{deadline}}. A contagem começa com a confirmação da entrada e o recebimento dos materiais necessários.','Aprovações
O cliente terá {{approvalDays}} dias para avaliar cada etapa. Havendo atraso no envio de materiais ou respostas, as partes combinarão novo cronograma.','Investimento
Valor total de {{amountCents}}, com entrada de {{depositCents}}. Forma de pagamento e vencimentos: {{payment}}.','Atrasos
Em caso de atraso, a parte afetada notificará a outra para regularização e ajuste do cronograma antes de eventual suspensão.','Revisões
Estão incluídas {{revisions}} rodadas de revisão. As solicitações serão consolidadas por etapa.','Alterações
Mudanças de escopo após aprovação exigem acordo escrito sobre prazo e custo antes de iniciar o trabalho adicional.','Entrega
O contratado disponibilizará as entregas para conferência e registrará o aceite ou as pendências por escrito.','Garantia
A garantia contratual de {{warrantyDays}} dias após a entrega cobre correções do escopo aprovado, preservados os direitos legais aplicáveis.','Domínio e hospedagem
O cliente responde pelo registro, renovação e custo do domínio e da hospedagem, salvo inclusão expressa no escopo.','Serviços de terceiros
Licenças, integrações e assinaturas de terceiros deverão ser aprovadas antes da contratação e serão pagas pelo cliente quando não incluídas no preço.','Propriedade intelectual
Cada parte conserva os direitos sobre materiais preexistentes. A licença das entregas segue as condições abaixo, respeitadas as licenças de terceiros.','Licença e portfólio
Condições de uso: {{license}}. Exibição em portfólio: {{portfolio}}. Dados pessoais e informações confidenciais não serão publicados.','Confidencialidade
As partes protegerão dados, senhas e informações reservadas, usando-os apenas na execução do serviço e pelo tempo necessário.','Rescisão e multa
A rescisão será comunicada por escrito, com apuração proporcional das entregas, valores pagos e despesas aprovadas. Multa acordada: {{penalty}}.','Responsabilidade e foro
Cada parte responde pelos danos diretos que causar, observados os limites permitidos por lei. As partes buscarão solução amigável. Foro indicado: {{forum}}, respeitada a competência legal aplicável.','Assinaturas
{{signCity}}, {{signDate}}. Ao assinar, cliente e contratado confirmam as condições deste instrumento.']::text[],'',ARRAY[]::text[],''),
('form-institutional','brief','Site institucional','OTHER',ARRAY['Nome da empresa','O que a empresa faz','Serviços oferecidos','Público-alvo','Objetivo do site','Páginas desejadas','Já tem logo ou identidade visual?','Cores e estilo desejados','Sites de referência','Já tem textos e fotos prontos?','WhatsApp','E-mail','Link da pasta de materiais']::text[],'Conte um pouco sobre o seu projeto. As respostas vão orientar nosso trabalho.',ARRAY['text','long','long','long','one|Apresentar a empresa|Gerar contatos|Vender|Outro','many|Início|Sobre|Serviços|Portfólio|Blog|Contato|Outra','one|Sim|Não|Em criação','long','long','one|Sim|Não|Em parte','tel','email','url']::text[],''),
('form-landing','brief','Landing page','OTHER',ARRAY['Produto ou serviço da página','Oferta principal','Público-alvo','Dor ou benefício central','Preço e condições','Garantia ou bônus','Depoimentos ou provas','Chamada para ação desejada','Já tem textos?','E-mail','WhatsApp ou link de materiais']::text[],'Conte um pouco sobre o seu projeto. As respostas vão orientar nosso trabalho.',ARRAY['text','long','long','long','text','text','long','one|WhatsApp|Formulário|Compra','one|Sim|Não|Em parte','email','text']::text[],''),
('form-shop','brief','Loja virtual','OTHER',ARRAY['O que você vende?','Quantos produtos no começo?','Já tem fotos dos produtos?','Pagamentos','Frete','Tem CNPJ?','Quem vai cuidar da loja','E-mail','WhatsApp','Link da pasta com fotos']::text[],'Conte um pouco sobre o seu projeto. As respostas vão orientar nosso trabalho.',ARRAY['long','one|Até 10|11–30|31–100|+100','one|Todas|Algumas|Não','many|Pix|Cartão|Boleto|Mercado Pago|PagSeguro|Não sei','many|Correios|Transportadora|Própria|Retirada|Grátis','one|Sim|Não|Abrindo','text','email','tel','url']::text[],''),
('prompt-01','prompt','Carrossel portfólio','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-02','prompt','Capa Carrossel Arquitetura','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Arquitetura'),
('prompt-03','prompt','Portfólio Scroll longo (médico)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Medicina'),
('prompt-04','prompt','Portfólio Scroll longo (advocacia)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Advocacia'),
('prompt-05','prompt','Portfólio Scroll longo (nutri)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Nutrição'),
('prompt-06','prompt','Portfólio scroll longo','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-07','prompt','Capa carrossel psicólogo','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Psicologia'),
('prompt-08','prompt','Capa carrossel Arquiteta','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Arquitetura'),
('prompt-09','prompt','Portfólio Médico (cardiologista)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Cardiologia'),
('prompt-10','prompt','Portfólio Landing Page (nutrição)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Nutrição'),
('prompt-11','prompt','Carrossel portfólio (advocacia)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Advocacia'),
('prompt-12','prompt','Carrossel portfólio Dani (dermatologia)','Post de feed',ARRAY['']::text[],'',ARRAY[]::text[],'Dermatologia'),
('prompt-13','prompt','Banner hero arquiteta • 1','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Arquitetura'),
('prompt-14','prompt','Banner hero arquiteta • 2','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Arquitetura'),
('prompt-15','prompt','Banner sobre (arquitetura)','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Arquitetura'),
('prompt-16','prompt','Hero neon','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-17','prompt','Quem sou eu (sobre mim)','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-18','prompt','Banner hero com pix','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-19','prompt','Banner hero feminino (saúde)','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Saúde'),
('prompt-20','prompt','Banner hero mulher (direito)','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Direito'),
('prompt-21','prompt','Banner hero mulher','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-22','prompt','Banner hero (médico)','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Medicina'),
('prompt-23','prompt','Sobre mim (quem sou)','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-24','prompt','Banner quem sou','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral'),
('prompt-25','prompt','Banner homem de terno','Banner',ARRAY['']::text[],'',ARRAY[]::text[],'Geral');

DO $$
BEGIN
 IF current_schema()='crm' AND EXISTS (SELECT FROM pg_roles WHERE rolname='crm_app') THEN
  GRANT SELECT, INSERT, UPDATE ON "Sprint", "SprintDay" TO crm_app;
  GRANT SELECT, INSERT, DELETE ON "SprintLead" TO crm_app;
  GRANT UPDATE ("publicToken") ON "Document" TO crm_app;
 END IF;
END $$;
COMMIT;
