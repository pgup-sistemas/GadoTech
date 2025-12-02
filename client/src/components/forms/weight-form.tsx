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

const weightSchema = z.object({
  animal_id: z.string().min(1, "Animal é obrigatório"),
  weight: z.coerce.number().min(1, "Peso deve ser maior que 0"),
  date_measured: z.string().min(1, "Data é obrigatória"),
  notes: z.string().optional(),
});

type WeightFormValues = z.infer<typeof weightSchema>;

interface WeightFormProps {
  preselectedAnimalId?: string;
  onSuccess?: () => void;
}

export function WeightForm({ preselectedAnimalId, onSuccess }: WeightFormProps) {
  const { addWeightRecord, animals } = useStore();
  const { toast } = useToast();

  const form = useForm<WeightFormValues>({
    resolver: zodResolver(weightSchema),
    defaultValues: {
      animal_id: preselectedAnimalId || "",
      weight: undefined, // Empty initially
      date_measured: new Date().toISOString().split("T")[0],
      notes: "",
    },
  });

  const onSubmit = (data: WeightFormValues) => {
    addWeightRecord(data);
    toast({
      title: "Peso registrado",
      description: `Peso de ${data.weight}kg salvo com sucesso.`,
    });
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
            name="weight"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Peso (kg) *</FormLabel>
                <FormControl>
                  <Input type="number" step="0.1" placeholder="0.0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="date_measured"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data *</FormLabel>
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
                <Textarea placeholder="Observações sobre a pesagem..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full font-heading font-bold">
          Registrar Peso
        </Button>
      </form>
    </Form>
  );
}
