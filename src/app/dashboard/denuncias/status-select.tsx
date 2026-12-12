"use client";

import { useState, useTransition } from "react";
import { updateReportStatus } from "./actions";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "pendente", label: "Pendente", color: "bg-orange-100 text-orange-700 border-orange-200" },
  { value: "em_analise", label: "Em análise", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { value: "resolvido", label: "Resolvido", color: "bg-green-100 text-green-700 border-green-200" },
  { value: "encerrado", label: "Encerrado", color: "bg-gray-100 text-gray-600 border-gray-200" },
] as const;

type StatusValue = (typeof STATUS_OPTIONS)[number]["value"];

interface Props {
  reportId: string;
  currentStatus: StatusValue;
}

export function StatusSelect({ reportId, currentStatus }: Props) {
  const [status, setStatus] = useState<StatusValue>(currentStatus);
  const [isPending, startTransition] = useTransition();

  const current = STATUS_OPTIONS.find((s) => s.value === status) ?? STATUS_OPTIONS[0];

  function handleChange(newStatus: StatusValue) {
    const previous = status;
    setStatus(newStatus); // optimistic
    startTransition(async () => {
      const result = await updateReportStatus(reportId, newStatus);
      if (result.error) {
        setStatus(previous); // revert
        toast.error(result.error);
      } else {
        toast.success("Estado atualizado");
      }
    });
  }

  return (
    <select
      value={status}
      disabled={isPending}
      onChange={(e) => handleChange(e.target.value as StatusValue)}
      className={`
        text-xs font-medium px-2 py-1 rounded-full border cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-400
        disabled:opacity-60 disabled:cursor-wait transition-colors
        ${current.color}
      `}
    >
      {STATUS_OPTIONS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
