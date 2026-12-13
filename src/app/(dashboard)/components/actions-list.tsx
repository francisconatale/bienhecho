"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlusCircle, Briefcase, UserPlus, ChevronRight } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { JobForm } from "@/features/trabajos/components/job-form";

export function ActionsList() {
  const router = useRouter();
  const [isAddingJob, setIsAddingJob] = useState(false);

  const linkItems = [
    { href: "/trabajos", icon: <Briefcase size={17} strokeWidth={2.5} />, label: "Ver Trabajos" },
    { href: "/clientes", icon: <UserPlus size={17} strokeWidth={2.5} />, label: "Clientes" },
  ];

  return (
    <>
      <div className="bg-surface/70 dark:bg-surface/40 backdrop-blur-xl rounded-xl overflow-hidden border border-outline-variant/20 shadow-sm flex flex-col md:flex-row md:divide-x md:divide-y-0 divide-y divide-outline-variant/15 shrink-0">
        <button
          type="button"
          onClick={() => setIsAddingJob(true)}
          className="w-full md:w-auto flex items-center justify-between md:justify-start gap-3 p-4 md:px-5 md:py-4 tap-surface md:hover-surface focus-ring cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-primary/10 text-primary" aria-hidden="true">
              <PlusCircle size={17} strokeWidth={2.5} />
            </div>
            <span className="text-base md:text-row-title font-medium text-on-surface inline">Nuevo Trabajo</span>
          </div>
          <ChevronRight size={19} className="md:hidden text-on-surface-variant/50" aria-hidden="true" />
        </button>

        {linkItems.map(({ href, icon, label }) => (
          <Link
            key={href}
            href={href}
            className="w-full md:w-auto flex items-center justify-between md:justify-start gap-3 p-4 md:px-5 md:py-4 tap-surface md:hover-surface focus-ring"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-on-surface/5 text-on-surface-variant" aria-hidden="true">
                {icon}
              </div>
              <span className="text-base md:text-row-title font-medium text-on-surface inline">{label}</span>
            </div>
            <ChevronRight size={19} className="md:hidden text-on-surface-variant/50" aria-hidden="true" />
          </Link>
        ))}
      </div>

      <Modal
        isOpen={isAddingJob}
        onClose={() => setIsAddingJob(false)}
        title="Nuevo trabajo"
      >
        <JobForm
          onCancel={() => setIsAddingJob(false)}
          onSuccess={(jobId) => {
            setIsAddingJob(false);
            router.push(`/trabajos/${jobId}`);
          }}
        />
      </Modal>
    </>
  );
}
