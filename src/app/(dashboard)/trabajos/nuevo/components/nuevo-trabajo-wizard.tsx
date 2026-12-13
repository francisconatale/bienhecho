"use client";

import { Button } from "react-aria-components";
import { Wizard, WizardStepList, WizardStep, WizardPanels, WizardPanel } from "react-aria-components/Wizard";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNuevoTrabajo, questions } from "../hooks/use-nuevo-trabajo";
import { StepCliente } from "./step-cliente";
import { StepTitulo } from "./step-titulo";
import { StepDireccion } from "./step-direccion";
import { StepPresupuesto } from "./step-presupuesto";
import { StepFechas } from "./step-fechas";
import { StepResumen } from "./step-resumen";

export function NuevoTrabajoWizard() {
  const { state, actions } = useNuevoTrabajo();
  const { currentQ, question, isLast, canSave, canAdvance } = state;
  const { prev, next, handleSave, setCurrentQ } = actions;

  return (
    <Wizard
      selectedKey={question.id}
      onSelectionChange={(key) => {
        const idx = questions.findIndex((q) => q.id === key);
        if (idx !== -1) setCurrentQ(idx);
      }}
      className="bg-surface/70 dark:bg-surface/40 backdrop-blur-xl rounded-xl p-5 md:p-6 border border-outline-variant/20 shadow-sm"
    >
      <WizardStepList aria-label="Pasos del nuevo trabajo" className="flex items-center gap-1.5 mb-5">
        {questions.map((q, i) => (
          <WizardStep
            key={q.id}
            id={q.id}
            aria-label={`Paso ${i + 1}: ${q.question}`}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
              i <= currentQ ? "bg-primary" : "bg-on-surface/10"
            }`}
          >
            <span className="sr-only">{q.question}</span>
          </WizardStep>
        ))}
      </WizardStepList>

      <div className="min-h-[260px] flex flex-col">
        <div className="mb-2">
          <span className="text-[11px] font-bold text-on-surface-variant/40">
            Paso {currentQ + 1} de {questions.length}
          </span>
        </div>

        <h2 className="text-lg font-bold tracking-tight text-on-surface mb-1">
          {question.question}
        </h2>
        <p className="text-sm text-on-surface-variant/50 mb-5">
          {question.hint}
        </p>

        <WizardPanels className="flex-1">
          <WizardPanel id="cliente" className="space-y-3 outline-none">
            <StepCliente
              clients={state.clients}
              clienteId={state.clienteId}
              setClienteId={actions.setClienteId}
            />
          </WizardPanel>

          <WizardPanel id="titulo" className="space-y-3 outline-none">
            <StepTitulo
              titulo={state.titulo}
              setTitulo={actions.setTitulo}
              descripcion={state.descripcion}
              setDescripcion={actions.setDescripcion}
            />
          </WizardPanel>

          <WizardPanel id="direccion" className="space-y-3 outline-none">
            <StepDireccion
              direccion={state.direccion}
              setDireccion={actions.setDireccion}
            />
          </WizardPanel>

          <WizardPanel id="presupuesto" className="space-y-3 outline-none">
            <StepPresupuesto
              presupuesto={state.presupuesto}
              setPresupuesto={actions.setPresupuesto}
            />
          </WizardPanel>

          <WizardPanel id="fechas" className="space-y-3 outline-none">
            <StepFechas
              fechaInicio={state.fechaInicio}
              setFechaInicio={actions.setFechaInicio}
              fechaFinEstimada={state.fechaFinEstimada}
              setFechaFinEstimada={actions.setFechaFinEstimada}
            />
          </WizardPanel>

          <WizardPanel id="resumen" className="space-y-3 outline-none">
            <StepResumen state={state} />
            {state.submitError && (
              <p role="alert" className="text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-xl">
                {state.submitError}
              </p>
            )}
          </WizardPanel>
        </WizardPanels>
      </div>

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-outline-variant/10">
        <Button
          slot="previous"
          onPress={prev}
          isDisabled={currentQ === 0}
          className={`text-sm font-semibold transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded ${
            currentQ === 0
              ? "text-on-surface-variant/20 cursor-not-allowed"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          ← Anterior
        </Button>

        {!isLast ? (
          <Button
            slot="next"
            onPress={next}
            isDisabled={!canAdvance()}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
              canAdvance()
                ? "bg-primary text-on-primary shadow-sm shadow-primary/20 hover:bg-primary-dark tap-press"
                : "bg-on-surface/10 text-on-surface-variant/30 cursor-not-allowed"
            }`}
          >
            Siguiente
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
          </Button>
        ) : (
          <Button
            onPress={handleSave}
            isDisabled={!canSave || state.isLoading}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
              canSave && !state.isLoading
                ? "bg-primary text-on-primary shadow-sm shadow-primary/20 hover:bg-primary-dark tap-press"
                : "bg-on-surface/10 text-on-surface-variant/30 cursor-not-allowed"
            }`}
          >
            {state.isLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2.5} />
            )}
            {state.isLoading ? "Creando..." : "Crear Trabajo"}
          </Button>
        )}
      </div>
    </Wizard>
  );
}
