import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

interface Props {
  titulo: string;
  setTitulo: (val: string) => void;
  descripcion: string;
  setDescripcion: (val: string) => void;
}

export function StepTitulo({ titulo, setTitulo, descripcion, setDescripcion }: Props) {
  return (
    <div className="space-y-3">
      <FormField label="Nombre del trabajo" htmlFor="titulo-trabajo" required>
        <Input
          type="text"
          id="titulo-trabajo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej: Reforma integral de cocina"
          className="w-full"
          autoFocus
        />
      </FormField>
      <FormField label="Descripción" htmlFor="descripcion-trabajo">
        <Textarea
          id="descripcion-trabajo"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Contá un poco de qué se trata (opcional)..."
          rows={2}
        />
      </FormField>
    </div>
  );
}
