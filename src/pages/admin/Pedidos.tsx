import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Tipo para pedido
interface Pedido {
  id: string;
  cliente: string;
  data: string;
  valor: number;
  status: "pendente" | "pago" | "enviado" | "entregue" | "cancelado";
  itens: number;
}

// Dados de exemplo
const pedidosIniciais: Pedido[] = [
  { id: "PED001", cliente: "Maria Silva", data: "2023-10-15", valor: 159.80, status: "entregue", itens: 2 },
  { id: "PED002", cliente: "João Santos", data: "2023-10-18", valor: 89.90, status: "enviado", itens: 1 },
  { id: "PED003", cliente: "Ana Oliveira", data: "2023-10-20", valor: 249.70, status: "pago", itens: 3 },
  { id: "PED004", cliente: "Carlos Pereira", data: "2023-10-22", valor: 129.90, status: "pendente", itens: 2 },
  { id: "PED005", cliente: "Lúcia Ferreira", data: "2023-10-23", valor: 79.90, status: "cancelado", itens: 1 },
];

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>(pedidosIniciais);
  const { toast } = useToast();

  const handleStatusChange = (pedidoId: string, novoStatus: Pedido["status"]) => {
    setPedidos(pedidos.map(pedido => 
      pedido.id === pedidoId ? { ...pedido, status: novoStatus } : pedido
    ));
    
    toast({
      title: "Status atualizado",
      description: `Pedido ${pedidoId} atualizado para ${novoStatus}`,
    });
  };

  const getStatusColor = (status: Pedido["status"]) => {
    switch (status) {
      case "pendente": return "bg-yellow-100 text-yellow-800";
      case "pago": return "bg-blue-100 text-blue-800";
      case "enviado": return "bg-purple-100 text-purple-800";
      case "entregue": return "bg-green-100 text-green-800";
      case "cancelado": return "bg-red-100 text-red-800";
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Gerenciar Pedidos</h1>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pedidos.map((pedido) => (
              <TableRow key={pedido.id}>
                <TableCell className="font-medium">{pedido.id}</TableCell>
                <TableCell>{pedido.cliente}</TableCell>
                <TableCell>{new Date(pedido.data).toLocaleDateString('pt-BR')}</TableCell>
                <TableCell>R$ {pedido.valor.toFixed(2)}</TableCell>
                <TableCell>{pedido.itens}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(pedido.status)}>
                    {pedido.status.charAt(0).toUpperCase() + pedido.status.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Select
                    defaultValue={pedido.status}
                    onValueChange={(value) => handleStatusChange(pedido.id, value as Pedido["status"])}
                  >
                    <SelectTrigger className="w-[130px]">
                      <SelectValue placeholder="Alterar status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="pago">Pago</SelectItem>
                      <SelectItem value="enviado">Enviado</SelectItem>
                      <SelectItem value="entregue">Entregue</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="link" className="ml-2">
                    Detalhes
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}