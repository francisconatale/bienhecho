import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

interface Props {
  direccion: string;
  setDireccion: (val: string) => void;
}

export function StepDireccion({ direccion, setDireccion }: Props) {
  return (
    <FormField label="Dirección del trabajo" htmlFor="direccion-trabajo">
      <Input
        type="text"
        id="direccion-trabajo"
        value={direccion}
        onChange={(e) => setDireccion(e.target.value)}
        placeholder="Av. Corrientes 1234"
        className="w-full"
        autoFocus
      />
    </FormField>
  );
}
