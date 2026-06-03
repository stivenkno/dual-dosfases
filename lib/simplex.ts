// Fraction class for exact arithmetic
export class Fraction {
  numerator: number;
  denominator: number;

  constructor(numerator: number, denominator: number = 1) {
    if (denominator === 0) throw new Error("Denominator cannot be zero");
    const gcd = this.gcd(Math.abs(numerator), Math.abs(denominator));
    const sign = denominator < 0 ? -1 : 1;
    this.numerator = (sign * numerator) / gcd;
    this.denominator = Math.abs(denominator) / gcd;
  }

  private gcd(a: number, b: number): number {
    return b === 0 ? a : this.gcd(b, a % b);
  }

  static fromNumber(n: number): Fraction {
    const precision = 1e10;
    const gcd = (a: number, b: number): number => (b < 1e-10 ? a : gcd(b, a % b));
    const len = Math.min(n.toString().length - 2, 10);
    let denom = Math.pow(10, Math.max(len, 0));
    const num = Math.round(n * denom);
    const div = gcd(num, denom);
    return new Fraction(Math.round(num / div), Math.round(denom / div));
  }

  add(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }

  subtract(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.denominator - other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }

  multiply(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.numerator,
      this.denominator * other.denominator
    );
  }

  divide(other: Fraction): Fraction {
    if (other.numerator === 0) throw new Error("Division by zero");
    return new Fraction(
      this.numerator * other.denominator,
      this.denominator * other.numerator
    );
  }

  isZero(): boolean {
    return this.numerator === 0;
  }

  isNegative(): boolean {
    return this.numerator < 0;
  }

  isPositive(): boolean {
    return this.numerator > 0;
  }

  toNumber(): number {
    return this.numerator / this.denominator;
  }

  toString(): string {
    if (this.denominator === 1) return this.numerator.toString();
    return `${this.numerator}/${this.denominator}`;
  }

  clone(): Fraction {
    return new Fraction(this.numerator, this.denominator);
  }

  equals(other: Fraction): boolean {
    return this.numerator === other.numerator && this.denominator === other.denominator;
  }

  lessThan(other: Fraction): boolean {
    return this.numerator * other.denominator < other.numerator * this.denominator;
  }

  greaterThan(other: Fraction): boolean {
    return this.numerator * other.denominator > other.numerator * this.denominator;
  }
}

export const ZERO = new Fraction(0);
export const ONE = new Fraction(1);
export const NEGATIVE_ONE = new Fraction(-1);

export type OptimizationType = 'max' | 'min';
export type ConstraintOperator = '<=' | '>=' | '=';

export interface Constraint {
  coefficients: number[];
  operator: ConstraintOperator;
  rhs: number;
}

export interface Problem {
  type: OptimizationType;
  objectiveCoefficients: number[];
  constraints: Constraint[];
  numVariables: number;
}

export interface SimplexTableau {
  matrix: Fraction[][];
  basicVariables: number[];
  nonBasicVariables: number[];
  variableNames: string[];
  phase?: number;
  iteration: number;
  pivotRow?: number;
  pivotCol?: number;
  explanation?: string;
}

export interface SimplexResult {
  success: boolean;
  optimal: boolean;
  unbounded: boolean;
  infeasible: boolean;
  objectiveValue?: Fraction;
  solution?: { variable: string; value: Fraction }[];
  tableaux: SimplexTableau[];
  primalProblem?: string;
  dualProblem?: string;
}

