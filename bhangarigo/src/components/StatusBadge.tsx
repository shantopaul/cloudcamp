"use client";

import React from "react";
import { useTranslation } from "@/hooks/useTranslation";
import { Clock, Users, CheckCircle2, Truck, CheckCheck, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { lang } = useTranslation();

  const configs: Record<
    string,
    { labelBn: string; labelEn: string; bg: string; text: string; icon: any }
  > = {
    REQUESTED: {
      labelBn: "অনুরোধ করা হয়েছে",
      labelEn: "Requested",
      bg: "bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800",
      text: "text-blue-700 dark:text-blue-300",
      icon: Clock,
    },
    WAITING_NEIGHBORS: {
      labelBn: "প্রতিবেশীর অপেক্ষায় (বান্ডিল)",
      labelEn: "Waiting for Neighbors",
      bg: "bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800",
      text: "text-purple-700 dark:text-purple-300",
      icon: Users,
    },
    CONFIRMED: {
      labelBn: "নিশ্চিত (পিকআপ শিডিউলড)",
      labelEn: "Confirmed",
      bg: "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
      text: "text-emerald-700 dark:text-emerald-300",
      icon: CheckCircle2,
    },
    COLLECTOR_EN_ROUTE: {
      labelBn: "সংগ্রাহক আসছেন",
      labelEn: "Collector En Route",
      bg: "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
      text: "text-amber-700 dark:text-amber-300",
      icon: Truck,
    },
    COLLECTED: {
      labelBn: "স্কেলে ওজন সম্পন্ন",
      labelEn: "Collected",
      bg: "bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800",
      text: "text-teal-700 dark:text-teal-300",
      icon: CheckCheck,
    },
    PAID: {
      labelBn: "পরিশোধিত ও সমাপ্ত",
      labelEn: "Paid & Completed",
      bg: "bg-emerald-100 dark:bg-emerald-900/60 border-emerald-300 dark:border-emerald-700",
      text: "text-emerald-900 dark:text-emerald-200 font-bold",
      icon: CheckCheck,
    },
    CANCELLED: {
      labelBn: "বাতিল",
      labelEn: "Cancelled",
      bg: "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800",
      text: "text-rose-700 dark:text-rose-300",
      icon: XCircle,
    },
  };

  const cfg = configs[status] || configs.REQUESTED;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{lang === "bn" ? cfg.labelBn : cfg.labelEn}</span>
    </span>
  );
}
