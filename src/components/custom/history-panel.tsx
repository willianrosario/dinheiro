"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TrendingUp, TrendingDown, Clock, History } from "lucide-react"

interface HistoryItem {
  time: string
  signal: "CALL" | "PUT"
  asset: string
  result?: "win" | "loss"
  profit?: number
}

interface HistoryPanelProps {
  history: HistoryItem[]
  theme: "light" | "dark"
}

export function HistoryPanel({ history, theme }: HistoryPanelProps) {
  return (
    <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
          <History className="w-5 h-5 text-cyan-500" />
          Histórico de Sinais
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {history.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-slate-500 mx-auto mb-2" />
              <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
                Nenhum sinal ainda
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg ${theme === "dark" ? "bg-slate-800" : "bg-slate-100"} border ${item.signal === "CALL" ? "border-emerald-500/20" : "border-red-500/20"}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {item.signal === "CALL" ? (
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                      <Badge className={item.signal === "CALL" ? "bg-emerald-500" : "bg-red-500"}>
                        {item.signal}
                      </Badge>
                    </div>
                    <span className={`text-xs ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
                      {item.time}
                    </span>
                  </div>
                  <p className={`text-sm font-semibold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                    {item.asset}
                  </p>
                  {item.result && (
                    <div className="mt-2 flex items-center justify-between">
                      <Badge variant={item.result === "win" ? "default" : "destructive"}>
                        {item.result === "win" ? "Ganho" : "Perda"}
                      </Badge>
                      {item.profit && (
                        <span className={`text-sm font-semibold ${item.result === "win" ? "text-emerald-500" : "text-red-500"}`}>
                          {item.result === "win" ? "+" : "-"}R$ {Math.abs(item.profit).toFixed(2)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
