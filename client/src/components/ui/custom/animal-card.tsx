import { Animal } from "@/lib/mock-data";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Weight, Calendar, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AnimalCardProps {
  animal: Animal;
  onClick?: () => void;
}

export function AnimalCard({ animal, onClick }: AnimalCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativo': return "bg-primary/20 text-primary border-primary/20";
      case 'vendido': return "bg-blue-500/20 text-blue-500 border-blue-500/20";
      case 'morto': return "bg-destructive/20 text-destructive border-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card 
      className="overflow-hidden border-border/50 hover:border-primary/50 transition-colors cursor-pointer group bg-card"
      onClick={onClick}
    >
      <div className="aspect-[4/3] relative overflow-hidden bg-muted">
        {animal.photo_url ? (
          <img 
            src={animal.photo_url} 
            alt={animal.name || animal.earring_number}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
            <span className="text-4xl font-heading font-bold opacity-20">GadoTech</span>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant="outline" className={getStatusColor(animal.status)}>
            {animal.status.toUpperCase()}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-heading font-bold text-lg leading-none mb-1">
              {animal.name || "Sem nome"}
            </h3>
            <p className="text-sm text-muted-foreground font-mono">
              {animal.earring_number}
            </p>
          </div>
          <Badge variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20 border-secondary/20">
            {animal.breed}
          </Badge>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Weight className="w-4 h-4 text-primary" />
            <span>{animal.last_weight ? `${animal.last_weight} kg` : '---'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4 text-primary" />
            <span>{new Date(animal.birth_date).getFullYear()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
