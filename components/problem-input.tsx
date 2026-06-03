"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Play, RotateCcw, BookOpen } from "lucide-react";
import {
  Problem,
  OptimizationType,
  ConstraintOperator,
  Constraint,
} from "@/lib/simplex";

interface ProblemInputProps {
  onSolve: (problem: Problem) => void;
  onClear: () => void;
  onLoadExample: () => void;
  defaultProblem?: Problem;
}

export function ProblemInput({
  onSolve,
  onClear,
  onLoadExample,
  defaultProblem,
}: ProblemInputProps) {
  const [type, setType] = useState<OptimizationType>(
    defaultProblem?.type || "max"
  );
  const [numVariables, setNumVariables] = useState<number>(
    defaultProblem?.numVariables || 2
  );
  const [objectiveCoefficients, setObjectiveCoefficients] = useState<string[]>(
    defaultProblem?.objectiveCoefficients.map(String) || ["", ""]
  );
  const [constraints, setConstraints] = useState<
    { coefficients: string[]; operator: ConstraintOperator; rhs: string }[]
  >(
    defaultProblem?.constraints.map((c) => ({
      coefficients: c.coefficients.map(String),
      operator: c.operator,
      rhs: c.rhs.toString(),
    })) || [{ coefficients: ["", ""], operator: "<=", rhs: "" }]
  );

  // Sync state when defaultProblem changes
  useEffect(() => {
    if (defaultProblem) {
      setType(defaultProblem.type);
      setNumVariables(defaultProblem.numVariables);
      setObjectiveCoefficients(defaultProblem.objectiveCoefficients.map(String));
      setConstraints(
        defaultProblem.constraints.map((c) => ({
          coefficients: c.coefficients.map(String),
          operator: c.operator,
          rhs: c.rhs.toString(),
        }))
      );
    }
  }, [defaultProblem]);

  const updateNumVariables = useCallback((newNum: number) => {
    if (newNum < 1 || newNum > 10) return;
    setNumVariables(newNum);
    setObjectiveCoefficients((prev) => {
      const newCoefs = [...prev];
      while (newCoefs.length < newNum) newCoefs.push("");
      return newCoefs.slice(0, newNum);
    });
    setConstraints((prev) =>
      prev.map((c) => {
        const newCoefs = [...c.coefficients];
        while (newCoefs.length < newNum) newCoefs.push("");
        return { ...c, coefficients: newCoefs.slice(0, newNum) };
      })
    );
  }, []);

  const addConstraint = useCallback(() => {
    setConstraints((prev) => [
      ...prev,
      {
        coefficients: Array(numVariables).fill(""),
        operator: "<=" as ConstraintOperator,
        rhs: "",
      },
    ]);
  }, [numVariables]);

  const removeConstraint = useCallback((index: number) => {
    setConstraints((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateConstraint = useCallback(
    (
      index: number,
      field: "coefficients" | "operator" | "rhs",
      value: string | string[] | ConstraintOperator,
      coefIndex?: number
    ) => {
      setConstraints((prev) =>
        prev.map((c, i) => {
          if (i !== index) return c;
          if (field === "coefficients" && typeof coefIndex === "number") {
            const newCoefs = [...c.coefficients];
            newCoefs[coefIndex] = value as string;
            return { ...c, coefficients: newCoefs };
          }
          return { ...c, [field]: value };
        })
      );
    },
    []
  );

  const handleSolve = () => {
    const problem: Problem = {
      type,
      objectiveCoefficients: objectiveCoefficients.map((c) =>
        parseFloat(c) || 0
      ),
      constraints: constraints.map((c) => ({
        coefficients: c.coefficients.map((coef) => parseFloat(coef) || 0),
        operator: c.operator,
        rhs: parseFloat(c.rhs) || 0,
      })),
      numVariables,
    };
    onSolve(problem);
  };

  const handleClear = () => {
    setType("max");
    setNumVariables(2);
    setObjectiveCoefficients(["", ""]);
    setConstraints([{ coefficients: ["", ""], operator: "<=", rhs: "" }]);
    onClear();
  };

  return (
    <div className="space-y-4">
      {/* Problem Type and Variables */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Configuración</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Tipo de optimización</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as OptimizationType)}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="max">Maximización</SelectItem>
                  <SelectItem value="min">Minimización</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="numVars">Número de variables</Label>
              <Input
                id="numVars"
                type="number"
                min={1}
                max={10}
                value={numVariables}
                onChange={(e) => updateNumVariables(parseInt(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Objective Function */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Función Objetivo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-foreground">Z =</span>
            {objectiveCoefficients.map((coef, i) => (
              <div key={i} className="flex items-center gap-1">
                {i > 0 && <span className="text-muted-foreground">+</span>}
                <Input
                  type="number"
                  value={coef}
                  onChange={(e) => {
                    const newCoefs = [...objectiveCoefficients];
                    newCoefs[i] = e.target.value;
                    setObjectiveCoefficients(newCoefs);
                  }}
                  className="w-16 text-center"
                  placeholder="0"
                />
                <span className="text-foreground font-medium">
                  x<sub>{i + 1}</sub>
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Constraints */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span>Restricciones</span>
            <Button variant="outline" size="sm" onClick={addConstraint}>
              <Plus className="h-4 w-4 mr-1" />
              Agregar
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {constraints.map((constraint, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 flex-wrap p-3 bg-secondary/50 rounded-lg"
            >
              <span className="text-muted-foreground text-sm font-medium min-w-[20px]">
                {idx + 1}.
              </span>
              {constraint.coefficients.map((coef, j) => (
                <div key={j} className="flex items-center gap-1">
                  {j > 0 && <span className="text-muted-foreground">+</span>}
                  <Input
                    type="number"
                    value={coef}
                    onChange={(e) =>
                      updateConstraint(idx, "coefficients", e.target.value, j)
                    }
                    className="w-16 text-center"
                    placeholder="0"
                  />
                  <span className="text-foreground font-medium">
                    x<sub>{j + 1}</sub>
                  </span>
                </div>
              ))}
              <Select
                value={constraint.operator}
                onValueChange={(v) =>
                  updateConstraint(idx, "operator", v as ConstraintOperator)
                }
              >
                <SelectTrigger className="w-16">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="<=">≤</SelectItem>
                  <SelectItem value=">=">≥</SelectItem>
                  <SelectItem value="=">=</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                value={constraint.rhs}
                onChange={(e) => updateConstraint(idx, "rhs", e.target.value)}
                className="w-20 text-center"
                placeholder="0"
              />
              {constraints.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeConstraint(idx)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        <Button onClick={handleSolve} className="flex-1 sm:flex-none">
          <Play className="h-4 w-4 mr-2" />
          Resolver
        </Button>
        <Button variant="outline" onClick={handleClear}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Limpiar
        </Button>
        <Button variant="secondary" onClick={onLoadExample}>
          <BookOpen className="h-4 w-4 mr-2" />
          Ejemplo
        </Button>
      </div>
    </div>
  );
}
