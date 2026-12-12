"use client";

import { useState } from "react";
import { toggleLocation, deleteLocation } from "./actions";
import type { SupportLocation } from "@/lib/types";
import { Pencil, Trash2, Eye, EyeOff } from "lucide-react";

interface Props {
  location: SupportLocation;
}

const TYPE_LABELS: Record<string, string> = {
  refeitorio: "Refeitório",
  abrigo: "Abrigo",
  associacao: "Associação",
  gabinete: "Gabinete",
  saude: "Saúde",
  outro: "Outro",
};

export default function LocationRow({ location }: Props) {
  const [active, setActive] = useState(location.active);
  const [busy, setBusy] = useState(false);

  async function handleToggle() {
    setBusy(true);
    await toggleLocation(location.id, !active);
    setActive((a) => !a);
    setBusy(false);
  }

  async function handleDelete() {
    if (!confirm(`Eliminar "${location.name}"? Esta ação não pode ser desfeita.`)) return;
    setBusy(true);
    await deleteLocation(location.id);
  }

  return (
    <tr className={`transition-colors ${active ? "hover:bg-gray-50" : "opacity-50 bg-gray-50"}`}>
      <td className="px-4 py-3 font-medium text-sm text-gray-900">{location.name}</td>
      <td className="px-4 py-3 text-sm text-gray-600">{TYPE_LABELS[location.type] ?? location.type}</td>
      <td className="px-4 py-3 text-sm text-gray-500">{location.parish ?? "—"}</td>
      <td className="px-4 py-3 text-sm text-gray-500">{location.phone ?? "—"}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
          {active ? "Ativo" : "Inativo"}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            onClick={handleToggle}
            disabled={busy}
            title={active ? "Desativar" : "Ativar"}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-40"
          >
            {active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button
            disabled
            title="Editar (em breve)"
            className="p-1.5 rounded-md text-gray-300 cursor-not-allowed"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            disabled={busy}
            title="Eliminar"
            className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