// Convert problem to standard form and create initial tableau
export function createInitialTableau(
  problem: Problem,
  phase: number = 0
): { tableau: SimplexTableau; artificialVars: number[]; slackVars: number[]; excessVars: number[] } {
  const { type, objectiveCoefficients, constraints, numVariables } = problem;
  
  let slackCount = 0;
  let excessCount = 0;
  let artificialCount = 0;
  
  const slackVars: number[] = [];
  const excessVars: number[] = [];
  const artificialVars: number[] = [];
  
  // First pass: count variables needed
  constraints.forEach(c => {
    if (c.operator === '<=') slackCount++;
    else if (c.operator === '>=') {
      excessCount++;
      artificialCount++;
    } else if (c.operator === '=') {
      artificialCount++;
    }
  });

  const totalVars = numVariables + slackCount + excessCount + artificialCount;
  const numRows = constraints.length + 1; // +1 for objective row
  const numCols = totalVars + 1; // +1 for RHS

  // Initialize matrix
  const matrix: Fraction[][] = [];
  for (let i = 0; i < numRows; i++) {
    matrix.push(Array(numCols).fill(null).map(() => ZERO.clone()));
  }

  // Variable names
  const variableNames: string[] = [];
  for (let i = 0; i < numVariables; i++) variableNames.push(`x${i + 1}`);
  
  let currentSlack = numVariables;
  let currentExcess = numVariables + slackCount;
  let currentArtificial = numVariables + slackCount + excessCount;

  const basicVariables: number[] = [];

  // Fill constraint rows
  constraints.forEach((constraint, rowIdx) => {
    // Original variable coefficients
    for (let j = 0; j < numVariables; j++) {
      matrix[rowIdx][j] = Fraction.fromNumber(constraint.coefficients[j] || 0);
    }

    // Add slack, excess, artificial variables
    if (constraint.operator === '<=') {
      variableNames[currentSlack] = `s${slackVars.length + 1}`;
      matrix[rowIdx][currentSlack] = ONE.clone();
      slackVars.push(currentSlack);
      basicVariables.push(currentSlack);
      currentSlack++;
    } else if (constraint.operator === '>=') {
      variableNames[currentExcess] = `e${excessVars.length + 1}`;
      matrix[rowIdx][currentExcess] = NEGATIVE_ONE.clone();
      excessVars.push(currentExcess);
      currentExcess++;

      variableNames[currentArtificial] = `a${artificialVars.length + 1}`;
      matrix[rowIdx][currentArtificial] = ONE.clone();
      artificialVars.push(currentArtificial);
      basicVariables.push(currentArtificial);
      currentArtificial++;
    } else { // =
      variableNames[currentArtificial] = `a${artificialVars.length + 1}`;
      matrix[rowIdx][currentArtificial] = ONE.clone();
      artificialVars.push(currentArtificial);
      basicVariables.push(currentArtificial);
      currentArtificial++;
    }

    // RHS
    matrix[rowIdx][totalVars] = Fraction.fromNumber(constraint.rhs);
  });

  // Fill objective row (last row)
  const objRow = constraints.length;
  if (phase === 1) {
    // Phase 1: minimize sum of artificial variables
    for (let j = 0; j < totalVars; j++) {
      if (artificialVars.includes(j)) {
        // Add the row containing this artificial variable to eliminate it from basis
        matrix[objRow][j] = ZERO.clone();
      } else {
        matrix[objRow][j] = ZERO.clone();
      }
    }
    // Make artificial variables basic by row operations
    artificialVars.forEach((artVar) => {
      const row = basicVariables.indexOf(artVar);
      if (row !== -1) {
        for (let j = 0; j <= totalVars; j++) {
          matrix[objRow][j] = matrix[objRow][j].subtract(matrix[row][j]);
        }
      }
    });
  } else {
    // Regular or Phase 2: original objective
    for (let j = 0; j < numVariables; j++) {
      const coef = Fraction.fromNumber(objectiveCoefficients[j] || 0);
      // For maximization in simplex, we negate coefficients in bottom row
      if (type === 'max') {
        matrix[objRow][j] = coef.multiply(NEGATIVE_ONE);
      } else {
        matrix[objRow][j] = coef.clone();
      }
    }
  }

  const nonBasicVariables = Array.from({ length: totalVars }, (_, i) => i)
    .filter(v => !basicVariables.includes(v));

  return {
    tableau: {
      matrix,
      basicVariables,
      nonBasicVariables,
      variableNames,
      phase,
      iteration: 0,
    },
    artificialVars,
    slackVars,
    excessVars,
  };
}

// Find entering variable (most negative coefficient in objective row for max)
function findPivotColumn(tableau: SimplexTableau, isMax: boolean): number {
  const objRow = tableau.matrix.length - 1;
  let pivotCol = -1;
  let minValue = ZERO.clone();

  for (let j = 0; j < tableau.matrix[0].length - 1; j++) {
    const value = tableau.matrix[objRow][j];
    if (value.lessThan(minValue)) {
      minValue = value.clone();
      pivotCol = j;
    }
  }

  return pivotCol;
}

// Find leaving variable (minimum ratio test)
function findPivotRow(tableau: SimplexTableau, pivotCol: number): number {
  let pivotRow = -1;
  let minRatio: Fraction | null = null;

  for (let i = 0; i < tableau.matrix.length - 1; i++) {
    const colValue = tableau.matrix[i][pivotCol];
    if (colValue.isPositive()) {
      const rhsValue = tableau.matrix[i][tableau.matrix[0].length - 1];
      const ratio = rhsValue.divide(colValue);
      if (minRatio === null || ratio.lessThan(minRatio)) {
        minRatio = ratio;
        pivotRow = i;
      }
    }
  }

  return pivotRow;
}

