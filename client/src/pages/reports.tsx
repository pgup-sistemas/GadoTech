
import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, Syringe, AlertTriangle } from "lucide-react";
import { format, addDays, isAfter, isBefore } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ReportsPage() {
  const { healthRecords, animals } = useStore();
  
  // Vaccines expiring in next 30 days
  const today = new Date();
  const next30Days = addDays(today, 30);
  
  const upcomingVaccines = healthRecords.filter(record => {
    if (!record.next_dose_date) return false;
    const doseDate = new Date(record.next_dose_date);
    return isAfter(doseDate, today) && isBefore(doseDate, next30Days);
  }).sort((a, b) => new Date(a.next_dose_date!).getTime() - new Date(b.next_dose_date!).getTime());

  // Overdue vaccines
  const overdueVaccines = healthRecords.filter(record => {
    if (!record.next_dose_date) return false;
    return isBefore(new Date(record.next_dose_date), today);
  });

  // Animals without recent health records (no records in last 90 days)
  const days90Ago = addDays(today, -90);
  const animalsWithoutRecentRecords = animals.filter(animal => {
    if (animal.status !== 'ativo') return false;
    const animalRecords = healthRecords.filter(r => r.animal_id === animal.id);
    if (animalRecords.length === 0) return true;
    const mostRecent = animalRecords.sort((a, b) => 
      new Date(b.date_applied).getTime() - new Date(a.date_applied).getTime()
    )[0];
    return isBefore(new Date(mostRecent.date_applied), days90Ago);
  });

  // Statistics by type
  const vaccinasCount = healthRecords.filter(r => r.type === 'vacina').length;
  const vermifugosCount = healthRecords.filter(r => r.type === 'vermifugo').length;
  const tratamentosCount = healthRecords.filter(r => r.type === 'tratamento').length;

  const handleExport = () => {
    // Simple CSV export
    const csvData = healthRecords.map(record => {
      const animal = animals.find(a => a.id === record.animal_id);
      return {
        Brinco: animal?.earring_number || 'N/A',
        Nome: animal?.name || '',
        Tipo: record.type,
        Produto: record.product_name,
        DataAplicacao: record.date_applied,
        ProximaDose: record.next_dose_date || '',
        Observacoes: record.notes || ''
      };
    });

    const csv = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-saude-${format(today, 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-heading font-bold tracking-tight mb-2">Relatórios de Saúde</h2>
            <p className="text-muted-foreground">Análise completa do histórico sanitário do rebanho</p>
          </div>
          <Button onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total de Registros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{healthRecords.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Vacinas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">{vaccinasCount}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Vermífugos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-500">{vermifugosCount}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tratamentos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{tratamentosCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts Section */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Overdue Vaccines */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5" />
                Vacinas Vencidas ({overdueVaccines.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {overdueVaccines.length > 0 ? (
                <div className="space-y-3">
                  {overdueVaccines.slice(0, 5).map(record => {
                    const animal = animals.find(a => a.id === record.animal_id);
                    return (
                      <div key={record.id} className="flex items-center justify-between p-3 bg-destructive/5 rounded-lg border border-destructive/20">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{animal?.earring_number}</p>
                          <p className="text-xs text-muted-foreground">{record.product_name}</p>
                        </div>
                        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                          {format(new Date(record.next_dose_date!), "dd/MM/yy")}
                        </Badge>
                      </div>
                    );
                  })}
                  {overdueVaccines.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{overdueVaccines.length - 5} mais vencidas
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhuma vacina vencida
                </p>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Vaccines */}
          <Card className="border-orange-500/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-500">
                <Calendar className="w-5 h-5" />
                Próximas Doses (30 dias)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingVaccines.length > 0 ? (
                <div className="space-y-3">
                  {upcomingVaccines.slice(0, 5).map(record => {
                    const animal = animals.find(a => a.id === record.animal_id);
                    return (
                      <div key={record.id} className="flex items-center justify-between p-3 bg-orange-500/5 rounded-lg border border-orange-500/20">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{animal?.earring_number}</p>
                          <p className="text-xs text-muted-foreground">{record.product_name}</p>
                        </div>
                        <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                          {format(new Date(record.next_dose_date!), "dd/MM/yy")}
                        </Badge>
                      </div>
                    );
                  })}
                  {upcomingVaccines.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{upcomingVaccines.length - 5} mais programadas
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhuma dose programada
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Animals without recent records */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Syringe className="w-5 h-5" />
              Animais sem Registros Recentes ({animalsWithoutRecentRecords.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {animalsWithoutRecentRecords.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {animalsWithoutRecentRecords.map(animal => (
                  <div key={animal.id} className="p-3 bg-muted/50 rounded-lg border border-border/50 text-center">
                    <p className="font-medium text-sm">{animal.earring_number}</p>
                    {animal.name && (
                      <p className="text-xs text-muted-foreground truncate">{animal.name}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                Todos os animais possuem registros recentes
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
