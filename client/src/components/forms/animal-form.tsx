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
import { Animal } from "@/lib/mock-data";

const animalSchema = z.object({
  earring_number: z.string().min(1, "Número do brinco é obrigatório"),
  name: z.string().optional(),
  breed: z.string().min(1, "Raça é obrigatória"),
  sex: z.enum(["macho", "femea"]),
  birth_date: z.string().min(1, "Data de nascimento é obrigatória"),
  status: z.enum(["ativo", "vendido", "morto"]),
  notes: z.string().optional(),
});

type AnimalFormValues = z.infer<typeof animalSchema>;

interface AnimalFormProps {
  animal?: Animal;
  onSuccess?: () => void;
}

export function AnimalForm({ animal, onSuccess }: AnimalFormProps) {
  const { addAnimal, updateAnimal } = useStore();
  const { toast } = useToast();

  const form = useForm<AnimalFormValues>({
    resolver: zodResolver(animalSchema),
    defaultValues: animal
      ? {
          earring_number: animal.earring_number,
          name: animal.name || "",
          breed: animal.breed,
          sex: animal.sex,
          birth_date: animal.birth_date,
          status: animal.status,
          notes: animal.notes || "",
        }
      : {
          earring_number: "",
          name: "",
          breed: "",
          sex: "macho",
          birth_date: new Date().toISOString().split("T")[0],
          status: "ativo",
          notes: "",
        },
  });

  const onSubmit = (data: AnimalFormValues) => {
    if (animal) {
      updateAnimal(animal.id, data);
      toast({
        title: "Animal atualizado",
        description: `${data.earring_number} foi atualizado com sucesso.`,
      });
    } else {
      addAnimal(data);
      toast({
        title: "Animal cadastrado",
        description: `${data.earring_number} foi adicionado ao rebanho.`,
      });
    }
    onSuccess?.();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="earring_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Brinco *</FormLabel>
                <FormControl>
                  <Input placeholder="BR-2024-000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome (Opcional)</FormLabel>
                <FormControl>
                  <Input placeholder="Mimosa" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="breed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Raça *</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Nelore">Nelore</SelectItem>
                      <SelectItem value="Angus">Angus</SelectItem>
                      <SelectItem value="Brahman">Brahman</SelectItem>
                      <SelectItem value="Girolando">Girolando</SelectItem>
                      <SelectItem value="Senepol">Senepol</SelectItem>
                      <SelectItem value="Cruzado">Cruzado</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sex"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sexo *</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="macho">Macho</SelectItem>
                      <SelectItem value="femea">Fêmea</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="birth_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nascimento *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status *</FormLabel>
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
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anotações</FormLabel>
              <FormControl>
                <Textarea placeholder="Observações sobre o animal..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full font-heading font-bold">
          {animal ? "Salvar Alterações" : "Cadastrar Animal"}
        </Button>
      </form>
    </Form>
  );
}
