"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Settings, DollarSign, Clock, Building2 } from "lucide-react"

interface SettingsPanelProps {
  userConfig: {
    broker: string
    investmentAmount: number
    preferredTimeframe: string
  } | null
  onBack: () => void
  theme: "light" | "dark"
  onThemeChange: () => void
}

export function SettingsPanel({ userConfig, onBack, theme }: SettingsPanelProps) {
  return (
    <div className={`min-h-screen ${theme === "dark" ? "bg-slate-950" : "bg-slate-50"}`}>
      <div className="container mx-auto px-4 py-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className={`mb-6 ${theme === "dark" ? "text-white hover:bg-slate-800" : "text-slate-900 hover:bg-slate-200"}`}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar ao Dashboard
        </Button>

        <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
              <Settings className="w-6 h-6 text-emerald-500" />
              Configurações
            </CardTitle>
            <CardDescription className={theme === "dark" ? "text-slate-400" : "text-slate-600"}>
              Ajuste suas preferências de trading
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="broker" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                <Building2 className="w-4 h-4 text-cyan-500" />
                Corretora
              </Label>
              <Input
                id="broker"
                defaultValue={userConfig?.broker}
                className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                <DollarSign className="w-4 h-4 text-emerald-500" />
                Valor de Investimento (R$)
              </Label>
              <Input
                id="amount"
                type="number"
                defaultValue={userConfig?.investmentAmount}
                className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeframe" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                <Clock className="w-4 h-4 text-cyan-500" />
                Timeframe Preferido
              </Label>
              <Input
                id="timeframe"
                defaultValue={userConfig?.preferredTimeframe}
                className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
              />
            </div>

            <Button className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white">
              Salvar Configurações
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
