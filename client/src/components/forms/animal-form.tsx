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
import { Camera, Upload, X } from "lucide-react";
import { useState } from "react";

const animalSchema = z.object({
  earring_number: z.string().min(1, "Número do brinco é obrigatório"),
  name: z.string().optional(),
  breed: z.string().min(1, "Raça é obrigatória"),
  sex: z.enum(["macho", "femea"]),
  birth_date: z.string().min(1, "Data de nascimento é obrigatória"),
  status: z.enum(["ativo", "vendido", "morto"]),
  notes: z.string().optional(),
  photo_url: z.string().optional(),
});

type AnimalFormValues = z.infer<typeof animalSchema>;

interface AnimalFormProps {
  animal?: Animal;
  onSuccess?: () => void;
}

export function AnimalForm({ animal, onSuccess }: AnimalFormProps) {
  const { addAnimal, updateAnimal } = useStore();
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(animal?.photo_url || null);
  const [isCapturing, setIsCapturing] = useState(false);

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
          photo_url: animal.photo_url || "",
        }
      : {
          earring_number: "",
          name: "",
          breed: "",
          sex: "macho",
          birth_date: new Date().toISOString().split("T")[0],
          status: "ativo",
          notes: "",
          photo_url: "",
        },
  });

  const handlePhotoCapture = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Wait for video to be ready
      await new Promise(resolve => video.onloadedmetadata = resolve);

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);

      const photoUrl = canvas.toDataURL('image/jpeg', 0.8);
      setPhotoPreview(photoUrl);
      form.setValue('photo_url', photoUrl);

      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      toast({
        title: "Erro ao capturar foto",
        description: "Não foi possível acessar a câmera.",
        variant: "destructive",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        form.setValue('photo_url', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    form.setValue('photo_url', '');
  };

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
        {/* Photo Upload Section */}
        <div className="space-y-2">
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Foto do Animal
          </label>
          <div className="flex flex-col gap-3">
            {photoPreview ? (
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border">
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={handleRemovePhoto}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="w-full aspect-video rounded-lg border-2 border-dashed border-border flex items-center justify-center bg-muted/30">
                <p className="text-sm text-muted-foreground">Nenhuma foto adicionada</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handlePhotoCapture}
                disabled={isCapturing}
                className="w-full"
              >
                <Camera className="w-4 h-4 mr-2" />
                {isCapturing ? "Capturando..." : "Tirar Foto"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('photo-upload')?.click()}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                Galeria
              </Button>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </div>
          </div>
        </div>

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
