import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Eye } from "lucide-react";
import { useState } from "react";

// Tipo para cliente
interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  dataCadastro: string;
  totalCompras: number;
}

// Dados de exemplo
const clientesIniciais: Cliente[] = [
  { id: "1", nome: "Maria Silva", email: "maria@example.com", telefone: "(11) 98765-4321", dataCadastro: "2023-05-10", totalCompras: 3 },
  { id: "2", nome: "João Santos", email: "joao@example.com", telefone: "(21) 98765-4321", dataCadastro: "2023-06-15", totalCompras: 2 },
  { id: "3", nome: "Ana Oliveira", email: "ana@example.com", telefone: "(31) 98765-4321", dataCadastro: "2023-07-20", totalCompras: 5 },
  { id: "4", nome: "Carlos Pereira", email: "carlos@example.com", telefone: "(41) 98765-4321", dataCadastro: "2023-08-25", totalCompras: 1 },
  { id: "5", nome: "Lúcia Ferreira", email: "lucia@example.com", telefone: "(51) 98765-4321", dataCadastro: "2023-09-30", totalCompras: 4 },
];

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>(clientesIniciais);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredClientes = clientes.filter(cliente => 
    cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Gerenciar Clientes</h1>
      
      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por nome ou email..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Data de Cadastro</TableHead>
              <TableHead>Total de Compras</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredClientes.map((cliente) => (
              <TableRow key={cliente.id}>
                <TableCell className="font-medium">{cliente.nome}</TableCell>
                <TableCell>{cliente.email}</TableCell>
                <TableCell>{cliente.telefone}</TableCell>
                <TableCell>{new Date(cliente.dataCadastro).toLocaleDateString('pt-BR')}</TableCell>
                <TableCell>{cliente.totalCompras}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon">
                    <Eye className="h-4 w-4" />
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