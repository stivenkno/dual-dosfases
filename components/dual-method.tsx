"use client";

import { useState, useCallback } from "react";
import { ProblemInput } from "@/components/problem-input";
import { ResultsDisplay } from "@/components/results-display";
import {
  Problem,
  SimplexResult,
  solveDual,
  dualExample,
} from "@/lib/simplex";

export function DualMethod() {
  const [result, setResult] = useState<
    (SimplexResult & { primalProblem: string; dualProblem: string }) | null
  >(null);
  const [currentProblem, setCurrentProblem] = useState<Problem | undefined>(
    undefined
  );

  const handleSolve = useCallback((problem: Problem) => {
    const result = solveDual(problem);
    setResult(result);
  }, []);

  const handleClear = useCallback(() => {
    setResult(null);
    setCurrentProblem(undefined);
  }, []);

  const handleLoadExample = useCallback(() => {
    setCurrentProblem(dualExample);
    const res = solveDual(dualExample);
    setResult(res);
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-secondary/30 border border-border rounded-lg p-4">
        <h3 className="font-semibold text-foreground mb-2">
          Acerca del Método Dual
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          El método dual permite resolver un problema de programación lineal
          transformándolo a su problema dual equivalente. Cada problema primal
          tiene un dual asociado, y ambos comparten el mismo valor óptimo de la
          función objetivo. Este método es útil cuando el dual es más fácil de
          resolver que el primal.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4 text-foreground">
            Entrada del Problema
          </h3>
          <ProblemInput
            onSolve={handleSolve}
            onClear={handleClear}
            onLoadExample={handleLoadExample}
            defaultProblem={currentProblem}
          />
        </div>

        <div className="lg:border-l lg:border-border lg:pl-6">
          <h3 className="text-lg font-semibold mb-4 text-foreground">
            Resultados
          </h3>
          {result ? (
            <ResultsDisplay result={result} showDualConversion />
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
              <p className="text-center">
                Ingresa un problema y haz clic en{" "}
                <span className="font-medium">&quot;Resolver&quot;</span>
                <br />
                para ver los resultados
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
