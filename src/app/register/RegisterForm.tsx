"use client";

import { useState } from "react";

export default function RegisterForm({ action }: { action: (formData: FormData) => void }) {
  const [profession, setProfession] = useState("");

  const inputClass = "block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors sm:text-sm";
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5";

  return (
    <form action={action} className="space-y-8">
      {/* Section 1: Personal Details */}
      <div>
        <h3 className="text-lg font-medium text-slate-900 border-b border-slate-200 pb-2 mb-4">1. Personal Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={labelClass}>Full Name</label>
            <input required name="fullName" type="text" className={inputClass} placeholder="Thandeka Mokoena" />
          </div>
          <div>
            <label className={labelClass}>Email Address</label>
            <input required name="email" type="email" className={inputClass} placeholder="thandeka@example.com" />
          </div>
          <div>
            <label className={labelClass}>Phone Number</label>
            <input required name="phone" type="tel" className={inputClass} placeholder="082 123 4567" />
          </div>
          <div>
            <label className={labelClass}>Highest Qualification</label>
            <input required name="qualification" type="text" className={inputClass} placeholder="BSc Occupational Therapy" />
          </div>
          
          {/* NEW: Certificate Upload Field */}
          <div className="md:col-span-2">
            <label className={labelClass}>Upload HPCSA/SANC Certificate (PDF or Image)</label>
            <input 
              required 
              name="certificate" 
              type="file" 
              accept=".pdf, image/*"
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors" 
            />
          </div>
        </div>
      </div>

      {/* Section 2: Professional Details */}
      <div>
        <h3 className="text-lg font-medium text-slate-900 border-b border-slate-200 pb-2 mb-4">2. Professional Registration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={labelClass}>Profession</label>
            <select 
              required name="profession" className={inputClass}
              onChange={(e) => setProfession(e.target.value)}
              value={profession}
            >
              <option value="">Select profession...</option>
              <option value="Occupational Therapist">Occupational Therapist</option>
              <option value="Physiotherapist">Physiotherapist</option>
              <option value="Speech Therapist">Speech Therapist</option>
              <option value="Registered Nurse">Registered Nurse</option>
              <option value="Doctor">Doctor</option>
              <option value="Oral Hygienist">Oral Hygienist</option>
              <option value="Other">Other (Please specify)</option>
            </select>
            {profession === "Other" && (
              <input required name="customProfession" type="text" className={`${inputClass} mt-2`} placeholder="Type your profession..." />
            )}
          </div>
          <div>
            <label className={labelClass}>Council</label>
            <select required name="council" className={inputClass}>
              <option value="HPCSA">HPCSA</option>
              <option value="SANC">SANC</option>
              <option value="SAPC">SAPC</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Registration Number</label>
            <input required name="registrationNo" type="text" className={inputClass} placeholder="OT12345" />
          </div>
          <div>
            <label className={labelClass}>Registration Category</label>
            <input required name="regCategory" type="text" className={inputClass} placeholder="Independent Practice" />
          </div>
          <div>
            <label className={labelClass}>Years of Experience</label>
            <input required name="yearsExperience" type="number" min="0" className={inputClass} placeholder="2" />
          </div>
        </div>
      </div>

      {/* Section 3: Rates & Location */}
      <div>
        <h3 className="text-lg font-medium text-slate-900 border-b border-slate-200 pb-2 mb-4">3. Rates & Location</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={labelClass}>Hourly Rate (ZAR)</label>
            <input required name="hourlyRateZar" type="number" min="0" className={inputClass} placeholder="450" />
            
            <label className="flex items-center mt-3 space-x-2 cursor-pointer">
              <input type="checkbox" name="flexibleRate" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              <span className="text-sm text-slate-600">Open to rate negotiation</span>
            </label>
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
      </div>

      {/* Submit Button */}
      <div className="pt-6 border-t border-slate-200">
        <button 
          type="submit" 
          className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all cursor-pointer"
        >
          Submit Profile for Verification
        </button>
      </div>
    </form>
  );
}