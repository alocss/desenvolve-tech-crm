-- Supabase uses separate migration and runtime roles. Local Prisma can use one owner.
DO $$
BEGIN
  IF current_schema() = 'crm' AND EXISTS (SELECT FROM pg_roles WHERE rolname = 'crm_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON "Cadence", "CadenceStep", "Template", "Project", "Brief" TO crm_app;
    GRANT SELECT, INSERT ON "Document" TO crm_app;
    GRANT SELECT ON "Administrator" TO crm_app;
    CREATE POLICY "read_active_administrators" ON "Administrator" FOR SELECT TO crm_app USING ("active");
  END IF;
END
$$;
