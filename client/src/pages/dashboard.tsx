import { Layout } from "@/components/layout";
import { StatCard } from "@/components/ui/custom/stat-card";
import { useStore } from "@/lib/store";
import { Beef, Scale, Syringe, AlertTriangle, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { WeightForm } from "@/components/forms/weight-form";
import { HealthForm } from "@/components/forms/health-form";
import { StatusForm } from "@/components/forms/status-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function Dashboard() {
  const { animals, healthRecords } = useStore();
  const [weightOpen, setWeightOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>("");

  const selectedAnimal = animals.find(a => a.id === selectedAnimalId);

  // Calculate metrics
  const activeAnimals = animals.filter(a => a.status === 'ativo').length;
  const totalWeight = animals.reduce((acc, curr) => acc + (curr.last_weight || 0), 0);
  const avgWeight = activeAnimals > 0 ? (totalWeight / activeAnimals).toFixed(1) : "0";
  
  // Upcoming vaccines (next 7 days)
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  const upcomingVaccines = healthRecords.filter(r => {
    if (!r.next_dose_date) return false;
    const doseDate = new Date(r.next_dose_date);
    return doseDate >= today && doseDate <= nextWeek;
  });

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-heading font-bold tracking-tight mb-2">Visão Geral</h2>
          <p className="text-muted-foreground">Resumo da sua produção hoje.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <StatCard 
            title="Animais Ativos" 
            value={activeAnimals} 
            icon={Beef}
            trend="+2 esse mês"
            trendUp={true}
          />
          <StatCard 
            title="Peso Médio" 
            value={`${avgWeight} kg`} 
            icon={Scale}
            trend="+1.5% vs mês anterior"
            trendUp={true}
          />
          <StatCard 
            title="Vacinas a Vencer" 
            value={upcomingVaccines.length} 
            icon={Syringe}
            trend={upcomingVaccines.length > 0 ? "Atenção necessária" : "Em dia"}
            trendUp={upcomingVaccines.length === 0}
            className={upcomingVaccines.length > 0 ? "border-destructive/50 bg-destructive/5" : ""}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Activity Feed / Alerts */}
          <Card className="col-span-4 bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Próximas Atividades</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingVaccines.length > 0 ? (
                <div className="space-y-4">
                  {upcomingVaccines.map(record => {
                    const animal = animals.find(a => a.id === record.animal_id);
                    return (
                      <div key={record.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border/50">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                            <AlertTriangle className="h-5 w-5 text-destructive" />
                          </div>
                          <div>
                            <p className="font-medium">{record.product_name}</p>
                            <p className="text-sm text-muted-foreground">
                              Animal: <span className="text-foreground">{animal?.earring_number}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-destructive">
                            {new Date(record.next_dose_date!).toLocaleDateString('pt-BR')}
                          </p>
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary">
                            Aplicar
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                    <Syringe className="h-6 w-6 text-primary" />
                  </div>
                  <p>Nenhuma vacina vencendo nos próximos 7 dias.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions or Recent */}
          <Card className="col-span-3 bg-primary/5 border-primary/10">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-primary">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Dialog open={weightOpen} onOpenChange={setWeightOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="justify-between h-12 border-primary/20 hover:bg-primary/10 hover:text-primary group w-full">
                    Registrar Pesagem
                    <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Registrar Pesagem</DialogTitle>
                    <DialogDescription>
                      Atualize o peso de um animal do rebanho.
                    </DialogDescription>
                  </DialogHeader>
                  <WeightForm onSuccess={() => setWeightOpen(false)} />
                </DialogContent>
              </Dialog>

              <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="justify-between h-12 border-primary/20 hover:bg-primary/10 hover:text-primary group w-full">
                    Nova Vacina
                    <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nova Vacina / Tratamento</DialogTitle>
                    <DialogDescription>
                      Registre uma nova aplicação sanitária.
                    </DialogDescription>
                  </DialogHeader>
                  <HealthForm onSuccess={() => setHealthOpen(false)} />
                </DialogContent>
              </Dialog>

              <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="justify-between h-12 border-primary/20 hover:bg-primary/10 hover:text-primary group w-full">
                    Vender Animal
                    <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Registrar Venda / Baixa</DialogTitle>
                    <DialogDescription>
                      Selecione o animal para alterar o status.
                    </DialogDescription>
                  </DialogHeader>
                  
                  {!selectedAnimalId ? (
                    <div className="space-y-4">
                       <Select onValueChange={setSelectedAnimalId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o animal" />
                        </SelectTrigger>
                        <SelectContent>
                          {animals.filter(a => a.status === 'ativo').map((animal) => (
                            <SelectItem key={animal.id} value={animal.id}>
                              {animal.earring_number} {animal.name ? `- ${animal.name}` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    selectedAnimal && <StatusForm animal={selectedAnimal} onSuccess={() => {
                      setSaleOpen(false);
                      setSelectedAnimalId("");
                    }} />
                  )}
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
