import { Card, CardContent } from "@/components/ui/card";
import { Wallet, Clock, CheckCircle, Lock, TrendingUp, Bell, AlertTriangle, Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { TransactionList } from "@/components/transaction/transaction-list";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    select: (data) => data.slice(0, 3), // Show only recent notifications
  });

  const dashboardCards = [
    {
      title: "Saldo Total",
      value: `R$ ${stats?.totalBalance || '0,00'}`,
      icon: Wallet,
      color: "brand-blue",
      trend: "+2.5% este mês",
      trendIcon: TrendingUp,
    },
    {
      title: "Pendentes",
      value: stats?.pendingCount || 0,
      icon: Clock,
      color: "brand-orange",
      trend: "R$ 3.250,00 em análise",
    },
    {
      title: "Hoje",
      value: stats?.todayCount || 0,
      icon: CheckCircle,
      color: "brand-green",
      trend: "R$ 8.960,50 processados",
    },
    {
      title: "Bloqueados",
      value: `R$ ${stats?.restrictedAmount || '0,00'}`,
      icon: Lock,
      color: "brand-red",
      trend: "Aguardando liberação",
    },
  ];

  if (statsLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-20"></div>
                    <div className="h-6 bg-gray-300 rounded w-24"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                </div>
                <div className="h-4 bg-gray-300 rounded w-16"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Overview */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 font-roboto-slab">Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardCards.map((card) => {
            const IconComponent = card.icon;
            const TrendIcon = card.trendIcon;
            
            return (
              <Card key={card.title} className="border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-gray-500">{card.title}</p>
                      <p className={`text-2xl font-bold text-${card.color}`}>{card.value}</p>
                    </div>
                    <div className={`w-12 h-12 bg-${card.color} bg-opacity-10 rounded-full flex items-center justify-center`}>
                      <IconComponent className={`h-6 w-6 text-${card.color}`} />
                    </div>
                  </div>
                  <div className={`text-sm ${card.color === 'brand-green' ? 'text-brand-green' : 'text-gray-600'} flex items-center`}>
                    {TrendIcon && <TrendIcon className="h-4 w-4 mr-1" />}
                    {card.trend}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <TransactionList />

      {/* Notification Center */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Notifications */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Notificações Recentes</h3>
              <Bell className="h-5 w-5 text-gray-500" />
            </div>
            <div className="space-y-4">
              {notifications?.map((notification: any) => (
                <div key={notification.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-brand-blue rounded-full mt-2 flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 font-medium">{notification.title}</p>
                    <p className="text-xs text-gray-500 mt-1 truncate">{notification.message}</p>
                  </div>
                </div>
              ))}
              {!notifications?.length && (
                <div className="text-center py-4 text-gray-500">
                  Nenhuma notificação recente
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* System Alerts */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Alertas do Sistema</h3>
              <AlertTriangle className="h-5 w-5 text-gray-500" />
            </div>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-4 bg-brand-orange bg-opacity-10 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-brand-orange flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Sistema de Restrições Ativo</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {stats?.pendingCount || 0} transações estão com fundos bloqueados aguardando liberação manual.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-4 bg-brand-blue bg-opacity-10 rounded-lg">
                <Info className="h-5 w-5 text-brand-blue flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Sistema Operacional</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Todos os serviços estão funcionando normalmente.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
