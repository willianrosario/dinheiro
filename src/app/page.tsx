"use client"

import { useState, useEffect } from "react"
import { TradingDashboard } from "@/components/custom/trading-dashboard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TrendingUp, LogIn, ArrowRight, Loader2, Star, UserPlus } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

type Broker = {
  id: string
  name: string
  logo?: string
  description?: string
  status?: "active" | "inactive"
  min_deposit?: number
  max_payout?: number
  rating?: number
  features?: string[]
}

// Corretoras padrão com informações completas
const DEFAULT_BROKERS: Broker[] = [
  { 
    id: '1', 
    name: 'Bullex', 
    logo: '🐂',
    status: 'active', 
    description: 'Plataforma moderna com foco em derivativos',
    min_deposit: 50,
    max_payout: 92,
    rating: 4.7,
    features: ['Trading rápido', 'Suporte 24/7', 'App mobile']
  },
  { 
    id: '2', 
    name: 'Rico', 
    logo: '💎',
    status: 'active', 
    description: 'Corretora brasileira com baixas taxas',
    min_deposit: 100,
    max_payout: 88,
    rating: 4.5,
    features: ['Zero corretagem', 'Análises gratuitas', 'Tesouro Direto']
  },
  { 
    id: '3', 
    name: 'Nomad', 
    logo: '🌎',
    status: 'active', 
    description: 'Investimentos internacionais simplificados',
    min_deposit: 10,
    max_payout: 90,
    rating: 4.8,
    features: ['Conta global', 'Cartão internacional', 'Remessas']
  },
  { 
    id: '4', 
    name: 'Binomo', 
    logo: '📊',
    status: 'active', 
    description: 'Trading de opções binárias',
    min_deposit: 10,
    max_payout: 95,
    rating: 4.6,
    features: ['Demo gratuita', 'Depósito mínimo baixo', 'Torneios']
  },
  { 
    id: '5', 
    name: 'IQ Option', 
    logo: '🎯',
    status: 'active', 
    description: 'Líder global em trading online',
    min_deposit: 10,
    max_payout: 92,
    rating: 4.7,
    features: ['Interface intuitiva', 'Educação gratuita', 'Múltiplos ativos']
  },
  { 
    id: '6', 
    name: 'Quotex', 
    logo: '⚡',
    status: 'active', 
    description: 'Plataforma rápida e moderna',
    min_deposit: 10,
    max_payout: 95,
    rating: 4.6,
    features: ['Saques rápidos', 'Bônus generosos', 'Sinais gratuitos']
  },
  { 
    id: '7', 
    name: 'Pocket Option', 
    logo: '💼',
    status: 'active', 
    description: 'Trading social e copy trading',
    min_deposit: 5,
    max_payout: 92,
    rating: 4.5,
    features: ['Copy trading', 'Torneios diários', 'Cashback']
  },
  { 
    id: '8', 
    name: 'XP Investimentos', 
    logo: '🏆',
    status: 'active', 
    description: 'Maior corretora independente do Brasil',
    min_deposit: 100,
    max_payout: 85,
    rating: 4.9,
    features: ['Research completo', 'IPOs', 'Renda fixa']
  },
]

