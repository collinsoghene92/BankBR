import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Unlock, Eye, RefreshCw } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface FundRestriction {
  id: number;
  transactionId: number;
  restrictedAmount: string;
  reason: string;
  restrictedAt: string;
  status: string;
  transaction?: {
    recipientName: string;
    transactionId: string;
  };
}

interface SystemStats {
  totalTransactions: number;
  totalRestricted: number;
  totalVolume: string;
}

export function FundManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: restrictions, isLoading } = useQuery<FundRestriction[]>({
    queryKey: ['/api/admin/fund-restrictions'],
  });

  const { data: systemStats } = useQuery<SystemStats>({
    queryKey: ['/api/admin/stats'],
  });

  const releaseFundMutation = useMutation({
    mutationFn: (restrictionId: number) => 
      apiRequest('POST', `/api/admin/fund-restrictions/${restrictionId}/release`, {}),
    onSuccess: () => {
      toast({
        title: "Fundos liberados",
        description: "Os fundos foram liberados com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fund-restrictions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: () => {
      toast({
        title: "Erro ao liberar fundos",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  const bulkReleaseMutation = useMutation({
    mutationFn: async () => {
      const promises = restrictions?.map(restriction => 
        apiRequest('POST', `/api/admin/fund-restrictions/${restriction.id}/release`, {})
      ) || [];
      await Promise.all(promises);
    },
    onSuccess: () => {
      toast({
        title: "Todos os fundos liberados",
        description: "Todos os fundos restritos foram liberados com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fund-restrictions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: () => {
      toast({
        title: "Erro ao liberar fundos",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-32"></div>
                    <div className="h-3 bg-gray-300 rounded w-24"></div>
                    <div className="h-2 bg-gray-300 rounded w-20"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="h-8 bg-gray-300 rounded w-16"></div>
                  <div className="h-8 bg-gray-300 rounded w-20"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Fund Management */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Gerenciamento de Fundos</span>
              <Button 
                onClick={() => bulkReleaseMutation.mutate()}
                disabled={bulkReleaseMutation.isPending || !restrictions?.length}
                size="sm"
              >
                <Unlock className="h-4 w-4 mr-2" />
                Liberar Todos
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {restrictions?.map((restriction) => (
                <div key={restriction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-brand-orange bg-opacity-10 rounded-full flex items-center justify-center">
                      <Lock className="h-5 w-5 text-brand-orange" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {restriction.transaction?.recipientName || 'Destinatário'}
                      </p>
                      <p className="text-sm text-gray-500">R$ {restriction.restrictedAmount}</p>
                      <p className="text-xs text-gray-400">
                        Bloqueado {format(new Date(restriction.restrictedAt), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => releaseFundMutation.mutate(restriction.id)}
                      disabled={releaseFundMutation.isPending}
                    >
                      <Unlock className="h-4 w-4 mr-2" />
                      Liberar
                    </Button>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Detalhes
                    </Button>
                  </div>
                </div>
              ))}
              {restrictions?.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Nenhum fundo restrito encontrado
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Controls */}
      <div className="space-y-6">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              className="w-full"
              onClick={() => bulkReleaseMutation.mutate()}
              disabled={bulkReleaseMutation.isPending || !restrictions?.length}
            >
              <Unlock className="h-4 w-4 mr-2" />
              Liberar Todos
            </Button>
            <Button variant="outline" className="w-full">
              <RefreshCw className="h-4 w-4 mr-2" />
              Relatório
            </Button>
            <Button variant="outline" className="w-full">
              <Eye className="h-4 w-4 mr-2" />
              Configurações
            </Button>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle>Status do Sistema</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">PIX</span>
              <Badge variant="default" className="bg-brand-green">
                <div className="w-2 h-2 bg-white rounded-full mr-1"></div>
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">TED/DOC</span>
              <Badge variant="default" className="bg-brand-green">
                <div className="w-2 h-2 bg-white rounded-full mr-1"></div>
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Restrições</span>
              <Badge variant="secondary" className="bg-brand-orange text-white">
                <div className="w-2 h-2 bg-white rounded-full mr-1"></div>
                Ativo
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Notificações</span>
              <Badge variant="default" className="bg-brand-green">
                <div className="w-2 h-2 bg-white rounded-full mr-1"></div>
                Online
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* System Stats */}
        {systemStats && (
          <Card>
            <CardHeader>
              <CardTitle>Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Transações</span>
                <span className="text-sm font-medium">{systemStats.totalTransactions}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Fundos Restritos</span>
                <span className="text-sm font-medium">{systemStats.totalRestricted}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Volume Total</span>
                <span className="text-sm font-medium">R$ {systemStats.totalVolume}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
