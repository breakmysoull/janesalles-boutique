import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Config() {
  const { toast } = useToast();
  const [lojaConfig, setLojaConfig] = useState({
    nomeLoja: "PlusGospel Boutique",
    email: "contato@plusgospel.com",
    telefone: "(11) 98765-4321",
    endereco: "Rua Exemplo, 123 - São Paulo, SP",
    manutencao: false
  });

  const [emailConfig, setEmailConfig] = useState({
    smtpServer: "smtp.example.com",
    smtpPort: "587",
    smtpUser: "user@example.com",
    smtpPassword: "********"
  });

  const handleLojaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setLojaConfig({
      ...lojaConfig,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEmailConfig({
      ...emailConfig,
      [name]: value
    });
  };

  const handleSaveConfig = () => {
    toast({
      title: "Configurações salvas",
      description: "As configurações foram atualizadas com sucesso."
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Configurações</h1>
      
      <Tabs defaultValue="loja" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="loja">Loja</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
        </TabsList>
        
        <TabsContent value="loja">
          <Card>
            <CardHeader>
              <CardTitle>Configurações da Loja</CardTitle>
              <CardDescription>
                Gerencie as configurações gerais da sua loja.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nomeLoja">Nome da Loja</Label>
                  <Input 
                    id="nomeLoja" 
                    name="nomeLoja" 
                    value={lojaConfig.nomeLoja} 
                    onChange={handleLojaChange} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email de Contato</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    value={lojaConfig.email} 
                    onChange={handleLojaChange} 
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone</Label>
                  <Input 
                    id="telefone" 
                    name="telefone" 
                    value={lojaConfig.telefone} 
                    onChange={handleLojaChange} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endereco">Endereço</Label>
                  <Input 
                    id="endereco" 
                    name="endereco" 
                    value={lojaConfig.endereco} 
                    onChange={handleLojaChange} 
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch 
                  id="manutencao" 
                  name="manutencao"
                  checked={lojaConfig.manutencao} 
                  onCheckedChange={(checked) => 
                    setLojaConfig({...lojaConfig, manutencao: checked})
                  } 
                />
                <Label htmlFor="manutencao">Modo de Manutenção</Label>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveConfig}>Salvar Configurações</Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Email</CardTitle>
              <CardDescription>
                Configure o servidor de email para envio de notificações.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtpServer">Servidor SMTP</Label>
                  <Input 
                    id="smtpServer" 
                    name="smtpServer" 
                    value={emailConfig.smtpServer} 
                    onChange={handleEmailChange} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPort">Porta SMTP</Label>
                  <Input 
                    id="smtpPort" 
                    name="smtpPort" 
                    value={emailConfig.smtpPort} 
                    onChange={handleEmailChange} 
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtpUser">Usuário SMTP</Label>
                  <Input 
                    id="smtpUser" 
                    name="smtpUser" 
                    value={emailConfig.smtpUser} 
                    onChange={handleEmailChange} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPassword">Senha SMTP</Label>
                  <Input 
                    id="smtpPassword" 
                    name="smtpPassword" 
                    type="password" 
                    value={emailConfig.smtpPassword} 
                    onChange={handleEmailChange} 
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveConfig}>Salvar Configurações</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}