// Perform pivot operation
function pivot(tableau: SimplexTableau, pivotRow: number, pivotCol: number): SimplexTableau {
  const numRows = tableau.matrix.length;
  const numCols = tableau.matrix[0].length;

  // Clone matrix
  const newMatrix: Fraction[][] = tableau.matrix.map(row =>
    row.map(cell => cell.clone())
  );

  // Normalize pivot row
  const pivotElement = newMatrix[pivotRow][pivotCol].clone();
  for (let j = 0; j < numCols; j++) {
    newMatrix[pivotRow][j] = newMatrix[pivotRow][j].divide(pivotElement);
  }

  // Eliminate column entries
  for (let i = 0; i < numRows; i++) {
    if (i !== pivotRow) {
      const factor = newMatrix[i][pivotCol].clone();
      for (let j = 0; j < numCols; j++) {
        newMatrix[i][j] = newMatrix[i][j].subtract(
          factor.multiply(newMatrix[pivotRow][j])
        );
      }
    }
  }

  // Update basic variables
  const newBasicVariables = [...tableau.basicVariables];
  const leavingVar = newBasicVariables[pivotRow];
  newBasicVariables[pivotRow] = pivotCol;

  const newNonBasicVariables = tableau.nonBasicVariables
    .filter(v => v !== pivotCol)
    .concat([leavingVar])
    .sort((a, b) => a - b);

  return {
    matrix: newMatrix,
    basicVariables: newBasicVariables,
    nonBasicVariables: newNonBasicVariables,
    variableNames: tableau.variableNames,
    phase: tableau.phase,
    iteration: tableau.iteration + 1,
    pivotRow,
    pivotCol,
  };
}

// Check if tableau is optimal
function isOptimal(tableau: SimplexTableau): boolean {
  const objRow = tableau.matrix.length - 1;
  for (let j = 0; j < tableau.matrix[0].length - 1; j++) {
    if (tableau.matrix[objRow][j].isNegative()) {
      return false;
    }
  }
  return true;
}

// Extract solution from tableau
function extractSolution(
  tableau: SimplexTableau,
  numOriginalVars: number,
  isMax: boolean
): { objectiveValue: Fraction; solution: { variable: string; value: Fraction }[] } {
  const numCols = tableau.matrix[0].length;
  const objRow = tableau.matrix.length - 1;

  // Objective value is the RHS of the objective row (negated for max problems)
  let objectiveValue = tableau.matrix[objRow][numCols - 1].clone();
  if (isMax) {
    objectiveValue = objectiveValue.multiply(NEGATIVE_ONE);
  }

  const solution: { variable: string; value: Fraction }[] = [];

  for (let i = 0; i < numOriginalVars; i++) {
    const basicIdx = tableau.basicVariables.indexOf(i);
    if (basicIdx !== -1) {
      solution.push({
        variable: tableau.variableNames[i],
        value: tableau.matrix[basicIdx][numCols - 1].clone(),
      });
    } else {
      solution.push({
        variable: tableau.variableNames[i],
        value: ZERO.clone(),
      });
    }
  }

  return { objectiveValue, solution };
}

// Solve using simplex method
export function solveSimplex(problem: Problem): SimplexResult {
  const tableaux: SimplexTableau[] = [];
  const isMax = problem.type === 'max';

  // Check if we need two-phase method
  const needsTwoPhase = problem.constraints.some(
    c => c.operator === '>=' || c.operator === '='
  );

  if (needsTwoPhase) {
    return solveTwoPhase(problem);
  }

  // Simple case: all <= constraints
  const { tableau: initialTableau } = createInitialTableau(problem);
  tableaux.push({
    ...initialTableau,
    explanation: 'Tabla inicial del método simplex',
  });

  let currentTableau = initialTableau;
  const maxIterations = 100;

  while (!isOptimal(currentTableau) && currentTableau.iteration < maxIterations) {
    const pivotCol = findPivotColumn(currentTableau, isMax);
    if (pivotCol === -1) break;

    const pivotRow = findPivotRow(currentTableau, pivotCol);
    if (pivotRow === -1) {
      return {
        success: false,
        optimal: false,
        unbounded: true,
        infeasible: false,
        tableaux,
      };
    }

    currentTableau = pivot(currentTableau, pivotRow, pivotCol);
    currentTableau.explanation = `Iteración ${currentTableau.iteration}: Pivote en fila ${pivotRow + 1}, columna ${currentTableau.variableNames[pivotCol]}`;
    tableaux.push(currentTableau);
  }

  const { objectiveValue, solution } = extractSolution(
    currentTableau,
    problem.numVariables,
    isMax
  );

  return {
    success: true,
    optimal: true,
    unbounded: false,
    infeasible: false,
    objectiveValue,
    solution,
    tableaux,
  };
}

