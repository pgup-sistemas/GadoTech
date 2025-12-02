import { Link, useLocation } from "wouter";
import { LayoutDashboard, Beef, Syringe, Settings, LogOut, Menu, Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useStore } from "@/lib/store";
import { SyncIndicator } from "./ui/custom/sync-indicator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AnimalForm } from "@/components/forms/animal-form";
import { useState } from "react";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const logout = useStore(state => state.logout);
  const user = useStore(state => state.user);
  const [isAnimalDialogOpen, setIsAnimalDialogOpen] = useState(false);

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Painel" },
    { href: "/animals", icon: Beef, label: "Animais" },
    { href: "/health", icon: Syringe, label: "Saúde" },
    { href: "/reports", icon: FileText, label: "Relatórios" },
    { href: "/settings", icon: Settings, label: "Ajustes" },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
          <span className="text-primary-foreground font-heading font-bold text-xl">G</span>
        </div>
        <div>
          <h1 className="font-heading font-bold text-xl tracking-tight">GadoTech</h1>
          <p className="text-xs text-muted-foreground">Gestão Inteligente</p>
        </div>
      </div>

      <div className="px-4 py-2">
        <Dialog open={isAnimalDialogOpen} onOpenChange={setIsAnimalDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full justify-start gap-2 font-heading font-semibold shadow-lg shadow-primary/20" size="lg">
              <Plus className="w-5 h-5" />
              Novo Animal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Cadastrar Animal</DialogTitle>
              <DialogDescription>
                Preencha os dados abaixo para adicionar um novo animal ao rebanho.
              </DialogDescription>
            </DialogHeader>
            <AnimalForm onSuccess={() => setIsAnimalDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group
                  ${isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50 space-y-4">
        <SyncIndicator />

        <div className="flex items-center gap-3 px-2 pt-2">
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || 'Usuário'}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} className="h-8 w-8 text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-72 border-r border-border/50 bg-card/50 backdrop-blur-xl fixed h-full z-20">
        <NavContent />
      </aside>

      {/* Mobile & Content */}
      <div className="flex-1 md:ml-72 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b border-border/50 bg-card/50 backdrop-blur-md flex items-center justify-between px-4 sticky top-0 z-30">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-heading font-bold text-lg">G</span>
            </div>
            <span className="font-heading font-bold text-lg">GadoTech</span>
          </div>
          <div className="ml-auto mr-4 hidden md:block">
             <SyncIndicator />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-r-border/50 bg-card">
              <NavContent />
            </SheetContent>
          </Sheet>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}