import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "./button";
import { Input, SearchInput } from "./input";
import { Textarea } from "./textarea";
import { Select } from "./select";
import { FormField } from "./form-field";
import { Toggle } from "./toggle";
import { SectionLabel } from "./section-label";

describe("UI Primitives", () => {
  it("renders Button variants with semantic tokens and tap-press", () => {
    const primaryHtml = renderToStaticMarkup(<Button variant="primary">Guardar</Button>);
    expect(primaryHtml).toContain("bg-primary");
    expect(primaryHtml).toContain("text-on-primary");
    expect(primaryHtml).toContain("tap-press");

    const dangerHtml = renderToStaticMarkup(<Button variant="danger">Eliminar</Button>);
    expect(dangerHtml).toContain("bg-error");
    expect(dangerHtml).toContain("text-on-error");

    const loadingHtml = renderToStaticMarkup(<Button isLoading>Cargando</Button>);
    expect(loadingHtml).toContain("disabled");
    expect(loadingHtml).toContain("animate-spin");
  });

  it("renders Input with 48px touch height and error state", () => {
    const defaultHtml = renderToStaticMarkup(<Input placeholder="Nombre" />);
    expect(defaultHtml).toContain("control-height");
    expect(defaultHtml).toContain("border-outline-variant/25");

    const errorHtml = renderToStaticMarkup(<Input error placeholder="Nombre" />);
    expect(errorHtml).toContain("border-error");
  });

  it("renders SearchInput with elevated card surface and leading icon", () => {
    const html = renderToStaticMarkup(<SearchInput placeholder="Buscar..." />);
    expect(html).toContain("shadow-card");
    expect(html).toContain("control-height");
    expect(html).toContain("<svg");
  });

  it("renders Toggle switch with accessible role and semantic active glow", () => {
    const offHtml = renderToStaticMarkup(
      <Toggle checked={false} onChange={() => {}} label="Modo oscuro" />
    );
    expect(offHtml).toContain('role="switch"');
    expect(offHtml).toContain('aria-checked="false"');

    const onHtml = renderToStaticMarkup(
      <Toggle checked={true} onChange={() => {}} label="Modo oscuro" />
    );
    expect(onHtml).toContain('aria-checked="true"');
    expect(onHtml).toContain("bg-primary");
    expect(onHtml).toContain("shadow-primary-glow");
  });

  it("renders SectionLabel consistently", () => {
    const html = renderToStaticMarkup(<SectionLabel label="Preferencias" />);
    expect(html).toContain("Preferencias");
    expect(html).toContain("text-on-surface-variant");
  });

  it("renders Textarea and Select with 16px base typography and error states", () => {
    const textareaHtml = renderToStaticMarkup(<Textarea error placeholder="Notas" />);
    expect(textareaHtml).toContain("text-base");
    expect(textareaHtml).toContain("border-error");

    const selectHtml = renderToStaticMarkup(
      <Select defaultValue="a">
        <option value="a">Opción A</option>
      </Select>
    );
    expect(selectHtml).toContain("control-height");
    expect(selectHtml).toContain("appearance-none");
    expect(selectHtml).toContain("<svg");
  });

  it("renders FormField with accessible label, required mark, and alert error", () => {
    const html = renderToStaticMarkup(
      <FormField label="Nombre" htmlFor="field-nombre" required error="Campo obligatorio" errorId="field-nombre-err">
        <Input id="field-nombre" error />
      </FormField>
    );
    expect(html).toContain('for="field-nombre"');
    expect(html).toContain("*");
    expect(html).toContain('role="alert"');
    expect(html).toContain("Campo obligatorio");
  });
});
