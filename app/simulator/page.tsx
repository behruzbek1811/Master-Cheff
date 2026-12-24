"use client";
import { Suspense } from "react";
import Simulator from "@/components/Simulator";
export default function Page() { return <Suspense fallback={<p className="text-muted">…</p>}><Simulator /></Suspense>; }
