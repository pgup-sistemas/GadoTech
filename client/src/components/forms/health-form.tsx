import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

import { HealthRecord } from "@/lib/mock-data";

const healthSchema = z.object({
  animal_id: z.string().min(1, "Animal é obrigatório"),
  type: z.enum(["vacina", "vermifugo", "tratamento"]),
  product_name: z.string().min(1, "Nome do produto é obrigatório"),
  date_applied: z.string().min(1, "Data da aplicação é obrigatória"),
  next_dose_date: z.string().optional(),
  notes: z.string().optional(),
});

type HealthFormValues = z.infer<typeof healthSchema>;

interface HealthFormProps {
  preselectedAnimalId?: string;
  initialData?: HealthRecord;
  onSuccess?: () => void;
}

export function HealthForm({ preselectedAnimalId, initialData, onSuccess }: HealthFormProps) {
  const { addHealthRecord, updateHealthRecord, animals } = useStore();
  const { toast } = useToast();

  const form = useForm<HealthFormValues>({
    resolver: zodResolver(healthSchema),
    defaultValues: initialData 
      ? {
          animal_id: initialData.animal_id,
          type: initialData.type,
          product_name: initialData.product_name,
          date_applied: initialData.date_applied,
          next_dose_date: initialData.next_dose_date || "",
          notes: initialData.notes || "",
        }
      : {
          animal_id: preselectedAnimalId || "",
          type: "vacina",
          product_name: "",
          date_applied: new Date().toISOString().split("T")[0],
          next_dose_date: "",
          notes: "",
        },
  });

  const onSubmit = (data: HealthFormValues) => {
    if (initialData) {
      updateHealthRecord(initialData.id, data);
      toast({
        title: "Registro atualizado",
        description: "Informações de saúde atualizadas com sucesso.",
      });
    } else {
      addHealthRecord(data);
      toast({
        title: "Registro de saúde salvo",
        description: `Registro adicionado com sucesso.`,
      });
    }
    onSuccess?.();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {!preselectedAnimalId && (
          <FormField
            control={form.control}
            name="animal_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Animal *</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo *</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vacina">Vacina</SelectItem>
                      <SelectItem value="vermifugo">Vermífugo</SelectItem>
                      <SelectItem value="tratamento">Tratamento</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="product_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Produto *</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Febre Aftosa" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date_applied"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data Aplicação *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="next_dose_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Próxima Dose</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anotações</FormLabel>
              <FormControl>
                <Textarea placeholder="Observações..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full font-heading font-bold">
          {initialData ? "Salvar Alterações" : "Registrar"}
        </Button>
      </form>
    </Form>
  );
}
