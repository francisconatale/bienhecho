import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".test.ts") && !entry.name.endsWith(".test.tsx")) {
      files.push(fullPath);
    }
  }

  return files;
}

function isExcludedFromUiScan(filePath: string): boolean {
  const rel = path.relative(SRC_DIR, filePath).replace(/\\/g, "/");
  return (
    rel.startsWith("components/budgets/") ||
    rel.startsWith("features/trabajos/pdf/")
  );
}

describe("Design System tokens & consistency", () => {
  const globalsCss = fs.readFileSync(path.join(SRC_DIR, "app/globals.css"), "utf8");
  const uiFiles = collectSourceFiles(SRC_DIR).filter((f) => !isExcludedFromUiScan(f));

  it("defines semantic color, elevation, and touch utilities in globals.css", () => {
    const requiredTokens = [
      "--color-primary",
      "--color-on-primary",
      "--color-error",
      "--color-on-error",
      "--color-warning",
      "--color-warning-container",
      "--color-on-warning-container",
      "--color-info",
      "--color-info-container",
      "--color-on-info-container",
      "--shadow-control",
      "--shadow-card",
      "--shadow-card-hover",
      "--shadow-panel",
      "--shadow-sheet",
      "--shadow-primary-glow",
      "--press-scale",
      "--press-scale-subtle",
      "--press-duration",
      "--press-ease",
      "--tap-surface",
      "--hover-surface",
      "--tap-opacity",
      "--focus-ring-width",
      "--focus-ring-color",
      "--disabled-opacity",
      "--radius-card",
      "--radius-sheet",
      "--radius-pill",
      "--border-hairline",
      "--border-subtle",
      "--border-control",
      "--surface-tint",
      "--surface-glass-bg",
      "--touch-target",
      "--control-height",
      "--container-detail",
      "--container-page",
      "--container-wide",
    ];

    for (const token of requiredTokens) {
      expect(globalsCss).toContain(token);
    }

    expect(globalsCss).toContain("touch-action: manipulation");
    expect(globalsCss).toContain("-webkit-tap-highlight-color: transparent");
    expect(globalsCss).toContain("@utility tap-surface");
    expect(globalsCss).toContain("@utility hover-surface");
    expect(globalsCss).toContain("@utility tap-opacity");
    expect(globalsCss).toContain("@utility focus-ring");
    expect(globalsCss).toContain("@utility tap-press");
    expect(globalsCss).toContain("@utility tap-press-subtle");
    expect(globalsCss).toContain("@utility hit-padding");
    expect(globalsCss).toContain("@utility surface-card");
    expect(globalsCss).toContain("@utility surface-section");
    expect(globalsCss).toContain("@utility surface-glass");
    expect(globalsCss).toContain("@utility surface-tint");
    expect(globalsCss).toContain("@utility touch-target");
    expect(globalsCss).toContain("@utility control-height");
    expect(globalsCss).toContain("@utility container-detail");
    expect(globalsCss).toContain("@utility container-page");
    expect(globalsCss).toContain("@utility container-wide");
    expect(globalsCss).toContain("@utility text-label");
    expect(globalsCss).toContain("@utility text-body-sm");
    expect(globalsCss).toContain("@utility text-row-title");
  });

  it("has no hardcoded Tailwind palette color classes in app UI", () => {
    const paletteRegex = /\b(bg|text|border|ring|divide)-(gray|slate|zinc|neutral|stone|red|green|emerald|blue|sky|indigo|amber|yellow|orange)-[0-9]{2,3}\b/;
    const offenders: string[] = [];

    for (const file of uiFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (paletteRegex.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("has no arbitrary shadow-[...] utilities outside globals.css", () => {
    const offenders: string[] = [];

    for (const file of uiFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/shadow-\[/.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("uses unified tap-press utilities instead of ad-hoc active:scale-* classes", () => {
    const offenders: string[] = [];

    for (const file of uiFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/(?<![-\w])active:scale-/.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("pairs bg-primary with text-on-primary instead of text-white", () => {
    const offenders: string[] = [];

    for (const file of uiFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/bg-primary\s+text-white\b/.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("uses Select primitive instead of raw <select> elements in features/app", () => {
    const offenders: string[] = [];

    for (const file of uiFiles) {
      const rel = path.relative(SRC_DIR, file).replace(/\\/g, "/");
      if (rel === "components/ui/select.tsx") continue;
      const content = fs.readFileSync(file, "utf8");
      if (/<select\b/.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("uses Input/Textarea primitives instead of raw .input-field class in TSX", () => {
    const offenders: string[] = [];

    for (const file of uiFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/\binput-field\b/.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("enforces Clients tap parity (tap-surface + md: hover guard) on detail-section list rows and documents it in DESIGN.md", () => {
    const designMd = fs.readFileSync(path.join(ROOT, "DESIGN.md"), "utf8");
    expect(designMd).toContain("The Clients Tap Parity Rule");
    expect(designMd).toContain("tap-surface");

    const rowFiles = [
      "app/(dashboard)/trabajos/[id]/components/material-item.tsx",
      "app/(dashboard)/trabajos/[id]/components/task-item.tsx",
      "app/(dashboard)/trabajos/[id]/components/job-summary-cards.tsx",
      "features/tareas/components/tarea-item.tsx",
      "components/ui/data-table.tsx",
      "features/perfil/components/account-section.tsx",
    ];

    for (const rel of rowFiles) {
      const content = fs.readFileSync(path.join(SRC_DIR, rel), "utf8");
      expect(content, `${rel} must use tap-surface for mobile tap parity`).toContain("tap-surface");
      expect(content, `${rel} must guard row hover:bg-primary/5 with md:`).not.toMatch(/(?<!md:)hover:bg-primary\/5/);
    }

    const clientDetail = fs.readFileSync(path.join(SRC_DIR, "features/clientes/components/client-detail-pane.tsx"), "utf8");
    expect(clientDetail).toContain("/trabajos/${job.id}");

    const staleRouteOffenders: string[] = [];
    for (const file of uiFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/\/trabajos\?id=|\/clientes\?clienteId=/.test(content)) {
        staleRouteOffenders.push(path.relative(ROOT, file));
      }
    }
    expect(staleRouteOffenders).toEqual([]);
  });

  it("has no Suspense fallback={null} in dashboard routes or features", () => {
    const offenders: string[] = [];
    for (const file of uiFiles) {
      const rel = path.relative(SRC_DIR, file).replace(/\\/g, "/");
      if (!rel.startsWith("app/(dashboard)/") && !rel.startsWith("features/")) continue;
      const content = fs.readFileSync(file, "utf8");
      if (/Suspense\s+fallback=\{null\}/.test(content)) {
        offenders.push(path.relative(ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("ensures every dashboard route segment has a sibling loading.tsx and no loading-null flickers", () => {
    const dashboardDir = path.join(SRC_DIR, "app", "(dashboard)");
    const pageFiles = collectSourceFiles(dashboardDir).filter((f) => path.basename(f) === "page.tsx");
    const missingLoading: string[] = [];

    for (const pageFile of pageFiles) {
      const loadingFile = path.join(path.dirname(pageFile), "loading.tsx");
      if (!fs.existsSync(loadingFile)) {
        missingLoading.push(path.relative(ROOT, pageFile));
      }
    }
    expect(missingLoading).toEqual([]);

    const noNullLoadingFiles = [
      "features/tareas/components/tareas-content.tsx",
      "app/(dashboard)/trabajos/[id]/components/task-detail-panel.tsx",
    ];
    for (const rel of noNullLoadingFiles) {
      const content = fs.readFileSync(path.join(SRC_DIR, rel), "utf8");
      expect(content, `${rel} must not return null while isLoading`).not.toMatch(/isLoading\s*\?\s*null|if\s*\(\s*isLoading\s*\)\s*return\s+null/);
    }
  });

  it("has no arbitrary text-[...px] font sizes outside PDF print preview", () => {
    const offenders: Array<{ file: string; match: string }> = [];
    for (const file of uiFiles) {
      if (file.endsWith("BudgetPreview.tsx")) continue;
      const content = fs.readFileSync(file, "utf8");
      const matches = content.match(/\btext-\[[0-9]+px\]/g);
      if (matches) {
        for (const m of matches) {
          offenders.push({ file: path.relative(ROOT, file), match: m });
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("keeps --font-mono distinct from --font-inter in globals.css", () => {
    const globals = fs.readFileSync(path.join(SRC_DIR, "app", "globals.css"), "utf8");
    expect(globals).not.toMatch(/--font-mono:\s*var\(--font-inter\)/);
  });
});
