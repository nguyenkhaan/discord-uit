-- Align indexes on existing report and report_evidence tables (no duplicate columns).
-- 1. Prevent duplicate active reports (OPEN / IN_REVIEW) from the same reporter for the same target.
CREATE UNIQUE INDEX IF NOT EXISTS uq_report_active_reporter_target
    ON public.report (reported_by_user_id, target_type, target_id)
    WHERE status IN ('OPEN', 'IN_REVIEW');

-- 2. Speed up duplicate-report counting and lookup by (target_type, target_id).
CREATE INDEX IF NOT EXISTS idx_report_target
    ON public.report (target_type, target_id);

-- 3. Speed up fetching the latest evidence snapshot per report.
CREATE INDEX IF NOT EXISTS idx_report_evidence_report_captured_at
    ON public.report_evidence (report_id, captured_at DESC);
