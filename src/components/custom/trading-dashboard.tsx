"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  DollarSign, 
  Settings, 
  Bell,
  Moon,
  Sun,
  BarChart3,
  Activity,
  Target,
  Zap,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Save,
  AlertTriangle,
  TrendingUpIcon,
  Percent
} from "lucide-react"
import { TradingChart } from "./trading-chart"
import { SignalIndicator } from "./signal-indicator"
import { MarketStatus } from "./market-status"
import { HistoryPanel } from "./history-panel"
import { SettingsPanel } from "./settings-panel"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase"
import { requestNotificationPermission, sendLocalNotification } from "@/lib/firebase"

interface TradingDashboardProps {
  userConfig: {
    broker: string
    investmentAmount: number
    preferredTimeframe: string
  } | null
}

interface UserProfile {
  full_name: string
  email: string
  phone: string
  address: string
  birth_date: string
  cpf: string
}

interface TradingSettings {
  stopLoss: number
  takeProfit: number
  maxDailyLoss: number
  maxDailyTrades: number
  riskPerTrade: number
  enableNotifications: boolean
  enableSoundAlerts: boolean
  autoTrade: boolean
}

export function TradingDashboard({ userConfig }: TradingDashboardProps) {
  const [currentSignal, setCurrentSignal] = useState<"CALL" | "PUT" | null>(null)
  const [confidence, setConfidence] = useState(0)
  const [estimatedProfit, setEstimatedProfit] = useState(0)
  const [isMarketOpen, setIsMarketOpen] = useState(true)
  const [currentAsset, setCurrentAsset] = useState("EUR/USD")
  const [theme, setTheme] = useState<"light" | "dark">("dark")
  const [showSettings, setShowSettings] = useState(false)
  const [activeTab, setActiveTab] = useState<"trading" | "profile" | "advanced">("trading")
  const [notificationToken, setNotificationToken] = useState<string | null>(null)
  const [signalHistory, setSignalHistory] = useState<Array<{
    time: string
    signal: "CALL" | "PUT"
    asset: string
    result?: "win" | "loss"
    profit?: number
  }>>([])

  // Dados do perfil
  const [userProfile, setUserProfile] = useState<UserProfile>({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    birth_date: "",
    cpf: ""
  })
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  // Configurações avançadas de trading
  const [tradingSettings, setTradingSettings] = useState<TradingSettings>({
    stopLoss: 50, // % do capital
    takeProfit: 200, // % do capital
    maxDailyLoss: 20, // % do capital
    maxDailyTrades: 10,
    riskPerTrade: 2, // % do capital por operação
    enableNotifications: true,
    enableSoundAlerts: true,
    autoTrade: false,
  })

  // Solicitar permissão de notificação ao carregar
  useEffect(() => {
    const setupNotifications = async () => {
      const token = await requestNotificationPermission()
      if (token) {
        setNotificationToken(token)
        toast.success("Notificações ativadas!", {
          description: "Você receberá alertas de sinais no seu celular"
        })
      }
    }
    setupNotifications()
  }, [])

  // Carregar perfil do usuário
  useEffect(() => {
    loadUserProfile()
    loadTradingSettings()
  }, [])

  const loadUserProfile = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (data) {
          setUserProfile({
            full_name: data.full_name || "",
            email: data.email || user.email || "",
            phone: data.phone || "",
            address: data.address || "",
            birth_date: data.birth_date || "",
            cpf: data.cpf || ""
          })
        }
      }
    } catch (err) {
      // Silenciosamente falha se não houver perfil
    }
  }

  const loadTradingSettings = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data } = await supabase
          .from('trading_settings')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (data) {
          setTradingSettings({
            stopLoss: data.stop_loss || 50,
            takeProfit: data.take_profit || 200,
            maxDailyLoss: data.max_daily_loss || 20,
            maxDailyTrades: data.max_daily_trades || 10,
            riskPerTrade: data.risk_per_trade || 2,
            enableNotifications: data.enable_notifications ?? true,
            enableSoundAlerts: data.enable_sound_alerts ?? true,
            autoTrade: data.auto_trade ?? false,
          })
        }
      }
    } catch (err) {
      // Usar configurações padrão
    }
  }

  const saveUserProfile = async () => {
    setIsSavingProfile(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { error } = await supabase
          .from('user_profiles')
          .upsert({
            user_id: user.id,
            full_name: userProfile.full_name,
            email: userProfile.email,
            phone: userProfile.phone,
            address: userProfile.address,
            birth_date: userProfile.birth_date,
            cpf: userProfile.cpf,
            updated_at: new Date().toISOString()
          })

        if (error) throw error

        toast.success("Perfil salvo com sucesso!", {
          description: "Suas informações foram atualizadas"
        })
      }
    } catch (err) {
      toast.error("Erro ao salvar perfil", {
        description: "Tente novamente mais tarde"
      })
    } finally {
      setIsSavingProfile(false)
    }
  }

  const saveTradingSettings = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { error } = await supabase
          .from('trading_settings')
          .upsert({
            user_id: user.id,
            stop_loss: tradingSettings.stopLoss,
            take_profit: tradingSettings.takeProfit,
            max_daily_loss: tradingSettings.maxDailyLoss,
            max_daily_trades: tradingSettings.maxDailyTrades,
            risk_per_trade: tradingSettings.riskPerTrade,
            enable_notifications: tradingSettings.enableNotifications,
            enable_sound_alerts: tradingSettings.enableSoundAlerts,
            auto_trade: tradingSettings.autoTrade,
            updated_at: new Date().toISOString()
          })

        if (error) throw error

        toast.success("Configurações salvas!", {
          description: "Suas preferências de trading foram atualizadas"
        })
      }
    } catch (err) {
      toast.error("Erro ao salvar configurações", {
        description: "Tente novamente mais tarde"
      })
    }
  }

  // Simular análise de mercado em tempo real (24h)
  useEffect(() => {
    const interval = setInterval(() => {
      // Mercado 24h - sempre aberto
      setIsMarketOpen(true)

      // Gerar sinal aleatório (simulação de IA)
      const shouldGenerateSignal = Math.random() > 0.7 // 30% de chance
      
      if (shouldGenerateSignal) {
        const signal = Math.random() > 0.5 ? "CALL" : "PUT"
        const conf = Math.floor(Math.random() * 30) + 70 // 70-100%
        
        setCurrentSignal(signal)
        setConfidence(conf)
        
        // Calcular lucro estimado baseado no valor configurado
        const investment = userConfig?.investmentAmount || 100
        const profit = investment * 0.85 // 85% de retorno
        setEstimatedProfit(profit)

        // Enviar notificação push se habilitado
        if (tradingSettings.enableNotifications) {
          sendLocalNotification(
            `🚀 Novo Sinal ${signal}!`,
            `${currentAsset} | Confiança: ${conf}% | Lucro estimado: R$ ${profit.toFixed(2)}`,
            '/icon.svg'
          )
        }

        // Notificação sonora e visual
        toast.success(`Novo sinal ${signal}!`, {
          description: `Confiança: ${conf}% | Lucro estimado: R$ ${profit.toFixed(2)}`,
          duration: 5000,
        })

        // Adicionar ao histórico
        setSignalHistory(prev => [{
          time: new Date().toLocaleTimeString(),
          signal,
          asset: currentAsset,
        }, ...prev.slice(0, 19)])
      }
    }, 15000) // Verificar a cada 15 segundos

    return () => clearInterval(interval)
  }, [userConfig, currentAsset, tradingSettings.enableNotifications])

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark")
    document.documentElement.classList.toggle("dark")
  }

  const assets = [
    { name: "EUR/USD", type: "Forex" },
    { name: "GBP/USD", type: "Forex" },
    { name: "BTC/USD", type: "Crypto" },
    { name: "AAPL", type: "Ações" },
    { name: "GOOGL", type: "Ações" },
    { name: "PETR4", type: "B3" },
  ]

  const stats = [
    { label: "Taxa de acerto", value: "76%", icon: Target, color: "text-emerald-500" },
    { label: "Sinais hoje", value: "12", icon: Zap, color: "text-cyan-500" },
    { label: "Lucro estimado", value: `R$ ${(estimatedProfit * 12).toFixed(2)}`, icon: DollarSign, color: "text-emerald-500" },
    { label: "Tempo", value: userConfig?.preferredTimeframe || "5m", icon: Clock, color: "text-slate-400" },
  ]

  if (showSettings) {
    return (
      <SettingsPanel
        userConfig={userConfig}
        onBack={() => setShowSettings(false)}
        theme={theme}
        onThemeChange={toggleTheme}
      />
    )
  }

  return (
    <div className={`min-h-screen ${theme === "dark" ? "bg-slate-950" : "bg-slate-50"} transition-colors`}>
      {/* Header */}
      <header className={`border-b ${theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-xl font-bold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                  TradeGenius
                </h1>
                <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
                  {userConfig?.broker}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Indicador de configuração */}
              <div className="hidden sm:flex items-center gap-3 mr-4 px-4 py-2 bg-slate-800/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                  <span className="text-white font-semibold">R$ {userConfig?.investmentAmount}</span>
                </div>
                <div className="w-px h-6 bg-slate-700" />
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-500" />
                  <span className="text-white font-semibold">{userConfig?.preferredTimeframe}</span>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className={theme === "dark" ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"}
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={`relative ${theme === "dark" ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}
              >
                <Bell className="w-5 h-5" />
                {tradingSettings.enableNotifications && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(true)}
                className={theme === "dark" ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"}
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Indicador mobile */}
          <div className="sm:hidden flex items-center gap-3 mt-3 px-4 py-2 bg-slate-800/50 rounded-lg">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              <span className="text-white font-semibold">R$ {userConfig?.investmentAmount}</span>
            </div>
            <div className="w-px h-6 bg-slate-700" />
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-500" />
              <span className="text-white font-semibold">{userConfig?.preferredTimeframe}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Tabs de navegação */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "trading" | "profile" | "advanced")} className="mb-6">
          <TabsList className={`${theme === "dark" ? "bg-slate-900" : "bg-white"}`}>
            <TabsTrigger value="trading" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Trading
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Dados Cadastrais
            </TabsTrigger>
            <TabsTrigger value="advanced" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configurações Avançadas
            </TabsTrigger>
          </TabsList>

          {/* Tab de Trading */}
          <TabsContent value="trading" className="space-y-6 mt-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <Card key={stat.label} className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                    <p className={`text-2xl font-bold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      {stat.value}
                    </p>
                    <p className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
                      {stat.label}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Chart Area */}
              <div className="lg:col-span-2 space-y-6">
                {/* Market Status - 24h */}
                <MarketStatus 
                  isOpen={true} 
                  asset={currentAsset}
                  theme={theme}
                />

                {/* Asset Selector */}
                <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
                  <CardHeader className="pb-3">
                    <CardTitle className={theme === "dark" ? "text-white" : "text-slate-900"}>
                      Ativo
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {assets.map((asset) => (
                        <Button
                          key={asset.name}
                          variant={currentAsset === asset.name ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentAsset(asset.name)}
                          className={currentAsset === asset.name 
                            ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white" 
                            : theme === "dark" 
                              ? "bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
                              : "bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
                          }
                        >
                          {asset.name}
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {asset.type}
                          </Badge>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Trading Chart */}
                <TradingChart asset={currentAsset} theme={theme} />

                {/* Signal Indicator */}
                <SignalIndicator
                  signal={currentSignal}
                  confidence={confidence}
                  estimatedProfit={estimatedProfit}
                  investmentAmount={userConfig?.investmentAmount || 100}
                  theme={theme}
                />
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <HistoryPanel history={signalHistory} theme={theme} />
              </div>
            </div>
          </TabsContent>

          {/* Tab de Dados Cadastrais */}
          <TabsContent value="profile" className="mt-6">
            <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                  <User className="w-5 h-5 text-emerald-500" />
                  Dados Cadastrais
                </CardTitle>
                <CardDescription className={theme === "dark" ? "text-slate-400" : "text-slate-600"}>
                  Mantenha suas informações atualizadas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Nome Completo */}
                  <div className="space-y-2">
                    <Label htmlFor="full_name" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <User className="w-4 h-4 text-emerald-500" />
                      Nome Completo
                    </Label>
                    <Input
                      id="full_name"
                      value={userProfile.full_name}
                      onChange={(e) => setUserProfile({...userProfile, full_name: e.target.value})}
                      placeholder="Digite seu nome completo"
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <Mail className="w-4 h-4 text-cyan-500" />
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={userProfile.email}
                      onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                      placeholder="seu@email.com"
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                  </div>

                  {/* Telefone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <Phone className="w-4 h-4 text-emerald-500" />
                      Telefone
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={userProfile.phone}
                      onChange={(e) => setUserProfile({...userProfile, phone: e.target.value})}
                      placeholder="(00) 00000-0000"
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                  </div>

                  {/* CPF */}
                  <div className="space-y-2">
                    <Label htmlFor="cpf" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <User className="w-4 h-4 text-cyan-500" />
                      CPF
                    </Label>
                    <Input
                      id="cpf"
                      value={userProfile.cpf}
                      onChange={(e) => setUserProfile({...userProfile, cpf: e.target.value})}
                      placeholder="000.000.000-00"
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                  </div>

                  {/* Data de Nascimento */}
                  <div className="space-y-2">
                    <Label htmlFor="birth_date" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <Calendar className="w-4 h-4 text-emerald-500" />
                      Data de Nascimento
                    </Label>
                    <Input
                      id="birth_date"
                      type="date"
                      value={userProfile.birth_date}
                      onChange={(e) => setUserProfile({...userProfile, birth_date: e.target.value})}
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                  </div>

                  {/* Endereço */}
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address" className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <MapPin className="w-4 h-4 text-cyan-500" />
                      Endereço Completo
                    </Label>
                    <Input
                      id="address"
                      value={userProfile.address}
                      onChange={(e) => setUserProfile({...userProfile, address: e.target.value})}
                      placeholder="Rua, número, bairro, cidade - UF"
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                  </div>
                </div>

                {/* Botão Salvar */}
                <div className="flex justify-end pt-4 border-t border-slate-700">
                  <Button
                    onClick={saveUserProfile}
                    disabled={isSavingProfile}
                    className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white"
                  >
                    {isSavingProfile ? (
                      <>
                        <Activity className="w-4 h-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Dados
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab de Configurações Avançadas */}
          <TabsContent value="advanced" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Gerenciamento de Risco */}
              <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                    <AlertTriangle className="w-5 h-5 text-yellow-500" />
                    Gerenciamento de Risco
                  </CardTitle>
                  <CardDescription className={theme === "dark" ? "text-slate-400" : "text-slate-600"}>
                    Configure limites de segurança para suas operações
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <TrendingDown className="w-4 h-4 text-red-500" />
                      Stop Loss (% do capital)
                    </Label>
                    <Input
                      type="number"
                      value={tradingSettings.stopLoss}
                      onChange={(e) => setTradingSettings({...tradingSettings, stopLoss: Number(e.target.value)})}
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                    <p className="text-xs text-gray-500">Perda máxima antes de parar automaticamente</p>
                  </div>

                  <div className="space-y-2">
                    <Label className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <TrendingUpIcon className="w-4 h-4 text-emerald-500" />
                      Take Profit (% do capital)
                    </Label>
                    <Input
                      type="number"
                      value={tradingSettings.takeProfit}
                      onChange={(e) => setTradingSettings({...tradingSettings, takeProfit: Number(e.target.value)})}
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                    <p className="text-xs text-gray-500">Lucro alvo antes de encerrar operações</p>
                  </div>

                  <div className="space-y-2">
                    <Label className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                      Perda Máxima Diária (%)
                    </Label>
                    <Input
                      type="number"
                      value={tradingSettings.maxDailyLoss}
                      onChange={(e) => setTradingSettings({...tradingSettings, maxDailyLoss: Number(e.target.value)})}
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                    <p className="text-xs text-gray-500">Limite de perda por dia</p>
                  </div>

                  <div className="space-y-2">
                    <Label className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <Percent className="w-4 h-4 text-cyan-500" />
                      Risco por Operação (%)
                    </Label>
                    <Input
                      type="number"
                      value={tradingSettings.riskPerTrade}
                      onChange={(e) => setTradingSettings({...tradingSettings, riskPerTrade: Number(e.target.value)})}
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                    <p className="text-xs text-gray-500">Percentual do capital arriscado por trade</p>
                  </div>
                </CardContent>
              </Card>

              {/* Preferências e Automação */}
              <Card className={theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Preferências e Automação
                  </CardTitle>
                  <CardDescription className={theme === "dark" ? "text-slate-400" : "text-slate-600"}>
                    Personalize alertas e automações
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      <Target className="w-4 h-4 text-emerald-500" />
                      Máximo de Operações Diárias
                    </Label>
                    <Input
                      type="number"
                      value={tradingSettings.maxDailyTrades}
                      onChange={(e) => setTradingSettings({...tradingSettings, maxDailyTrades: Number(e.target.value)})}
                      className={theme === "dark" ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300"}
                    />
                    <p className="text-xs text-gray-500">Limite de trades por dia</p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-cyan-500" />
                        <Label className={theme === "dark" ? "text-white" : "text-slate-900"}>
                          Notificações Push
                        </Label>
                      </div>
                      <Button
                        variant={tradingSettings.enableNotifications ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTradingSettings({...tradingSettings, enableNotifications: !tradingSettings.enableNotifications})}
                        className={tradingSettings.enableNotifications 
                          ? "bg-emerald-500 hover:bg-emerald-600" 
                          : ""}
                      >
                        {tradingSettings.enableNotifications ? "Ativado" : "Desativado"}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">Receba alertas no celular sobre sinais</p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        <Label className={theme === "dark" ? "text-white" : "text-slate-900"}>
                          Alertas Sonoros
                        </Label>
                      </div>
                      <Button
                        variant={tradingSettings.enableSoundAlerts ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTradingSettings({...tradingSettings, enableSoundAlerts: !tradingSettings.enableSoundAlerts})}
                        className={tradingSettings.enableSoundAlerts 
                          ? "bg-emerald-500 hover:bg-emerald-600" 
                          : ""}
                      >
                        {tradingSettings.enableSoundAlerts ? "Ativado" : "Desativado"}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">Sons de alerta para novos sinais</p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <Label className={theme === "dark" ? "text-white" : "text-slate-900"}>
                          Trading Automático
                        </Label>
                      </div>
                      <Button
                        variant={tradingSettings.autoTrade ? "default" : "outline"}
                        size="sm"
                        onClick={() => setTradingSettings({...tradingSettings, autoTrade: !tradingSettings.autoTrade})}
                        className={tradingSettings.autoTrade 
                          ? "bg-yellow-500 hover:bg-yellow-600" 
                          : ""}
                      >
                        {tradingSettings.autoTrade ? "Ativado" : "Desativado"}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">Executar operações automaticamente</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Botão Salvar Configurações */}
            <div className="flex justify-end mt-6">
              <Button
                onClick={saveTradingSettings}
                className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Salvar Configurações
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