export default function Home() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<"login" | "broker" | "config" | "dashboard">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [selectedBroker, setSelectedBroker] = useState<Broker | null>(null)
  const [brokers, setBrokers] = useState<Broker[]>([])
  const [loading, setLoading] = useState(false)
  
  // Configurações de operação
  const [investmentAmount, setInvestmentAmount] = useState("100")
  const [timeframe, setTimeframe] = useState("5m")

  // Carregar corretoras do Supabase
  useEffect(() => {
    if (currentStep === "broker") {
      loadBrokers()
    }
  }, [currentStep])

  const loadBrokers = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('brokers')
        .select('*')
        .order('name')

      if (error || !data || data.length === 0) {
        // Usar corretoras padrão silenciosamente
        setBrokers(DEFAULT_BROKERS)
      } else {
        setBrokers(data)
      }
    } catch (err) {
      // Usar corretoras padrão silenciosamente
      setBrokers(DEFAULT_BROKERS)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      toast.success("Login realizado com sucesso!")
      setCurrentStep("broker")
    } catch (error: any) {
      toast.error("Erro ao fazer login", {
        description: error.message || "Verifique suas credenciais"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleBrokerSelect = (broker: Broker) => {
    setSelectedBroker(broker)
    setCurrentStep("config")
  }

  const handleConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (investmentAmount && timeframe) {
      setCurrentStep("dashboard")
    }
  }

  // Tela de Login
  if (currentStep === "login") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl mb-4">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">TradeGenius</h1>
            <p className="text-gray-400">Faça login para continuar</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-gray-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-gray-500"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-semibold py-6 rounded-xl transition-all duration-300 hover:scale-105"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Entrar
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-400 mb-3">Não tem uma conta?</p>
              <Button
                onClick={() => router.push('/cadastro')}
                variant="outline"
                className="w-full bg-slate-900/50 border-slate-600 text-white hover:bg-slate-800"
              >
                <UserPlus className="w-5 h-5 mr-2" />
                Criar Conta
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Tela de Seleção de Corretora
  if (currentStep === "broker") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
        <div className="w-full max-w-6xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl mb-4">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Escolha sua Corretora</h1>
            <p className="text-gray-400">Selecione onde você deseja operar</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {brokers.map((broker) => (
                <button
                  key={broker.id}
                  onClick={() => handleBrokerSelect(broker)}
                  className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-emerald-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/20"
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className="text-4xl mb-2">
                      {broker.logo || '📈'}
                    </div>
                    <h3 className="text-xl font-bold text-white">{broker.name}</h3>
                    {broker.description && (
                      <p className="text-sm text-gray-400">{broker.description}</p>
                    )}
                    
                    {broker.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm text-gray-300">{broker.rating}</span>
                      </div>
                    )}

                    {broker.min_deposit && (
                      <div className="text-xs text-gray-500">
                        Depósito mín: ${broker.min_deposit}
                      </div>
                    )}

                    {broker.features && broker.features.length > 0 && (
                      <div className="flex flex-wrap gap-1 justify-center">
                        {broker.features.slice(0, 2).map((feature, idx) => (
                          <span key={idx} className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}

                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-500 transition-colors mt-2" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Tela de Configuração de Operação
  if (currentStep === "config") {
    const timeframes = [
      { value: "1m", label: "1 Minuto" },
      { value: "5m", label: "5 Minutos" },
      { value: "15m", label: "15 Minutos" },
      { value: "30m", label: "30 Minutos" },
      { value: "1h", label: "1 Hora" },
    ]

    const suggestedAmounts = [50, 100, 200, 500, 1000]

    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl mb-4">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Configure sua Operação</h1>
            <p className="text-gray-400">Defina o valor e tempo de suas operações</p>
            <div className="mt-4 inline-flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-lg">
              <span className="text-2xl">{selectedBroker?.logo}</span>
              <span className="text-white font-semibold">{selectedBroker?.name}</span>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8">
            <form onSubmit={handleConfigSubmit} className="space-y-8">
              {/* Valor de Investimento */}
              <div className="space-y-4">
                <Label htmlFor="investment" className="text-white text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  Valor por Operação
                </Label>
                <Input
                  id="investment"
                  type="number"
                  min={selectedBroker?.min_deposit || 10}
                  step="10"
                  placeholder="Digite o valor"
                  value={investmentAmount}
                  onChange={(e) => setInvestmentAmount(e.target.value)}
                  className="bg-slate-900/50 border-slate-600 text-white text-2xl text-center placeholder:text-gray-500 h-16"
                  required
                />
                <div className="flex flex-wrap gap-2 justify-center">
                  {suggestedAmounts.map((amount) => (
                    <Button
                      key={amount}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setInvestmentAmount(amount.toString())}
                      className={`${
                        investmentAmount === amount.toString()
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : "bg-slate-800 border-slate-600 text-gray-300 hover:bg-slate-700"
                      }`}
                    >
                      R$ {amount}
                    </Button>
                  ))}
                </div>
                {selectedBroker?.min_deposit && (
                  <p className="text-sm text-gray-400 text-center">
                    Depósito mínimo: R$ {selectedBroker.min_deposit}
                  </p>
                )}
              </div>

              {/* Tempo de Operação */}
              <div className="space-y-4">
                <Label className="text-white text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyan-500" />
                  Tempo de Operação
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {timeframes.map((tf) => (
                    <button
                      key={tf.value}
                      type="button"
                      onClick={() => setTimeframe(tf.value)}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                        timeframe === tf.value
                          ? "bg-gradient-to-br from-cyan-500 to-blue-500 border-cyan-400 text-white shadow-lg shadow-cyan-500/50"
                          : "bg-slate-800/50 border-slate-600 text-gray-300 hover:border-slate-500"
                      }`}
                    >
                      <div className="text-center">
                        <TrendingUp className={`w-6 h-6 mx-auto mb-2 ${
                          timeframe === tf.value ? "text-white" : "text-gray-400"
                        }`} />
                        <p className="font-semibold">{tf.label}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-semibold py-6 rounded-xl transition-all duration-300 hover:scale-105"
              >
                <ArrowRight className="w-5 h-5 mr-2" />
                Começar a Operar
              </Button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  // Dashboard de Trading
  const userConfig = {
    broker: selectedBroker?.name || "Bullex",
    investmentAmount: parseFloat(investmentAmount),
    preferredTimeframe: timeframe
  }

  return <TradingDashboard userConfig={userConfig} />
}
