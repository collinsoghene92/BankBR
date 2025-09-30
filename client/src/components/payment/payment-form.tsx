import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { QrCode, University, FileText, Send } from "lucide-react";
import { validateCPF, formatCPF, formatCurrency, formatPhone, validatePIXKey, brazilianBanks } from "@/lib/brazilian-validators";

const paymentSchema = z.object({
  method: z.enum(['PIX', 'TED', 'DOC']),
  toUserId: z.number().default(2),
  amount: z.string().min(1, 'Valor é obrigatório'),
  recipientName: z.string().min(1, 'Nome do destinatário é obrigatório'),
  description: z.string().optional(),
  pixKey: z.string().optional(),
  pixKeyType: z.enum(['cpf', 'email', 'phone', 'random']).optional(),
  recipientBank: z.string().optional(),
  recipientAgency: z.string().optional(),
  recipientAccount: z.string().optional(),
  recipientCpf: z.string().optional(),
  isRestricted: z.boolean().default(false),
  notifyRecipient: z.boolean().default(true),
  requiresManualApproval: z.boolean().default(false),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export function PaymentForm() {
  const [selectedMethod, setSelectedMethod] = useState<'PIX' | 'TED' | 'DOC'>('PIX');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      method: 'PIX',
      toUserId: 2,
      isRestricted: false,
      notifyRecipient: true,
      requiresManualApproval: false,
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: (data: PaymentFormData) => apiRequest('POST', '/api/payments', data),
    onSuccess: () => {
      toast({
        title: "Pagamento enviado",
        description: "Seu pagamento foi processado com sucesso.",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
    },
    onError: () => {
      toast({
        title: "Erro ao processar pagamento",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PaymentFormData) => {
    createPaymentMutation.mutate(data);
  };

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-roboto-slab">Novo Pagamento</h2>
      <Card>
        <CardContent className="p-6">
          {/* Payment Method Selection */}
          <div className="mb-6">
            <Label className="block text-sm font-medium text-gray-700 mb-3">Método de Pagamento</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { value: 'PIX', icon: QrCode, label: 'PIX', desc: 'Instantâneo' },
                { value: 'TED', icon: University, label: 'TED', desc: 'Até 1h útil' },
                { value: 'DOC', icon: FileText, label: 'DOC', desc: 'Próximo dia útil' },
              ].map((method) => (
                <div key={method.value} className="relative">
                  <input
                    type="radio"
                    name="payment-method"
                    value={method.value}
                    checked={selectedMethod === method.value}
                    onChange={() => {
                      setSelectedMethod(method.value as 'PIX' | 'TED' | 'DOC');
                      form.setValue('method', method.value as 'PIX' | 'TED' | 'DOC');
                    }}
                    className="peer hidden"
                  />
                  <label
                    className="flex items-center justify-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-brand-blue peer-checked:border-brand-blue peer-checked:bg-brand-blue peer-checked:bg-opacity-5"
                  >
                    <div className="text-center">
                      <method.icon className="h-8 w-8 text-brand-blue mb-2 mx-auto" />
                      <p className="font-medium text-gray-700">{method.label}</p>
                      <p className="text-xs text-gray-500">{method.desc}</p>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* PIX Section */}
              {selectedMethod === 'PIX' && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="pixKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chave PIX</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="CPF, e-mail, telefone ou chave aleatória"
                            onChange={(e) => {
                              let value = e.target.value;
                              if (value.match(/^\d/)) {
                                value = formatCPF(value);
                              } else if (value.match(/^\(\d/)) {
                                value = formatPhone(value);
                              }
                              field.onChange(value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Banking Section */}
              {selectedMethod !== 'PIX' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="recipientBank"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Banco</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o banco" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {brazilianBanks.map((bank) => (
                                <SelectItem key={bank.code} value={bank.code}>
                                  {bank.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="recipientAgency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Agência</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="0000" maxLength={4} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="recipientAccount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Conta</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="00000-0" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="recipientCpf"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CPF/CNPJ</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="000.000.000-00"
                              onChange={(e) => {
                                const formatted = formatCPF(e.target.value);
                                field.onChange(formatted);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              {/* Recipient Details */}
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="recipientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Destinatário</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Nome completo" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">R$</span>
                          <Input
                            {...field}
                            className="pl-12"
                            placeholder="0,00"
                            onChange={(e) => {
                              const formatted = formatCurrency(e.target.value);
                              field.onChange(formatted);
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição (opcional)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Adicione uma descrição para o pagamento"
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Restriction Options */}
              <div className="bg-brand-orange bg-opacity-10 p-4 rounded-lg">
                <div className="flex items-center mb-3">
                  <QrCode className="h-5 w-5 text-brand-orange mr-2" />
                  <h3 className="font-medium text-gray-700">Opções de Restrição</h3>
                </div>
                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="isRestricted"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Bloquear saque dos fundos</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="notifyRecipient"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Notificar destinatário sobre restrições</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="requiresManualApproval"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Liberação manual requerida</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" onClick={() => form.reset()}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createPaymentMutation.isPending}>
                  <Send className="h-4 w-4 mr-2" />
                  {createPaymentMutation.isPending ? 'Enviando...' : 'Enviar Pagamento'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
