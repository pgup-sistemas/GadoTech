import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Animal } from "@/lib/mock-data";

const statusSchema = z.object({
  status: z.enum(["ativo", "vendido", "morto"]),
  notes: z.string().optional(),
});

type StatusFormValues = z.infer<typeof statusSchema>;

interface StatusFormProps {
  animal: Animal;
  onSuccess?: () => void;
}

export function StatusForm({ animal, onSuccess }: StatusFormProps) {
  const { updateAnimal } = useStore();
  const { toast } = useToast();

  const form = useForm<StatusFormValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      status: animal.status,
      notes: animal.notes || "",
    },
  });

  const onSubmit = (data: StatusFormValues) => {
    updateAnimal(animal.id, {
      status: data.status,
      notes: data.notes 
        ? `${animal.notes ? animal.notes + '\n' : ''}[${new Date().toLocaleDateString()}] Mudança de status para ${data.status.toUpperCase()}: ${data.notes}`
        : animal.notes
    });
    
    toast({
      title: "Status atualizado",
      description: `Animal agora está marcado como ${data.status.toUpperCase()}.`,
    });
    onSuccess?.();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Novo Status *</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativo">Ativo</SelectItem>
                    <SelectItem value="vendido">Vendido</SelectItem>
                    <SelectItem value="morto">Morto</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo / Observações</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Ex: Vendido para Frigorífico X por R$..." 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full font-heading font-bold" variant={form.watch("status") === 'ativo' ? 'default' : 'destructive'}>
          Confirmar Alteração
        </Button>
      </form>
    </Form>
  );
}
