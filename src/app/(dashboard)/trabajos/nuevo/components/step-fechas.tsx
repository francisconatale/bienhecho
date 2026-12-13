import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

interface Props {
  fechaInicio: string;
  setFechaInicio: (val: string) => void;
  fechaFinEstimada: string;
  setFechaFinEstimada: (val: string) => void;
}

export function StepFechas({ fechaInicio, setFechaInicio, fechaFinEstimada, setFechaFinEstimada }: Props) {
  return (
    <div className="space-y-3">
      <FormField label="Fecha de inicio" htmlFor="fecha-inicio-trabajo">
        <Input
          id="fecha-inicio-trabajo"
          type="date"
          value={fechaInicio}
          onChange={(e) => setFechaInicio(e.target.value)}
          className="w-full"
          autoFocus
        />
      </FormField>
      <FormField label="Fecha fin estimada" htmlFor="fecha-fin-trabajo">
        <Input
          id="fecha-fin-trabajo"
          type="date"
          value={fechaFinEstimada}
          onChange={(e) => setFechaFinEstimada(e.target.value)}
          className="w-full"
        />
      </FormField>
    </div>
  );
}