// Two-Phase Simplex Method
export function solveTwoPhase(problem: Problem): SimplexResult {
  const tableaux: SimplexTableau[] = [];
  const isMax = problem.type === 'max';

  // Phase 1: Find basic feasible solution
  const { tableau: phase1Initial, artificialVars, slackVars, excessVars } = createInitialTableau(problem, 1);
  
  phase1Initial.explanation = 'FASE 1: Tabla inicial - Minimizar suma de variables artificiales';
  tableaux.push(phase1Initial);

  let currentTableau = phase1Initial;
  const maxIterations = 100;

  // Phase 1 iterations
  while (!isOptimal(currentTableau) && currentTableau.iteration < maxIterations) {
    const pivotCol = findPivotColumn(currentTableau, false);
    if (pivotCol === -1) break;

    const pivotRow = findPivotRow(currentTableau, pivotCol);
    if (pivotRow === -1) {
      return {
        success: false,
        optimal: false,
        unbounded: true,
        infeasible: false,
        tableaux,
      };
    }

    currentTableau = pivot(currentTableau, pivotRow, pivotCol);
    currentTableau.phase = 1;
    currentTableau.explanation = `Fase 1 - Iteración ${currentTableau.iteration}: Pivote en fila ${pivotRow + 1}, columna ${currentTableau.variableNames[pivotCol]}`;
    tableaux.push(currentTableau);
  }

  // Check if Phase 1 found a feasible solution
  const phase1ObjValue = currentTableau.matrix[currentTableau.matrix.length - 1][currentTableau.matrix[0].length - 1];
  if (!phase1ObjValue.isZero()) {
    return {
      success: false,
      optimal: false,
      unbounded: false,
      infeasible: true,
      tableaux,
    };
  }

  // Phase 2: Optimize original objective
  // Remove artificial variable columns and update objective row
  const phase2Tableau = createPhase2Tableau(currentTableau, problem, artificialVars);
  phase2Tableau.phase = 2;
  phase2Tableau.explanation = 'FASE 2: Tabla inicial - Optimizar función objetivo original';
  tableaux.push(phase2Tableau);

  currentTableau = phase2Tableau;

  // Phase 2 iterations
  while (!isOptimal(currentTableau) && currentTableau.iteration < maxIterations) {
    const pivotCol = findPivotColumn(currentTableau, isMax);
    if (pivotCol === -1) break;

    const pivotRow = findPivotRow(currentTableau, pivotCol);
    if (pivotRow === -1) {
      return {
        success: false,
        optimal: false,
        unbounded: true,
        infeasible: false,
        tableaux,
      };
    }

    currentTableau = pivot(currentTableau, pivotRow, pivotCol);
    currentTableau.phase = 2;
    currentTableau.explanation = `Fase 2 - Iteración ${currentTableau.iteration}: Pivote en fila ${pivotRow + 1}, columna ${currentTableau.variableNames[pivotCol]}`;
    tableaux.push(currentTableau);
  }

  const { objectiveValue, solution } = extractSolution(
    currentTableau,
    problem.numVariables,
    isMax
  );

  return {
    success: true,
    optimal: true,
    unbounded: false,
    infeasible: false,
    objectiveValue,
    solution,
    tableaux,
  };
}

function createPhase2Tableau(
  phase1Final: SimplexTableau,
  problem: Problem,
  artificialVars: number[]
): SimplexTableau {
  const isMax = problem.type === 'max';
  const numCols = phase1Final.matrix[0].length;
  const numRows = phase1Final.matrix.length;

  // Clone matrix
  const newMatrix: Fraction[][] = phase1Final.matrix.map(row =>
    row.map(cell => cell.clone())
  );

  // Reset objective row with original coefficients
  const objRow = numRows - 1;
  for (let j = 0; j < numCols; j++) {
    newMatrix[objRow][j] = ZERO.clone();
  }

  // Set original objective coefficients
  for (let j = 0; j < problem.numVariables; j++) {
    const coef = Fraction.fromNumber(problem.objectiveCoefficients[j] || 0);
    if (isMax) {
      newMatrix[objRow][j] = coef.multiply(NEGATIVE_ONE);
    } else {
      newMatrix[objRow][j] = coef.clone();
    }
  }

  // Eliminate basic variables from objective row
  for (let i = 0; i < numRows - 1; i++) {
    const basicVar = phase1Final.basicVariables[i];
    const coef = newMatrix[objRow][basicVar].clone();
    if (!coef.isZero()) {
      for (let j = 0; j < numCols; j++) {
        newMatrix[objRow][j] = newMatrix[objRow][j].subtract(
          coef.multiply(newMatrix[i][j])
        );
      }
    }
  }

  return {
    matrix: newMatrix,
    basicVariables: [...phase1Final.basicVariables],
    nonBasicVariables: [...phase1Final.nonBasicVariables],
    variableNames: [...phase1Final.variableNames],
    phase: 2,
    iteration: 0,
  };
}

