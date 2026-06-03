"use client";

import { useState, useCallback } from "react";
import { ProblemInput } from "@/components/problem-input";
import { ResultsDisplay } from "@/components/results-display";
import {
  Problem,
  SimplexResult,
  solveTwoPhase,
  twoPhaseExample,
  formatProblem,
} from "@/lib/simplex";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TwoPhaseMethod() {
  const [result, setResult] = useState<SimplexResult | null>(null);
  const [problemDescription, setProblemDescription] = useState<string | null>(
    null
  );
  const [currentProblem, setCurrentProblem] = useState<Problem | undefined>(
    undefined
  );
  const [standardFormInfo, setStandardFormInfo] = useState<string | null>(null);

  const handleSolve = useCallback((problem: Problem) => {
    setProblemDescription(formatProblem(problem));
    
    // Generate standard form description
    const hasGe = problem.constraints.some((c) => c.operator === ">=");
    const hasEq = problem.constraints.some((c) => c.operator === "=");
    const hasLe = problem.constraints.some((c) => c.operator === "<=");

    let info = "Conversión a forma estándar:\n\n";
    
    if (hasLe) {
      info += "• Restricciones ≤: Se agrega variable de holgura (s)\n";
    }
    if (hasGe) {
      info += "• Restricciones ≥: Se resta variable de exceso (e) y se agrega variable artificial (a)\n";
    }
    if (hasEq) {
      info += "• Restricciones =: Se agrega variable artificial (a)\n";
    }

    info += "\nVariables agregadas:\n";
    
    let slackCount = 0;
    let excessCount = 0;
    let artificialCount = 0;

    problem.constraints.forEach((c, i) => {
      if (c.operator === "<=") {
        slackCount++;
        info += `  Restricción ${i + 1}: +s${slackCount} (holgura)\n`;
      } else if (c.operator === ">=") {
        excessCount++;
        artificialCount++;
        info += `  Restricción ${i + 1}: -e${excessCount} (exceso), +a${artificialCount} (artificial)\n`;
      } else {
        artificialCount++;
        info += `  Restricción ${i + 1}: +a${artificialCount} (artificial)\n`;
      }
    });

    if (artificialCount > 0) {
      info += `\nFase 1: Minimizar W = ${Array.from(
        { length: artificialCount },
        (_, i) => `a${i + 1}`
      ).join(" + ")}`;
      info += "\n(Objetivo: hacer W = 0 para encontrar solución básica factible)\n";
      info += "\nFase 2: Optimizar función objetivo original";
    }

    setStandardFormInfo(info);

    const result = solveTwoPhase(problem);
    setResult(result);
  }, []);

  const handleClear = useCallback(() => {
    setResult(null);
    setProblemDescription(null);
    setStandardFormInfo(null);
    setCurrentProblem(undefined);
  }, []);

  const handleLoadExample = useCallback(() => {
    setCurrentProblem(twoPhaseExample);
    handleSolve(twoPhaseExample);
  }, [handleSolve]);

  return (
    <div className="space-y-6">
      <div className="bg-secondary/30 border border-border rounded-lg p-4">
        <h3 className="font-semibold text-foreground mb-2">
          Acerca del Método de Dos Fases
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          El método de dos fases se utiliza cuando el problema tiene
          restricciones de tipo ≥ o =. En la{" "}
          <span className="font-medium">Fase 1</span>, se minimiza la suma de
          las variables artificiales para encontrar una solución básica
          factible. Si el mínimo es cero, existe una solución factible y se
          procede a la <span className="font-medium">Fase 2</span>, donde se
          optimiza la función objetivo original.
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
            <div className="space-y-6">
              {/* Original Problem */}
              {problemDescription && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Problema Original
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-sm font-mono whitespace-pre-wrap bg-secondary/50 p-3 rounded-lg text-foreground">
                      {problemDescription}
                    </pre>
                  </CardContent>
                </Card>
              )}

              {/* Standard Form Info */}
              {standardFormInfo && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Forma Estándar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-sm font-mono whitespace-pre-wrap bg-secondary/50 p-3 rounded-lg text-foreground">
                      {standardFormInfo}
                    </pre>
                  </CardContent>
                </Card>
              )}

              <ResultsDisplay result={result} />
            </div>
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
