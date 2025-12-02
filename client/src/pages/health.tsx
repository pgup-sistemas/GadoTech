import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Syringe, Filter, Plus, Search, Calendar, AlertCircle, CheckCircle2, MoreVertical, Edit, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { HealthRecord } from "@/lib/mock-data";
import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { HealthForm } from "@/components/forms/health-form";
import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function HealthPage() {
  const { healthRecords, animals, deleteHealthRecord } = useStore();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<HealthRecord | null>(null);

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este registro?")) {
      deleteHealthRecord(id);
    }
  };

  const handleEdit = (record: HealthRecord) => {
    setEditingRecord(record);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingRecord(null);
  };

  const filteredRecords = healthRecords.filter(record => {
    const animal = animals.find(a => a.id === record.animal_id);
    const matchesSearch = 
      record.product_name.toLowerCase().includes(search.toLowerCase()) ||
      (animal && animal.earring_number.toLowerCase().includes(search.toLowerCase())) ||
      (animal && animal.name && animal.name.toLowerCase().includes(search.toLowerCase()));
    
    const matchesType = typeFilter === "all" || record.type === typeFilter;

    return matchesSearch && matchesType;
  }).sort((a, b) => new Date(b.date_applied).getTime() - new Date(a.date_applied).getTime());

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'vacina': return "bg-blue-500/20 text-blue-500 border-blue-500/20";
      case 'vermifugo': return "bg-purple-500/20 text-purple-500 border-purple-500/20";
      case 'tratamento': return "bg-orange-500/20 text-orange-500 border-orange-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-heading font-bold tracking-tight mb-2">Saúde Animal</h2>
            <p className="text-muted-foreground">Histórico de vacinas, vermífugos e tratamentos.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20 font-heading font-semibold" onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Registro
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingRecord ? "Editar Registro" : "Novo Registro de Saúde"}</DialogTitle>
                <DialogDescription>
                  {editingRecord ? "Edite as informações do registro." : "Adicione uma vacina, vermífugo ou tratamento."}
                </DialogDescription>
              </DialogHeader>
              <HealthForm 
                initialData={editingRecord || undefined} 
                onSuccess={handleCloseDialog} 
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por produto ou animal..." 
              className="pl-9 bg-card/50 border-border/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px] bg-card/50 border-border/50">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <SelectValue placeholder="Tipo" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="vacina">Vacinas</SelectItem>
              <SelectItem value="vermifugo">Vermífugos</SelectItem>
              <SelectItem value="tratamento">Tratamentos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Timeline/List */}
        <div className="space-y-4">
          {filteredRecords.length > 0 ? (
            filteredRecords.map(record => {
              const animal = animals.find(a => a.id === record.animal_id);
              const isOverdue = record.next_dose_date && new Date(record.next_dose_date) < new Date();
              
              return (
                <Card key={record.id} className="bg-card border-border/50 hover:border-primary/20 transition-colors">
                  <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-full ${getTypeColor(record.type).split(' ')[0]}`}>
                        <Syringe className={`w-5 h-5 ${getTypeColor(record.type).split(' ')[1]}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-heading font-semibold text-lg">{record.product_name}</h3>
                          <Badge variant="outline" className={getTypeColor(record.type)}>
                            {record.type.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                          <span className="flex items-center gap-1">
                            <span className="font-medium text-foreground">Animal:</span> 
                            {animal ? `${animal.earring_number} ${animal.name ? `(${animal.name})` : ''}` : 'Desconhecido'}
                          </span>
                          <span className="hidden sm:inline">•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Aplicado em: {format(new Date(record.date_applied), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {record.next_dose_date && (
                      <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                        isOverdue 
                          ? "bg-destructive/10 border-destructive/20 text-destructive" 
                          : "bg-secondary/10 border-secondary/20 text-secondary"
                      }`}>
                        {isOverdue ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                        <div className="text-xs font-medium">
                          <div className="uppercase opacity-70 text-[10px]">Próxima Dose</div>
                          <div>{format(new Date(record.next_dose_date), "dd/MM/yyyy")}</div>
                        </div>
                      </div>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(record)}>
                          <Edit className="mr-2 h-4 w-4" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(record.id)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="text-center py-20 bg-card/30 rounded-xl border border-border/30 border-dashed">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Syringe className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-1">Nenhum registro encontrado</h3>
              <p className="text-muted-foreground">Tente ajustar os filtros ou adicione um novo registro.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
