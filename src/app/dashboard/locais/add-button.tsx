"use client";

import { useState } from "react";
import NewLocationForm from "./new-location-form";
import { Plus } from "lucide-react";

export default function AddLocationButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 bg-orange-600 text-white font-medium px-4 py-2 rounded-lg text-sm hover:bg-orange-700 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Adicionar Local
      </button>
      {open && <NewLocationForm onClose={() => setOpen(false)} />}
    </>
  );
}
