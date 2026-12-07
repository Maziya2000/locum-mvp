"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation"; // <-- Added this

export default function RegisterForm({ action }: { action: (formData: FormData) => Promise<any> }) {
  const [profession, setProfession] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter(); // <-- Added this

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
    setInput("travelRadiusKm", "25");
    setInput("password", "Password123!");
    setInput("confirmPassword", "Password123!");

    const checkbox = form.elements.namedItem("flexibleRate") as HTMLInputElement;
    if (checkbox) checkbox.checked = true;
    
    setProfession("Occupational Therapist");
  };

  const handleReview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    
    const password = data.get("password") as string;
    const confirmPassword = data.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please try again.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setFormData(data);
    setStep(2);
  };

  // --- FIXED SUBMIT LOGIC ---
  const handleConfirm = async () => {
    if (!formData || !action) return;
    
    setLoading(true);
    setError("");

    try {
      // 1. Send data to the server
      await action(formData);
      // 2. If it succeeds, navigate on the frontend!
      router.push("/register-success");
    } catch (err: any) {
      // 3. If it fails, show the error
      setError(err.message || "Something went wrong during submission. Please try again.");
      setLoading(false);
    }
  };

  const getVal = (key: string) => formData ? (formData.get(key) as string) : "";

  if (step === 2 && formData) {
    const file = formData.get("certificate") as File;
    
    return (
      <div className="space-y-8">
        <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
          <h3 className="text-lg font-bold text-blue-900 mb-2">Please review your details</h3>
          <p className="text-blue-700 text-sm">Make sure everything is correct before submitting to the admin team.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm text-center font-medium border border-red-100">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 bg-slate-50 p-6 rounded-xl border border-slate-200">
          <div><p className="text-sm text-slate-500">Full Name</p><p className="font-semibold text-slate-900">{formData.get("fullName") as string}</p></div>
          <div><p className="text-sm text-slate-500">Email Address</p><p className="font-semibold text-slate-900">{formData.get("email") as string}</p></div>
          <div><p className="text-sm text-slate-500">Phone Number</p><p className="font-semibold text-slate-900">{formData.get("phone") as string}</p></div>
          <div><p className="text-sm text-slate-500">Highest Qualification</p><p className="font-semibold text-slate-900">{formData.get("qualification") as string}</p></div>
          <div><p className="text-sm text-slate-500">Profession</p><p className="font-semibold text-slate-900">{formData.get("profession") as string}</p></div>
          <div><p className="text-sm text-slate-500">Council</p><p className="font-semibold text-slate-900">{formData.get("council") as string}</p></div>
          <div><p className="text-sm text-slate-500">Registration Number</p><p className="font-semibold text-slate-900">{formData.get("registrationNo") as string}</p></div>
          <div><p className="text-sm text-slate-500">Registration Category</p><p className="font-semibold text-slate-900">{formData.get("regCategory") as string}</p></div>
          <div><p className="text-sm text-slate-500">Years Experience</p><p className="font-semibold text-slate-900">{formData.get("yearsExperience") as string}</p></div>
          <div>
            <p className="text-sm text-slate-500">Hourly Rate</p>
            <p className="font-semibold text-slate-900">
              R{formData.get("hourlyRateZar") as string} 
              {formData.get("flexibleRate") === "on" && <span className="text-xs text-slate-500 ml-1">(Negotiable)</span>}
            </p>
          </div>
          <div><p className="text-sm text-slate-500">Location</p><p className="font-semibold text-slate-900">{formData.get("suburb") as string}, {formData.get("city") as string}</p></div>
          <div><p className="text-sm text-slate-500">Travel Radius</p><p className="font-semibold text-slate-900">{formData.get("travelRadiusKm") as string} km</p></div>
          <div><p className="text-sm text-slate-500">Certificate Attached</p><p className="font-semibold text-green-600 truncate">{file ? file.name : "No file"}</p></div>
        </div>

        <div className="flex gap-4 pt-4 border-t border-slate-200">
          <button 
            type="button" 
            onClick={() => {
              setError(""); 
              setStep(1);
            }}
            disabled={loading}
            className="flex-1 bg-white border border-slate-300 text-slate-700 py-3 rounded-lg font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Edit Details
          </button>
          <button 
            type="button" 
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-slate-400"
          >
            {loading ? "Submitting..." : "Confirm & Submit"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {process.env.NODE_ENV === "development" && (
        <div className="absolute top-0 right-0 -mt-16">
          <button type="button" onClick={fillRandomData} className="bg-purple-100 text-purple-700 hover:bg-purple-200 px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center gap-2">
            ✨ Magic Test Fill
          </button>
        </div>
      )}

      <form ref={formRef} onSubmit={handleReview} className="space-y-8">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-medium">
            {error}
          </div>
        )}

        <div>
          <h3 className="text-lg font-medium text-slate-900 border-b border-slate-200 pb-2 mb-4">1. Personal Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Full Name</label>
              <input required name="fullName" type="text" defaultValue={getVal("fullName")} className={inputClass} placeholder="Thandeka Mokoena" />
            </div>
            <div>
              <label className={labelClass}>Email Address</label>
              <input required name="email" type="email" defaultValue={getVal("email")} className={inputClass} placeholder="thandeka@example.com" />
            </div>
            <div>
              <label className={labelClass}>Create Password</label>
              <input required name="password" type="password" minLength={6} defaultValue={getVal("password")} className={inputClass} placeholder="••••••••" />
            </div>
            <div>
              <label className={labelClass}>Confirm Password</label>
              <input required name="confirmPassword" type="password" minLength={6} defaultValue={getVal("confirmPassword")} className={inputClass} placeholder="••••••••" />
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input required name="phone" type="tel" defaultValue={getVal("phone")} className={inputClass} placeholder="082 123 4567" />
            </div>
            <div>
              <label className={labelClass}>Highest Qualification</label>
              <input required name="qualification" type="text" defaultValue={getVal("qualification")} className={inputClass} placeholder="BSc Occupational Therapy" />
            </div>
            
            <div className="md:col-span-2">
              <label className={labelClass}>Upload HPCSA/SANC Certificate (PDF or Image)</label>
              <input required name="certificate" type="file" accept=".pdf, image/*" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors" />
              {formData && <p className="text-xs text-slate-500 mt-1">Note: If you edited details, you may need to re-select your file.</p>}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium text-slate-900 border-b border-slate-200 pb-2 mb-4">2. Professional Registration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Profession</label>
              <select required name="profession" className={inputClass} onChange={(e) => setProfession(e.target.value)} defaultValue={getVal("profession")}>
                <option value="">Select profession...</option>
                <option value="Occupational Therapist">Occupational Therapist</option>
                <option value="Physiotherapist">Physiotherapist</option>
                <option value="Speech Therapist">Speech Therapist</option>
                <option value="Registered Nurse">Registered Nurse</option>
                <option value="Doctor">Doctor</option>
                <option value="Oral Hygienist">Oral Hygienist</option>
                <option value="Other">Other (Please specify)</option>
              </select>
              {(profession === "Other" || getVal("profession") === "Other") && (
                <input required name="customProfession" type="text" defaultValue={getVal("customProfession")} className={`${inputClass} mt-2`} placeholder="Type your profession..." />
              )}
            </div>
            <div>
              <label className={labelClass}>Council</label>
              <select required name="council" defaultValue={getVal("council")} className={inputClass}>
                <option value="HPCSA">HPCSA</option>
                <option value="SANC">SANC</option>
                <option value="SAPC">SAPC</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Registration Number</label>
              <input required name="registrationNo" type="text" defaultValue={getVal("registrationNo")} className={inputClass} placeholder="OT12345" />
            </div>
            <div>
              <label className={labelClass}>Registration Category</label>
              <input required name="regCategory" type="text" defaultValue={getVal("regCategory")} className={inputClass} placeholder="Independent Practice" />
            </div>
            <div>
              <label className={labelClass}>Years of Experience</label>
              <input required name="yearsExperience" type="number" min="0" defaultValue={getVal("yearsExperience")} className={inputClass} placeholder="2" />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium text-slate-900 border-b border-slate-200 pb-2 mb-4">3. Rates & Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Hourly Rate (ZAR)</label>
              <input required name="hourlyRateZar" type="number" min="0" defaultValue={getVal("hourlyRateZar")} className={inputClass} placeholder="450" />
              <label className="flex items-center mt-3 space-x-2 cursor-pointer">
                <input type="checkbox" name="flexibleRate" defaultChecked={formData?.get("flexibleRate") === "on"} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-600">Open to rate negotiation</span>
              </label>
            </div>
            <div>
              <label className={labelClass}>Travel Radius (km)</label>
              <input required name="travelRadiusKm" type="number" min="1" defaultValue={getVal("travelRadiusKm") || "20"} className={inputClass} placeholder="20" />
            </div>
            <div>
              <label className={labelClass}>Suburb</label>
              <input required name="suburb" type="text" defaultValue={getVal("suburb")} className={inputClass} placeholder="Rosebank" />
            </div>
            <div>
              <label className={labelClass}>City</label>
              <input required name="city" type="text" defaultValue={getVal("city")} className={inputClass} placeholder="Johannesburg" />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200">
          <button type="submit" className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all cursor-pointer">
            Review Details
          </button>
        </div>
      </form>
    </div>
  );
}