import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle, Clock, Lock, XCircle, Hourglass, Filter, Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Transaction {
  id: number;
  transactionId: string;
  amount: string;
  method: string;
  status: string;
  recipientName: string;
  recipientCpf?: string;
  recipientBank?: string;
  recipientAgency?: string;
  recipientAccount?: string;
  pixKey?: string;
  description?: string;
  createdAt: string;
  isRestricted: boolean;
}

const statusConfig = {
  completed: { icon: CheckCircle, color: 'bg-brand-green', label: 'Concluído' },
  pending: { icon: Clock, color: 'bg-brand-orange', label: 'Pendente' },
  held: { icon: Lock, color: 'bg-brand-orange', label: 'Bloqueado' },
  failed: { icon: XCircle, color: 'bg-brand-red', label: 'Falhou' },
  processing: { icon: Hourglass, color: 'bg-brand-blue', label: 'Processando' },
};

export function TransactionList() {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions'],
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/3"></div>
                  <div className="h-2 bg-gray-300 rounded w-1/6"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-16"></div>
                  <div className="h-6 bg-gray-300 rounded w-20"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 font-roboto-slab">Histórico de Transações</h2>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filtrar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-200">
            {transactions?.map((transaction) => {
              const statusInfo = statusConfig[transaction.status as keyof typeof statusConfig];
              const StatusIcon = statusInfo?.icon || Clock;

              return (
                <Dialog key={transaction.id}>
                  <DialogTrigger asChild>
                    <div className="p-6 hover:bg-gray-50 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 ${statusInfo?.color} bg-opacity-10 rounded-full flex items-center justify-center`}>
                            <StatusIcon className={`h-6 w-6 text-brand-${statusInfo?.color.split('-')[1] || 'blue'}`} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{transaction.recipientName}</p>
                            <p className="text-sm text-gray-500">
                              {transaction.method} • {transaction.pixKey || 
                                `${transaction.recipientBank} • Ag: ${transaction.recipientAgency} • Conta: ${transaction.recipientAccount}`}
                            </p>
                            <p className="text-xs text-gray-400">
                              {format(new Date(transaction.createdAt), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">R$ {transaction.amount}</p>
                          <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                            {statusInfo?.label || transaction.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Detalhes da Transação</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Status</span>
                        <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                          {statusInfo?.label || transaction.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Valor</span>
                        <span className="text-sm font-medium">R$ {transaction.amount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Destinatário</span>
                        <span className="text-sm font-medium">{transaction.recipientName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Método</span>
                        <span className="text-sm font-medium">{transaction.method}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Data</span>
                        <span className="text-sm font-medium">
                          {format(new Date(transaction.createdAt), "dd/MM/yyyy 'às' HH:mm")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">ID da Transação</span>
                        <span className="text-sm font-medium font-mono">{transaction.transactionId}</span>
                      </div>
                      {transaction.description && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Descrição</span>
                          <span className="text-sm font-medium">{transaction.description}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                      <Button variant="outline">
                        Gerar Comprovante
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
