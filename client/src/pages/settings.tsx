import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useStore } from "@/lib/store";
import { User, Bell, Shield, Database, Moon, Sun, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { user, logout } = useStore();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true); // Default to dark as per design
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    if ("Notification" in window) {
      setIsSupported(true);
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          setIsEnabled(true);
        } else {
          setIsEnabled(false);
        }
      });
    }
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Perfil atualizado",
      description: "Suas informações foram salvas com sucesso.",
    });
  };

  const handleResetData = () => {
    if (confirm("Tem certeza? Isso apagará todos os dados locais (simulação).")) {
      window.location.reload();
    }
  };

  const handleToggleNotifications = (checked: boolean) => {
    if (checked) {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          setIsEnabled(true);
          toast({
            title: "Notificações habilitadas",
            description: "Você receberá alertas de vacinas.",
          });
        } else {
          setIsEnabled(false);
          toast({
            title: "Permissão negada",
            description: "Não foi possível habilitar notificações.",
            variant: "destructive",
          });
        }
      });
    } else {
      setIsEnabled(false);
      toast({
        title: "Notificações desabilitadas",
        description: "Você não receberá mais alertas de vacinas.",
      });
    }
  };

  return (
    <Layout>
      <div className="space-y-8 max-w-4xl mx-auto">
        <div>
          <h2 className="text-3xl font-heading font-bold tracking-tight mb-2">Ajustes</h2>
          <p className="text-muted-foreground">Gerencie suas preferências e conta.</p>
        </div>

        <div className="grid gap-6">
          {/* Profile Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                <CardTitle>Perfil</CardTitle>
              </div>
              <CardDescription>Suas informações pessoais.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <Input id="name" defaultValue={user?.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue={user?.email} disabled className="bg-muted" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit">Salvar Alterações</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                <CardTitle>Preferências</CardTitle>
              </div>
              <CardDescription>Personalize sua experiência.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Notificações</Label>
                  <p className="text-sm text-muted-foreground">
                    {isSupported
                      ? "Receba notificações de doses vencendo (3 dias antes)"
                      : "Notificações não suportadas neste navegador"}
                  </p>
                </div>
                <Switch
                  checked={isEnabled}
                  onCheckedChange={handleToggleNotifications}
                  disabled={!isSupported}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Modo Escuro</Label>
                  <p className="text-sm text-muted-foreground">Alternar entre tema claro e escuro.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-muted-foreground" />
                  <Switch checked={darkMode} onCheckedChange={setDarkMode} />
                  <Moon className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/20 bg-destructive/5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-destructive" />
                <CardTitle className="text-destructive">Área de Perigo</CardTitle>
              </div>
              <CardDescription>Ações irreversíveis.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-background/50">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-destructive font-medium">
                    <Database className="w-4 h-4" />
                    Resetar Dados
                  </div>
                  <p className="text-sm text-muted-foreground">Apaga todos os animais e registros (apenas local).</p>
                </div>
                <Button variant="destructive" size="sm" onClick={handleResetData}>Resetar</Button>
              </div>

              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-background/50">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-destructive font-medium">
                    <LogOut className="w-4 h-4" />
                    Sair da Conta
                  </div>
                  <p className="text-sm text-muted-foreground">Encerrar sessão atual.</p>
                </div>
                <Button variant="outline" size="sm" className="border-destructive/50 text-destructive hover:bg-destructive/10" onClick={logout}>Sair</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}