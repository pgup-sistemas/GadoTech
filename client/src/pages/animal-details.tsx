import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { useLocation, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Weight, Calendar, Syringe, FileText, Edit2, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { WeightForm } from "@/components/forms/weight-form";
import { HealthForm } from "@/components/forms/health-form";
import { AnimalForm } from "@/components/forms/animal-form";
import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AnimalDetailsPage() {
  const [match, params] = useRoute("/animals/:id");
  const [, setLocation] = useLocation();
  const { animals, weightRecords, healthRecords } = useStore();

  const [editOpen, setEditOpen] = useState(false);
  const [weightOpen, setWeightOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);

  if (!match || !params) return null;

  const animal = animals.find(a => a.id === params.id);

  if (!animal) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <h2 className="text-2xl font-bold mb-4">Animal não encontrado</h2>
          <Button onClick={() => setLocation("/animals")}>Voltar para Lista</Button>
        </div>
      </Layout>
    );
  }

  // Filter records for this animal
  const animalWeights = weightRecords
    .filter(w => w.animal_id === animal.id)
    .sort((a, b) => new Date(a.date_measured).getTime() - new Date(b.date_measured).getTime());
  
  const animalHealth = healthRecords
    .filter(h => h.animal_id === animal.id)
    .sort((a, b) => new Date(b.date_applied).getTime() - new Date(a.date_applied).getTime());

  // Prepare chart data
  const chartData = animalWeights.map(w => ({
    date: format(new Date(w.date_measured), "dd/MM/yy"),
    weight: w.weight,
    fullDate: format(new Date(w.date_measured), "dd 'de' MMMM, yyyy", { locale: ptBR }),
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativo': return "bg-primary/20 text-primary border-primary/20";
      case 'vendido': return "bg-blue-500/20 text-blue-500 border-blue-500/20";
      case 'morto': return "bg-destructive/20 text-destructive border-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/animals")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-heading font-bold flex items-center gap-3">
              {animal.name || "Sem Nome"}
              <Badge variant="outline" className={getStatusColor(animal.status)}>
                {animal.status.toUpperCase()}
              </Badge>
            </h1>
            <p className="text-muted-foreground font-mono text-lg">{animal.earring_number}</p>
          </div>
          <div className="ml-auto">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Editar
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Editar Animal</DialogTitle>
                  <DialogDescription>
                    Atualize as informações do animal.
                  </DialogDescription>
                </DialogHeader>
                <AnimalForm animal={animal} onSuccess={() => setEditOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Photo & Stats */}
          <div className="space-y-6">
            <Card className="overflow-hidden border-border/50 bg-card">
              <div className="aspect-square relative bg-muted">
                {animal.photo_url ? (
                  <img 
                    src={animal.photo_url} 
                    alt={animal.name || animal.earring_number}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    Sem foto
                  </div>
                )}
              </div>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Raça</p>
                    <p className="font-medium text-lg">{animal.breed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Sexo</p>
                    <p className="font-medium text-lg capitalize">{animal.sex}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Nascimento</p>
                    <p className="font-medium">{format(new Date(animal.birth_date), "dd/MM/yyyy")}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Idade</p>
                    <p className="font-medium">
                      {Math.floor((new Date().getTime() - new Date(animal.birth_date).getTime()) / (1000 * 60 * 60 * 24 * 30))} meses
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-border/50">
                   <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-2">Anotações</p>
                   <p className="text-sm text-muted-foreground italic">
                     {animal.notes || "Nenhuma anotação registrada."}
                   </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Tabs for Weight & Health */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="weight" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-card/50 border border-border/50">
                <TabsTrigger value="weight">Histórico de Peso</TabsTrigger>
                <TabsTrigger value="health">Histórico de Saúde</TabsTrigger>
              </TabsList>
              
              <TabsContent value="weight" className="space-y-4 mt-4">
                <Card className="border-border/50 bg-card">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-heading">Evolução de Peso</CardTitle>
                    <Dialog open={weightOpen} onOpenChange={setWeightOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="secondary">
                          <Plus className="w-4 h-4 mr-2" />
                          Nova Pesagem
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Registrar Pesagem</DialogTitle>
                          <DialogDescription>
                             Adicione um novo registro de peso para este animal.
                          </DialogDescription>
                        </DialogHeader>
                        <WeightForm preselectedAnimalId={animal.id} onSuccess={() => setWeightOpen(false)} />
                      </DialogContent>
                    </Dialog>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px] w-full">
                      {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                            <XAxis 
                              dataKey="date" 
                              stroke="hsl(var(--muted-foreground))" 
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                            />
                            <YAxis 
                              stroke="hsl(var(--muted-foreground))" 
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                              tickFormatter={(value) => `${value}kg`}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'hsl(var(--card))', 
                                borderColor: 'hsl(var(--border))',
                                borderRadius: '8px',
                                color: 'hsl(var(--foreground))'
                              }}
                              itemStyle={{ color: 'hsl(var(--primary))' }}
                              cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 2 }}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="weight" 
                              stroke="hsl(var(--primary))" 
                              strokeWidth={3}
                              dot={{ fill: 'hsl(var(--background))', stroke: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                              activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                          <Weight className="w-8 h-8 mb-2 opacity-20" />
                          <p>Nenhum registro de peso.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-2">
                   <h3 className="text-sm font-medium text-muted-foreground px-1">Registros Recentes</h3>
                   {animalWeights.slice().reverse().map(record => (
                     <div key={record.id} className="flex items-center justify-between p-3 bg-card border border-border/50 rounded-lg">
                       <div className="flex items-center gap-3">
                         <div className="p-2 bg-primary/10 rounded-full text-primary">
                           <Weight className="w-4 h-4" />
                         </div>
                         <div>
                           <p className="font-medium">{record.weight} kg</p>
                           <p className="text-xs text-muted-foreground">{record.notes || "Pesagem de rotina"}</p>
                         </div>
                       </div>
                       <p className="text-sm text-muted-foreground">
                         {format(new Date(record.date_measured), "dd/MM/yyyy")}
                       </p>
                     </div>
                   ))}
                </div>
              </TabsContent>

              <TabsContent value="health" className="space-y-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-heading font-bold">Vacinas e Tratamentos</h3>
                  <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="secondary">
                        <Plus className="w-4 h-4 mr-2" />
                        Novo Registro
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Novo Registro de Saúde</DialogTitle>
                        <DialogDescription>
                          Adicione um histórico de vacina ou tratamento.
                        </DialogDescription>
                      </DialogHeader>
                      <HealthForm preselectedAnimalId={animal.id} onSuccess={() => setHealthOpen(false)} />
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-3">
                  {animalHealth.length > 0 ? (
                    animalHealth.map(record => (
                      <div key={record.id} className="flex items-center justify-between p-4 bg-card border border-border/50 rounded-lg hover:border-primary/20 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className="mt-1">
                            {record.type === 'vacina' ? (
                              <div className="p-2 bg-blue-500/10 text-blue-500 rounded-full">
                                <Syringe className="w-4 h-4" />
                              </div>
                            ) : (
                              <div className="p-2 bg-purple-500/10 text-purple-500 rounded-full">
                                <FileText className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{record.product_name}</p>
                              <Badge variant="outline" className="text-[10px] h-5">
                                {record.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Aplicado em: {format(new Date(record.date_applied), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                            </p>
                            {record.next_dose_date && (
                              <p className="text-xs text-orange-500 mt-1 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Próxima dose: {format(new Date(record.next_dose_date), "dd/MM/yyyy")}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 border border-dashed border-border/50 rounded-xl">
                      <p className="text-muted-foreground">Nenhum registro de saúde encontrado.</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </Layout>
  );
}
