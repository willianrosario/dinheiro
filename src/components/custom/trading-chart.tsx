"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"

interface TradingChartProps {
  asset: string
  theme: "light" | "dark"
}

export function TradingChart({ asset, theme }: TradingChartProps) {
  return (
    <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
          <TrendingUp className="w-5 h-5 text-emerald-500" />
          Gráfico - {asset}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center bg-slate-800/50 rounded-lg">
          <div className="text-center">
            <TrendingUp className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
            <p className="text-white text-sm">Gráfico em tempo real</p>
            <p className="text-slate-400 text-xs mt-1">Análise técnica do {asset}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
