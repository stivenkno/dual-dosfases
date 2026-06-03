"use client";

import { SimplexTableau } from "@/lib/simplex";
import { cn } from "@/lib/utils";

interface SimplexTableProps {
  tableau: SimplexTableau;
  showPivot?: boolean;
}

export function SimplexTable({ tableau, showPivot = true }: SimplexTableProps) {
  const { matrix, basicVariables, variableNames, pivotRow, pivotCol } = tableau;
  const numRows = matrix.length;
  const numCols = matrix[0].length;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-secondary">
            <th className="border border-border px-3 py-2 text-left font-semibold text-secondary-foreground">
              Base
            </th>
            {variableNames.map((name, j) => (
              <th
                key={j}
                className={cn(
                  "border border-border px-3 py-2 text-center font-semibold text-secondary-foreground",
                  showPivot && j === pivotCol && "bg-primary/20"
                )}
              >
                {name}
              </th>
            ))}
            <th className="border border-border px-3 py-2 text-center font-semibold text-secondary-foreground">
              RHS
            </th>
          </tr>
        </thead>
        <tbody>
          {matrix.slice(0, numRows - 1).map((row, i) => (
            <tr
              key={i}
              className={cn(
                "hover:bg-muted/50 transition-colors",
                showPivot && i === pivotRow && "bg-primary/10"
              )}
            >
              <td className="border border-border px-3 py-2 font-medium text-foreground">
                {variableNames[basicVariables[i]] || `R${i + 1}`}
              </td>
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={cn(
                    "border border-border px-3 py-2 text-center font-mono",
                    showPivot &&
                      i === pivotRow &&
                      j === pivotCol &&
                      "bg-accent text-accent-foreground font-bold"
                  )}
                >
                  {cell.toString()}
                </td>
              ))}
            </tr>
          ))}
          {/* Objective row */}
          <tr className="bg-muted font-semibold">
            <td className="border border-border px-3 py-2 text-foreground">Z</td>
            {matrix[numRows - 1].map((cell, j) => (
              <td
                key={j}
                className={cn(
                  "border border-border px-3 py-2 text-center font-mono",
                  showPivot && j === pivotCol && "bg-primary/20"
                )}
              >
                {cell.toString()}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