// Dual method: Convert primal to dual and solve
// For educational purposes, we solve the primal directly but show the dual formulation
export function solveDual(problem: Problem): SimplexResult & { primalProblem: string; dualProblem: string } {
  const primalProblem = formatProblem(problem);
  const dualProblem = convertToDual(problem);
  const dualProblemFormatted = formatProblem(dualProblem);

  // For the dual method visualization, we solve the PRIMAL problem directly
  // but display both the primal and dual formulations
  // This demonstrates the relationship between primal and dual problems
  const primalResult = solveSimplex(problem);

  return {
    ...primalResult,
    primalProblem,
    dualProblem: dualProblemFormatted,
  };
}

// Convert primal problem to dual
export function convertToDual(primal: Problem): Problem {
  const { type, objectiveCoefficients, constraints, numVariables } = primal;

  // Dual type is opposite
  const dualType: OptimizationType = type === 'max' ? 'min' : 'max';

  // Dual objective coefficients are primal RHS
  const dualObjectiveCoefficients = constraints.map(c => c.rhs);

  // Dual constraints: transpose of primal constraint matrix
  const dualConstraints: Constraint[] = [];

  for (let j = 0; j < numVariables; j++) {
    const coefficients = constraints.map(c => c.coefficients[j] || 0);
    
    // Dual constraint operator depends on primal type and constraint type
    let operator: ConstraintOperator;
    if (type === 'max') {
      operator = '>=';
    } else {
      operator = '<=';
    }

    dualConstraints.push({
      coefficients,
      operator,
      rhs: objectiveCoefficients[j] || 0,
    });
  }

  return {
    type: dualType,
    objectiveCoefficients: dualObjectiveCoefficients,
    constraints: dualConstraints,
    numVariables: constraints.length,
  };
}

// Format problem as string
export function formatProblem(problem: Problem): string {
  const { type, objectiveCoefficients, constraints, numVariables } = problem;

  let result = type === 'max' ? 'Maximizar' : 'Minimizar';
  result += ' Z = ';

  const objTerms = objectiveCoefficients
    .map((c, i) => {
      if (c === 0) return '';
      const sign = c >= 0 && i > 0 ? '+' : '';
      const coef = c === 1 ? '' : c === -1 ? '-' : c.toString();
      return `${sign}${coef}x${i + 1}`;
    })
    .filter(t => t)
    .join(' ');
  result += objTerms || '0';

  result += '\n\nSujeto a:\n';

  constraints.forEach((c, i) => {
    const terms = c.coefficients
      .map((coef, j) => {
        if (coef === 0) return '';
        const sign = coef >= 0 && j > 0 ? '+' : '';
        const coefStr = coef === 1 ? '' : coef === -1 ? '-' : coef.toString();
        return `${sign}${coefStr}x${j + 1}`;
      })
      .filter(t => t)
      .join(' ');
    result += `  ${terms || '0'} ${c.operator} ${c.rhs}\n`;
  });

  result += '\n  x₁, x₂, ... ≥ 0';

  return result;
}

// Examples
export const dualExample: Problem = {
  type: 'max',
  objectiveCoefficients: [3, 5],
  constraints: [
    { coefficients: [1, 0], operator: '<=', rhs: 4 },
    { coefficients: [0, 2], operator: '<=', rhs: 12 },
    { coefficients: [3, 2], operator: '<=', rhs: 18 },
  ],
  numVariables: 2,
};

export const twoPhaseExample: Problem = {
  type: 'min',
  objectiveCoefficients: [4, 1],
  constraints: [
    { coefficients: [3, 1], operator: '>=', rhs: 3 },
    { coefficients: [4, 3], operator: '>=', rhs: 6 },
    { coefficients: [1, 2], operator: '<=', rhs: 4 },
  ],
  numVariables: 2,
};
