"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, Target } from "lucide-react"

interface SignalIndicatorProps {
  signal: "CALL" | "PUT" | null
  confidence: number
  estimatedProfit: number
  investmentAmount: number
  theme: "light" | "dark"
}

export function SignalIndicator({ 
  signal, 
  confidence, 
  estimatedProfit, 
  investmentAmount,
  theme 
}: SignalIndicatorProps) {
  if (!signal) {
    return (
      <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
        <CardContent className="p-8">
          <div className="text-center">
            <Target className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className={`text-lg font-semibold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
              Aguardando Sinal
            </p>
            <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
              A IA está analisando o mercado...
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const isCall = signal === "CALL"

  return (
    <Card className={`${theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"} ${isCall ? "border-l-4 border-l-emerald-500" : "border-l-4 border-l-red-500"}`}>
      <CardHeader>
        <CardTitle className={`flex items-center justify-between ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
          <span className="flex items-center gap-2">
            {isCall ? (
              <TrendingUp className="w-6 h-6 text-emerald-500" />
            ) : (
              <TrendingDown className="w-6 h-6 text-red-500" />
            )}
            Sinal Detectado
          </span>
          <Badge className={isCall ? "bg-emerald-500" : "bg-red-500"}>
            {signal}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-lg ${theme === "dark" ? "bg-slate-800" : "bg-slate-100"}`}>
            <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>Confiança</p>
            <p className={`text-2xl font-bold ${isCall ? "text-emerald-500" : "text-red-500"}`}>
              {confidence}%
            </p>
          </div>
          <div className={`p-4 rounded-lg ${theme === "dark" ? "bg-slate-800" : "bg-slate-100"}`}>
            <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>Lucro Estimado</p>
            <p className="text-2xl font-bold text-emerald-500">
              R$ {estimatedProfit.toFixed(2)}
            </p>
          </div>
        </div>

        <div className={`p-4 rounded-lg ${theme === "dark" ? "bg-slate-800" : "bg-slate-100"}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>Investimento</span>
            <span className={`font-semibold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>R$ {investmentAmount}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>Retorno Potencial</span>
            <span className="font-semibold text-emerald-500">+{((estimatedProfit / investmentAmount) * 100).toFixed(0)}%</span>
          </div>
        </div>

        <Button 
          className={`w-full ${isCall ? "bg-emerald-500 hover:bg-emerald-600" : "bg-red-500 hover:bg-red-600"} text-white`}
          size="lg"
        >
          <DollarSign className="w-5 h-5 mr-2" />
          Executar {signal}
        </Button>
      </CardContent>
    </Card>
  )
}
