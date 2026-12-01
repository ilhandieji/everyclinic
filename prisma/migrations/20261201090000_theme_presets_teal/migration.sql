-- Palette moved from warm clay to clean teal: rename presets in place so stored choices survive.
ALTER TYPE "ThemePreset" RENAME VALUE 'terracotta' TO 'teal';
ALTER TYPE "ThemePreset" RENAME VALUE 'plum' TO 'mint';
ALTER TABLE "site_settings" ALTER COLUMN "theme_preset" SET DEFAULT 'teal';
