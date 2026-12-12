-- ============================================================
-- Habita+ — Migration 002: Expandir categorias de denúncia
--
-- Substitui o enum report_category por text para permitir
-- adicionar novas categorias sem novas migrations de base de dados.
-- A validação fica exclusivamente na camada de aplicação (Zod).
-- ============================================================

-- Converter a coluna para text (o cast é implícito para enum → text)
ALTER TABLE public.reports ALTER COLUMN category TYPE text;

-- Remover o enum que já não é necessário
DROP TYPE public.report_category;
