"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DualMethod } from "@/components/dual-method";
import { TwoPhaseMethod } from "@/components/two-phase-method";
import { ArrowLeft, Calculator } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <Calculator className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                OR Solver
              </h1>
              <p className="text-sm text-muted-foreground">
                Investigación de Operaciones - Métodos Simplex
              </p>
            </div>
          </div>
          <button
              type="button"
              onClick={() => {
                window.location.href = "https://tight-amethyst-8cqo9ere.edgeone.app/";
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver
            </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dual" className="w-full">
          <TabsList className="mb-6 w-full sm:w-auto">
            <TabsTrigger value="dual" className="flex-1 sm:flex-none px-6">
              Método Dual
            </TabsTrigger>
            <TabsTrigger value="two-phase" className="flex-1 sm:flex-none px-6">
              Método Dos Fases
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dual">
            <DualMethod />
          </TabsContent>

          <TabsContent value="two-phase">
            <TwoPhaseMethod />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="border-t border-border mt-auto py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Herramienta educativa para resolver problemas de Programación Lineal
          </p>
        </div>
      </footer>
    </main>
  );
}
