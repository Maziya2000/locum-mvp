"use client";

import { useState } from "react";

export default function ProviderForm({ action }: { action: (formData: FormData) => void }) {
  const inputClass = "block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors sm:text-sm";
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5";

  return (
    <form action={action} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className={labelClass}>Practice / Organisation Name</label>
          <input required name="practiceName" type="text" className={inputClass} placeholder="Rosebank Rehab Centre" />
        </div>
        <div>
          <label className={labelClass}>Contact Person Name</label>
          <input required name="contactName" type="text" className={inputClass} placeholder="Riaan van Wyk" />
        </div>
        <div>
          <label className={labelClass}>Contact Person Role</label>
          <input required name="contactRole" type="text" className={inputClass} placeholder="Practice Manager" />
        </div>
        <div>
          <label className={labelClass}>Email Address</label>
          <input required name="email" type="email" className={inputClass} placeholder="admin@practice.co.za" />
        </div>
        <div>
          <label className={labelClass}>Password</label>
          <input required name="password" type="password" className={inputClass} placeholder="••••••••" />
        </div>
        <div>
          <label className={labelClass}>Phone Number</label>
          <input required name="phone" type="tel" className={inputClass} placeholder="082 123 4567" />
        </div>
        <div>
          <label className={labelClass}>Suburb</label>
          <input required name="suburb" type="text" className={inputClass} placeholder="Rosebank" />
        </div>
        <div>
          <label className={labelClass}>City</label>
          <input required name="city" type="text" className={inputClass} placeholder="Johannesburg" />
        </div>
      </div>
      <div className="pt-6 border-t border-slate-200">
        <button type="submit" className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all cursor-pointer">
          Create Practice Account
        </button>
      </div>
    </form>
  );
}