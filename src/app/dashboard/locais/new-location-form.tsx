"use client";

import { useActionState } from "react";
import { createLocation } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";

interface Props {
  onClose: () => void;
}

const TYPES = [
  { value: "refeitorio", label: "Refeitório" },
  { value: "abrigo", label: "Abrigo" },
  { value: "associacao", label: "Associação" },
  { value: "gabinete", label: "Gabinete Social" },
  { value: "saude", label: "Saúde" },
  { value: "outro", label: "Outro" },
];

export default function NewLocationForm({ onClose }: Props) {
  const [state, action, isPending] = useActionState(createLocation, null);

  if (state?.success) {
    return (
      <div className="p-6 text-center">
        <div className="text-green-600 font-semibold mb-2">Local adicionado!</div>
        <button onClick={onClose} className="text-sm text-gray-500 hover:underline">Fechar</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-gray-900">Novo Local de Apoio</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <form action={action} className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label htmlFor="name">Nome *</Label>
              <Input id="name" name="name" required className="mt-1" placeholder="Banco Alimentar de Lisboa" />
            </div>
            <div>
              <Label htmlFor="type">Tipo *</Label>
              <select
                id="type"
                name="type"
                required
                className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {TYPES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="parish">Freguesia</Label>
              <Input id="parish" name="parish" className="mt-1" placeholder="Lisboa" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="address">Morada</Label>
              <Input id="address" name="address" className="mt-1" placeholder="Rua das Flores 12, Lisboa" />
            </div>
            <div>
              <Label htmlFor="lat">Latitude *</Label>
              <Input id="lat" name="lat" type="number" step="any" required className="mt-1" placeholder="38.7169" />
            </div>
            <div>
              <Label htmlFor="lng">Longitude *</Label>
              <Input id="lng" name="lng" type="number" step="any" required className="mt-1" placeholder="-9.1399" />
            </div>
            <div>
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" name="phone" className="mt-1" placeholder="21 000 0000" />
            </div>
            <div>
              <Label htmlFor="schedule">Horário</Label>
              <Input id="schedule" name="schedule" className="mt-1" placeholder="Seg-Sex 9h-18h" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" className="mt-1" placeholder="info@local.pt" />
            </div>
            <div>
              <Label htmlFor="website">Website</Label>
              <Input id="website" name="website" className="mt-1" placeholder="https://local.pt" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="services_pt">Serviços (separados por vírgula)</Label>
              <Input id="services_pt" name="services_pt" className="mt-1" placeholder="Refeições, Apoio social, Vestuário" />
            </div>
          </div>

          {state?.error && (
            <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {state.error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors">
              Cancelar
            </button>
            <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700">
              {isPending ? "A guardar..." : "Adicionar Local"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
