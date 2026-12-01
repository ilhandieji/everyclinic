-- Outcomes of an accepted request, set by the physician after the visit window.
ALTER TYPE "service_request_status" ADD VALUE IF NOT EXISTS 'completed';
ALTER TYPE "service_request_status" ADD VALUE IF NOT EXISTS 'no_show';
