"use client";

import { useState, useRef } from "react";

export default function RegisterForm({ action }: { action: (formData: FormData) => void }) {
  const [profession, setProfession] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const inputClass = "block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors sm:text-sm";
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5";

  const fillRandomData = () => {
    if (!formRef.current) return;
    const form = formRef.current;
    const randNum = Math.floor(Math.random() * 100000);

    const setInput = (name: string, value: string) => {
      const input = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
      if (input) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          input instanceof HTMLSelectElement ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype,
          "value"
        )?.set;
        nativeInputValueSetter?.call(input, value);
        input.dispatchEvent(new Event('change', { bubbles: true }));
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };

    setInput("fullName", `Test Professional ${randNum}`);
    setInput("email", `test${randNum}@example.com`);
    setInput("phone", `082${String(randNum).padStart(7, '0')}`);
    setInput("qualification", "BSc Occupational Therapy");
    setInput("profession", "Occupational Therapist");
    setInput("council", "HPCSA");
    setInput("registrationNo", `OT${randNum}`);
    setInput("regCategory", "Independent Practice");
    setInput("yearsExperience", "3");
    setInput("hourlyRateZar", "450");
    setInput("suburb", "Rosebank");
    setInput("city", "Johannesburg");

    const checkbox = form.elements.namedItem("flexibleRate") as HTMLInputElement;
    if (checkbox) checkbox.checked = true;
    
    // Update React state for the profession dropdown
    setProfession("Occupational Therapist");
  };

  return (
    <div className="relative">
      {/* Magic Fill Button */}
      <div className="absolute top-0 right-0 -mt-16">
        <button
          type="button"
          onClick={fillRandomData}
          className="bg-purple-100 text-purple-700 hover:bg-purple-200 px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center gap-2"
        >
          ✨ Magic Test Fill
        </button>
      </div>

      <form ref={formRef} action={action} className="space-y-8">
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
            
            {/* THIS IS THE UPLOAD BOX */}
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
    </div>
  );
}