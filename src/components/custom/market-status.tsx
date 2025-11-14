"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Activity } from "lucide-react"

interface MarketStatusProps {
  isOpen: boolean
  asset: string
  theme: "light" | "dark"
}

export function MarketStatus({ isOpen, asset, theme }: MarketStatusProps) {
  return (
    <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className={`w-5 h-5 ${isOpen ? "text-emerald-500" : "text-red-500"}`} />
            <div>
              <p className={`font-semibold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                {asset}
              </p>
              <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
                Mercado 24h
              </p>
            </div>
          </div>
          <div className="text-right">
            <Badge className={isOpen ? "bg-emerald-500" : "bg-red-500"}>
              {isOpen ? "Aberto" : "Fechado"}
            </Badge>
            <p className={`text-xs mt-1 ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
              <Clock className="w-3 h-3 inline mr-1" />
              Tempo real
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
