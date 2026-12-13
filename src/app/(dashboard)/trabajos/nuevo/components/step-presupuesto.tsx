import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

interface Props {
  presupuesto: string;
  setPresupuesto: (val: string) => void;
}

export function StepPresupuesto({ presupuesto, setPresupuesto }: Props) {
  return (
    <FormField label="Presupuesto estimado" htmlFor="presupuesto">
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-on-surface-variant/50 pointer-events-none">
          $
        </span>
        <Input
          type="number"
          id="presupuesto"
          inputMode="decimal"
          value={presupuesto}
          onChange={(e) => setPresupuesto(e.target.value)}
          placeholder="0"
          min={0}
          className="w-full pl-8"
          autoFocus
        />
      </div>
    </FormField>
  );
}
