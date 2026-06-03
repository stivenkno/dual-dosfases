"use client";

import { SimplexResult } from "@/lib/simplex";
import { SimplexTable } from "@/components/simplex-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";

interface ResultsDisplayProps {
  result: SimplexResult;
  showDualConversion?: boolean;
}

export function ResultsDisplay({
  result,
  showDualConversion = false,
}: ResultsDisplayProps) {
  const {
    success,
    optimal,
    unbounded,
    infeasible,
    objectiveValue,
    solution,
    tableaux,
    primalProblem,
    dualProblem,
  } = result;

  return (
    <div className="space-y-6">
      {/* Status Badge */}
      <div className="flex items-center gap-2">
        {optimal && (
          <Badge
            variant="default"
            className="bg-accent text-accent-foreground gap-1"
          >
            <CheckCircle2 className="h-3 w-3" />
            Solución Óptima Encontrada
          </Badge>
        )}
        {unbounded && (
          <Badge variant="destructive" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            Problema No Acotado
          </Badge>
        )}
        {infeasible && (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Problema Infactible
          </Badge>
        )}
      </div>

      {/* Dual Conversion Display */}
      {showDualConversion && primalProblem && dualProblem && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Problema Primal</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm font-mono whitespace-pre-wrap bg-secondary/50 p-3 rounded-lg text-foreground">
                {primalProblem}
              </pre>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ChevronRight className="h-4 w-4" />
                Problema Dual
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm font-mono whitespace-pre-wrap bg-secondary/50 p-3 rounded-lg text-foreground">
                {dualProblem}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Solution Summary */}
      {optimal && objectiveValue && solution && (
        <Card className="border-accent/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-accent">
              Resultado Final
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-accent/10 rounded-lg">
              <div className="text-center">
                <span className="text-sm text-muted-foreground">
                  Valor óptimo de Z
                </span>
                <div className="text-3xl font-bold text-accent font-mono">
                  {objectiveValue.toString()}
                </div>
                {objectiveValue.denominator !== 1 && (
                  <div className="text-sm text-muted-foreground">
                    ≈ {objectiveValue.toNumber().toFixed(4)}
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {solution.map((s, i) => (
                <div key={i} className="p-3 bg-secondary/50 rounded-lg text-center">
                  <span className="text-sm text-muted-foreground font-medium">
                    {s.variable}
                  </span>
                  <div className="text-lg font-bold text-foreground font-mono">
                    {s.value.toString()}
                  </div>
                  {s.value.denominator !== 1 && (
                    <div className="text-xs text-muted-foreground">
                      ≈ {s.value.toNumber().toFixed(4)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Iteration Tables */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Procedimiento Paso a Paso</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {tableaux.map((tableau, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  {tableau.phase === 1
                    ? "Fase 1"
                    : tableau.phase === 2
                    ? "Fase 2"
                    : ""}
                  {tableau.iteration > 0
                    ? ` - Iteración ${tableau.iteration}`
                    : " - Tabla Inicial"}
                </Badge>
                {tableau.pivotRow !== undefined &&
                  tableau.pivotCol !== undefined && (
                    <span className="text-sm text-muted-foreground">
                      Pivote: fila {tableau.pivotRow + 1}, columna{" "}
                      {tableau.variableNames[tableau.pivotCol]}
                    </span>
                  )}
              </div>
              {tableau.explanation && (
                <p className="text-sm text-muted-foreground italic">
                  {tableau.explanation}
                </p>
              )}
              <SimplexTable
                tableau={tableau}
                showPivot={
                  tableau.pivotRow !== undefined &&
                  tableau.pivotCol !== undefined
                }
              />
              {/* Basic and Non-basic variables */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">
                    Variables Básicas:{" "}
                  </span>
                  <span className="font-mono text-foreground">
                    {tableau.basicVariables
                      .map((v) => tableau.variableNames[v])
                      .join(", ")}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Variables No Básicas:{" "}
                  </span>
                  <span className="font-mono text-foreground">
                    {tableau.nonBasicVariables
                      .map((v) => tableau.variableNames[v])
                      .join(", ")}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Error Messages */}
      {unbounded && (
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-destructive">
                  Problema No Acotado
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  No existe un valor finito para la función objetivo. Esto
                  ocurre cuando las restricciones no limitan suficientemente el
                  espacio de soluciones.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {infeasible && (
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-destructive">
                  Problema Infactible
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  No existe una región factible. Las restricciones son
                  contradictorias y no pueden satisfacerse simultáneamente.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
