"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import UniformBadgePreview from "@/components/UniformBadgePreview";
import { getUniformMeta, deriveUniformCode } from "@/lib/uniform";
import {
  ShieldCheck,
  AlertTriangle,
  Recycle,
  Star,
  Truck,
  CheckCircle2,
  Calendar,
  Scale,
} from "lucide-react";

function PublicCollectorVerificationContent() {
  const params = useParams();
  const collectorId = params.collectorId as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/verify/${collectorId}`)
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [collectorId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center text-xs text-slate-500">Verifying digital ID badge...</div>
      </div>
    );
  }

  const isValid = data?.valid && data?.collector?.active;
  const col = data?.collector;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl space-y-6">
        {/* Verification Banner */}
        <div
          className={`p-6 text-center text-white ${
            isValid
              ? "bg-gradient-to-r from-emerald-600 to-teal-700"
              : "bg-gradient-to-r from-rose-600 to-red-700"
          }`}
        >
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-2">
            {isValid ? (
              <ShieldCheck className="w-10 h-10 text-white" />
            ) : (
              <AlertTriangle className="w-10 h-10 text-white" />
            )}
          </div>

          <span className="text-xs font-bold uppercase tracking-widest bg-black/20 px-3 py-1 rounded-full">
            {isValid ? "AUTHENTICATED & VERIFIED" : "INVALID OR REVOKED"}
          </span>

          <h1 className="text-xl font-black mt-2 text-white">
            {isValid ? "Official Authenticated Collector" : "ID Revoked or Not Found"}
          </h1>
          <p className="text-xs text-white/90 mt-0.5">
            BhangariGo Circular Waste Ltd. (DEMO DATA)
          </p>
        </div>

        {/* Collector Information */}
        {col && (
          <div className="p-6 pt-0 space-y-5 text-center">
            <div className="relative inline-block mx-auto">
              <img
                src={col.photoUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200"}
                alt=""
                className="w-28 h-28 rounded-2xl object-cover border-4 border-emerald-500 shadow-md mx-auto"
              />
              {isValid && (
                <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white rounded-full p-1 shadow-md">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{col.name}</h2>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-1.5">
                <span className="inline-block font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                  Official ID: {col.companyIdNumber}
                </span>
                <span className="inline-flex items-center space-x-1.5 font-mono text-xs font-black bg-slate-900 text-lime-300 px-3 py-1 rounded-full border border-slate-700">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white"
                    style={{ backgroundColor: getUniformMeta(col.uniformColor).primaryHex }}
                  />
                  <span>Uniform: {deriveUniformCode(col.companyIdNumber, col.uniformCode)}</span>
                </span>
              </div>
            </div>

            {/* Doorstep Visual Brand Uniform Match */}
            <UniformBadgePreview
              companyIdNumber={col.companyIdNumber}
              uniformCode={col.uniformCode}
              uniformColor={col.uniformColor}
              collectorName={col.name}
              uniformIssued={col.uniformIssued ?? true}
              lang="en"
              compact
            />

            {/* Performance Stats */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-left">
              <div>
                <span className="text-[10px] text-slate-400 block">Customer Rating</span>
                <span className="font-bold text-amber-500 text-sm flex items-center space-x-1">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{col.ratingAvg} ({col.ratingCount} reviews)</span>
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Completed Pickups</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                  {col.totalPickups} collections
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Assigned Vehicle</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {col.vehicleTypeEn}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Active Since</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {col.joinedDate}
                </span>
              </div>
            </div>

            {/* Mandate Notice */}
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-300 text-left space-y-1">
              <div className="flex items-center space-x-1.5 font-bold">
                <Scale className="w-4 h-4 text-emerald-600" />
                <span>Company Security Policy:</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Field collectors must wear company uniform, display this digital ID card, and weigh all recyclables using digital scales at your doorstep. Payments are locked to the official live rate table.
              </p>
            </div>
          </div>
        )}

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-center">
          <Link
            href="/"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-600 hover:underline"
          >
            <Recycle className="w-4 h-4" />
            <span>Back to BhangariGo Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PublicCollectorVerificationPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">Verifying digital ID badge...</div>}>
      <PublicCollectorVerificationContent />
    </Suspense>
  );
}
