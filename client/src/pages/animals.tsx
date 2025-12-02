import { Layout } from "@/components/layout";
import { AnimalCard } from "@/components/ui/custom/animal-card";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, Plus } from "lucide-react";
import { useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AnimalForm } from "@/components/forms/animal-form";

export default function AnimalsPage() {
  const animals = useStore(state => state.animals);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredAnimals = animals.filter(animal => 
    animal.earring_number.toLowerCase().includes(search.toLowerCase()) ||
    (animal.name && animal.name.toLowerCase().includes(search.toLowerCase())) ||
    animal.breed.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-heading font-bold tracking-tight mb-2">Animais</h2>
            <p className="text-muted-foreground">Gerencie seu rebanho.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20 font-heading font-semibold">
                <Plus className="w-4 h-4 mr-2" />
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
              <AnimalForm onSuccess={() => setIsDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters & Search */}
        <div className="flex gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por brinco, nome ou raça..." 
              className="pl-9 bg-card/50 border-border/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" className="border-border/50 bg-card/50">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAnimals.map(animal => (
            <AnimalCard 
              key={animal.id} 
              animal={animal} 
              onClick={() => window.location.href = `/animals/${animal.id}`}
            />
          ))}
        </div>
        
        {filteredAnimals.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">Nenhum animal encontrado.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
