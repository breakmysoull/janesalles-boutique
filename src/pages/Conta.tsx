import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { 
  User, 
  Package, 
  MapPin, 
  CreditCard, 
  Heart, 
  Settings, 
  LogOut,
  Edit3,
  Plus,
  ShoppingBag,
  Truck,
  CheckCircle,
  Mail,
  Phone,
  Calendar,
  Shield,
  Bell,
  Eye,
  EyeOff,
  Trash2,
  Star,
  AlertCircle,
  X
} from 'lucide-react';
import { Address } from '@/types/auth';
import { formatPhone } from '@/lib/auth';

const Conta = () => {
  const { 
    isAuthenticated, 
    user, 
    logout, 
    updateProfile, 
    changePassword,
    addAddress,
    updateAddress,
    deleteAddress,
    addToWishlist,
    removeFromWishlist
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);

  // Verificar se há parâmetro tab na URL
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');
    if (tabParam && ['overview', 'orders', 'addresses', 'wishlist', 'settings'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [location.search]);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [editData, setEditData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [newAddress, setNewAddress] = useState<Partial<Address>>({
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    zipCode: '',
    label: '',
    isDefault: false
  });

  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <PageLayout title="Minha Conta" description="Acesse sua conta para ver seus pedidos">
        <div className="text-center py-16">
          <User className="h-24 w-24 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Você precisa estar logado</h2>
          <p className="text-muted-foreground mb-6">
            Faça login para acessar sua conta e ver seus pedidos.
          </p>
          <Button asChild size="lg">
            <Link to="/login" state={{ from: location }}>
              Fazer Login
            </Link>
          </Button>
        </div>
      </PageLayout>
    );
  }

  const handleSaveProfile = async () => {
    try {
      const success = await updateProfile(editData);
      if (success) {
        setIsEditing(false);
        toast({
          title: "Perfil atualizado",
          description: "Seus dados foram atualizados com sucesso.",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o perfil. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem.",
        variant: "destructive",
      });
      return;
    }

    try {
      const success = await changePassword(passwordData.currentPassword, passwordData.newPassword);
      if (success) {
        setIsChangingPassword(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        toast({
          title: "Senha alterada",
          description: "Sua senha foi alterada com sucesso.",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível alterar a senha. Verifique sua senha atual.",
        variant: "destructive",
      });
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.street || !newAddress.number || !newAddress.neighborhood || 
        !newAddress.city || !newAddress.state || !newAddress.zipCode) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    try {
      const success = await addAddress(newAddress as Address);
      if (success) {
        setIsAddingAddress(false);
        setNewAddress({
          street: '', number: '', complement: '', neighborhood: '',
          city: '', state: '', zipCode: '', label: '', isDefault: false
        });
        toast({
          title: "Endereço adicionado",
          description: "Novo endereço foi adicionado com sucesso.",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o endereço.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      const success = await deleteAddress(addressId);
      if (success) {
        toast({
          title: "Endereço removido",
          description: "O endereço foi removido com sucesso.",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover o endereço.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { id: 'overview', label: 'Visão Geral', icon: User },
    { id: 'orders', label: 'Meus Pedidos', icon: Package },
    { id: 'addresses', label: 'Endereços', icon: MapPin },
    { id: 'wishlist', label: 'Lista de Desejos', icon: Heart },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const mockOrders = [
    {
      id: '123456',
      date: '15/03/2024',
      total: 299.90,
      status: 'Entregue',
      items: 2,
      statusColor: 'text-green-600'
    },
    {
      id: '123455',
      date: '10/03/2024',
      total: 189.90,
      status: 'Em transporte',
      items: 1,
      statusColor: 'text-blue-600'
    }
  ];

  return (
    <PageLayout title="Minha Conta" description={`Bem-vinda, ${user?.name || 'Cliente'}!`}>
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Menu Lateral */}
        <div className="lg:col-span-1">
          <div className="bg-card p-6 rounded-lg border">
            <div className="flex items-center space-x-4 mb-6">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{user?.name}</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm">{item.label}</span>
                </button>
              ))}
              
              <Separator className="my-4" />
              
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left hover:bg-destructive/10 text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-sm">Sair</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Conteúdo Principal */}
        <div className="lg:col-span-3">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Resumo */}
              <div className="grid md:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total de Pedidos</p>
                        <p className="text-2xl font-bold">{user?.orders?.length || 0}</p>
                      </div>
                      <ShoppingBag className="h-8 w-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Lista de Desejos</p>
                        <p className="text-2xl font-bold">{user?.preferences?.wishlist?.length || 0}</p>
                      </div>
                      <Heart className="h-8 w-8 text-pink-600" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Endereços</p>
                        <p className="text-2xl font-bold">{user?.addresses?.length || 0}</p>
                      </div>
                      <MapPin className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Dados Pessoais */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Dados Pessoais
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(!isEditing)}
                    >
                      <Edit3 className="h-4 w-4 mr-2" />
                      {isEditing ? 'Cancelar' : 'Editar'}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name" className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Nome completo
                          </Label>
                          <Input
                            id="name"
                            value={editData.name}
                            onChange={(e) => setEditData({...editData, name: e.target.value})}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="email" className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            value={editData.email}
                            onChange={(e) => setEditData({...editData, email: e.target.value})}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="phone" className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          Telefone
                        </Label>
                        <Input
                          id="phone"
                          value={editData.phone}
                          onChange={(e) => setEditData({...editData, phone: formatPhone(e.target.value)})}
                          placeholder="(11) 99999-9999"
                          className="mt-1"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleSaveProfile}>
                          Salvar Alterações
                        </Button>
                        <Button variant="outline" onClick={() => setIsEditing(false)}>
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Nome
                          </p>
                          <p className="font-medium">{user?.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email
                          </p>
                          <p className="font-medium">{user?.email}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            Telefone
                          </p>
                          <p className="font-medium">{user?.phone || 'Não informado'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            Membro desde
                          </p>
                          <p className="font-medium">
                            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('pt-BR') : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Pedidos Recentes */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Pedidos Recentes
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={() => setActiveTab('orders')}>
                      Ver todos
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {user?.orders && user.orders.length > 0 ? (
                    <div className="space-y-4">
                      {user.orders.slice(0, 3).map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">Pedido #{order.id}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString('pt-BR')} • {order.items.length} item(s)
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">R$ {order.total.toFixed(2)}</p>
                            <Badge variant={
                              order.status === 'delivered' ? 'default' :
                              order.status === 'shipped' ? 'secondary' :
                              order.status === 'cancelled' ? 'destructive' : 'outline'
                            }>
                              {order.status === 'delivered' ? 'Entregue' :
                               order.status === 'shipped' ? 'Em transporte' :
                               order.status === 'processing' ? 'Processando' :
                               order.status === 'confirmed' ? 'Confirmado' :
                               order.status === 'cancelled' ? 'Cancelado' : 'Pendente'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Você ainda não fez nenhum pedido.</p>
                      <Button asChild className="mt-4">
                        <Link to="/catalogo">Começar a comprar</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'orders' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Meus Pedidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {user?.orders && user.orders.length > 0 ? (
                  <div className="space-y-4">
                    {user.orders.map((order) => (
                      <div key={order.id} className="border rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold">Pedido #{order.id}</h4>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">R$ {order.total.toFixed(2)}</p>
                            <Badge variant={
                              order.status === 'delivered' ? 'default' :
                              order.status === 'shipped' ? 'secondary' :
                              order.status === 'cancelled' ? 'destructive' : 'outline'
                            }>
                              {order.status === 'delivered' ? 'Entregue' :
                               order.status === 'shipped' ? 'Em transporte' :
                               order.status === 'processing' ? 'Processando' :
                               order.status === 'confirmed' ? 'Confirmado' :
                               order.status === 'cancelled' ? 'Cancelado' : 'Pendente'}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-4 p-3 bg-muted rounded-lg">
                              <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                                <Package className="h-6 w-6 text-gray-400" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Quantidade: {item.quantity} • R$ {item.price.toFixed(2)} cada
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">R$ {(item.price * item.quantity).toFixed(2)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="h-4 w-4" />
                              Entrega: {order.shippingAddress?.street}, {order.shippingAddress?.number}
                            </div>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              Ver detalhes
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Nenhum pedido encontrado</h3>
                    <p className="text-muted-foreground mb-6">Você ainda não fez nenhum pedido em nossa loja.</p>
                    <Button asChild>
                      <Link to="/catalogo">Começar a comprar</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'addresses' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Meus Endereços
                  </CardTitle>
                  <Button onClick={() => setIsAddingAddress(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Endereço
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {user?.addresses && user.addresses.length > 0 ? (
                  <div className="grid gap-4">
                    {user.addresses.map((address) => (
                      <div key={address.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">{address.label}</h4>
                              {address.isDefault && (
                                <Badge variant="secondary">Padrão</Badge>
                              )}
                            </div>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <p>{address.street}, {address.number}</p>
                              {address.complement && <p>{address.complement}</p>}
                              <p>{address.neighborhood}</p>
                              <p>{address.city} - {address.state}</p>
                              <p>CEP: {address.zipCode}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingAddressId(address.id);
                                setNewAddress(address);
                                setIsAddingAddress(true);
                              }}
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteAddress(address.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Nenhum endereço cadastrado</h3>
                    <p className="text-muted-foreground mb-6">Adicione um endereço para facilitar suas compras.</p>
                    <Button onClick={() => setIsAddingAddress(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar primeiro endereço
                    </Button>
                  </div>
                )}

                {/* Modal de Adicionar/Editar Endereço */}
                {isAddingAddress && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-background p-6 rounded-lg w-full max-w-md mx-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">
                          {editingAddressId ? 'Editar Endereço' : 'Novo Endereço'}
                        </h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setIsAddingAddress(false);
                            setEditingAddressId(null);
                            setNewAddress({
                              street: '',
                              number: '',
                              complement: '',
                              neighborhood: '',
                              city: '',
                              state: '',
                              zipCode: '',
                              label: '',
                              isDefault: false
                            });
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="label">Nome do endereço</Label>
                          <Input
                            id="label"
                            value={newAddress.label}
                            onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                            placeholder="Ex: Casa, Trabalho"
                          />
                        </div>

                        <div>
                          <Label htmlFor="zipCode">CEP</Label>
                          <Input
                            id="zipCode"
                            value={newAddress.zipCode}
                            onChange={(e) => setNewAddress({...newAddress, zipCode: e.target.value})}
                            placeholder="00000-000"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div className="col-span-2">
                            <Label htmlFor="street">Rua</Label>
                            <Input
                              id="street"
                              value={newAddress.street}
                              onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                            />
                          </div>
                          <div>
                            <Label htmlFor="number">Número</Label>
                            <Input
                              id="number"
                              value={newAddress.number}
                              onChange={(e) => setNewAddress({...newAddress, number: e.target.value})}
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="complement">Complemento</Label>
                          <Input
                            id="complement"
                            value={newAddress.complement}
                            onChange={(e) => setNewAddress({...newAddress, complement: e.target.value})}
                            placeholder="Apto, Bloco, etc."
                          />
                        </div>

                        <div>
                          <Label htmlFor="neighborhood">Bairro</Label>
                          <Input
                            id="neighborhood"
                            value={newAddress.neighborhood}
                            onChange={(e) => setNewAddress({...newAddress, neighborhood: e.target.value})}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label htmlFor="city">Cidade</Label>
                            <Input
                              id="city"
                              value={newAddress.city}
                              onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                            />
                          </div>
                          <div>
                            <Label htmlFor="state">Estado</Label>
                            <Input
                              id="state"
                              value={newAddress.state}
                              onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                              placeholder="SP"
                            />
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="isDefault"
                            checked={newAddress.isDefault}
                            onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})}
                            className="rounded"
                          />
                          <Label htmlFor="isDefault">Definir como endereço padrão</Label>
                        </div>

                        <div className="flex gap-2 pt-4">
                          <Button onClick={handleAddAddress} className="flex-1">
                            {editingAddressId ? 'Salvar Alterações' : 'Adicionar Endereço'}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setIsAddingAddress(false);
                              setEditingAddressId(null);
                              setNewAddress({
                                street: '',
                                number: '',
                                complement: '',
                                neighborhood: '',
                                city: '',
                                state: '',
                                zipCode: '',
                                label: '',
                                isDefault: false
                              });
                            }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'wishlist' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Lista de Desejos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {user?.preferences?.wishlist && user.preferences.wishlist.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {user.preferences.wishlist.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                          <Package className="h-8 w-8 text-gray-400" />
                        </div>
                        <h4 className="font-semibold mb-2">{item.name}</h4>
                        <p className="text-lg font-bold text-primary mb-3">R$ {item.price.toFixed(2)}</p>
                        <div className="flex gap-2">
                          <Button size="sm" className="flex-1">
                            Adicionar ao carrinho
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeFromWishlist && removeFromWishlist(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Sua lista de desejos está vazia</h3>
                    <p className="text-muted-foreground mb-6">Adicione produtos que você gostaria de comprar mais tarde.</p>
                    <Button asChild>
                      <Link to="/catalogo">Explorar produtos</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'settings' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Configurações da Conta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Alterar Senha */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Alterar Senha
                      </h4>
                      <p className="text-sm text-muted-foreground">Mantenha sua conta segura</p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setIsChangingPassword(!isChangingPassword)}
                    >
                      {isChangingPassword ? 'Cancelar' : 'Alterar'}
                    </Button>
                  </div>

                  {isChangingPassword && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="currentPassword">Senha atual</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPassword ? 'text' : 'password'}
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="newPassword">Nova senha</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showNewPassword ? 'text' : 'password'}
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                          >
                            {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <Button onClick={handleChangePassword}>
                        Alterar Senha
                      </Button>
                    </div>
                  )}
                </div>

                {/* Notificações */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold flex items-center gap-2">
                        <Bell className="h-4 w-4" />
                        Notificações
                      </h4>
                      <p className="text-sm text-muted-foreground">Gerencie suas preferências de notificação</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="emailNotifications" className="rounded" defaultChecked />
                        <Label htmlFor="emailNotifications" className="text-sm">Notificações por email</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="orderUpdates" className="rounded" defaultChecked />
                        <Label htmlFor="orderUpdates" className="text-sm">Atualizações de pedidos</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="promotions" className="rounded" />
                        <Label htmlFor="promotions" className="text-sm">Ofertas e promoções</Label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Privacidade */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Privacidade
                      </h4>
                      <p className="text-sm text-muted-foreground">Controle seus dados pessoais</p>
                    </div>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm">
                        Baixar meus dados
                      </Button>
                      <Button variant="destructive" size="sm">
                        Excluir conta
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default Conta;