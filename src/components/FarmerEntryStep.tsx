import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, UserCheck, UserPlus } from 'lucide-react';
import type { FarmerProfile, SupportedLanguage } from '../types';
import {
  SAMPLE_CROPS,
  SAMPLE_DISTRICTS,
  SAMPLE_FARMER_NAMES,
  SAMPLE_FARMER_PHONES,
  SAMPLE_LAND_ACRES,
  SAMPLE_VILLAGES,
} from '../data/demoPresets';
import { apiFetch, HtmlApiResponseError } from '../utils/api';
import { findFarmerLocally } from '../utils/localFallback';
import { KrishiLogo } from './KrishiLogo';

interface FarmerEntryStepProps {
  districts: string[];
  crops: string[];
  seasons: string[];
  soils: string[];
  savedFarmers: FarmerProfile[];
  initialFarmer: FarmerProfile | null;
  onComplete: (result: {
    farmer: FarmerProfile;
    crop: string;
    district: string;
    season: string;
    soilType: string;
    language: SupportedLanguage;
  }) => void;
  onFarmerCreated: (farmer: FarmerProfile) => void;
}

export const FarmerEntryStep: React.FC<FarmerEntryStepProps> = ({
  districts,
  crops,
  seasons,
  soils,
  savedFarmers,
  initialFarmer,
  onComplete,
  onFarmerCreated,
}) => {
  const [step, setStep] = useState<'auth' | 'crop'>(initialFarmer ? 'crop' : 'auth');
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [selectedFarmer, setSelectedFarmer] = useState<FarmerProfile | null>(initialFarmer);

  // Existing Farmer Login
  const [identifier, setIdentifier] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // New Farmer Registration (with 5 quick-fill sample options per field)
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [regDistrict, setRegDistrict] = useState(districts[0] || 'Bhopal');
  const [landAcres, setLandAcres] = useState('3.5');
  const [regLang, setRegLang] = useState<SupportedLanguage>('hi');

  // Step 2: Basic Crop Details
  const [crop, setCrop] = useState(initialFarmer?.primaryCrop || crops[0] || 'Wheat (Gehun)');
  const [district, setDistrict] = useState(initialFarmer?.district || districts[0] || 'Bhopal');
  const [season, setSeason] = useState(seasons[0] || 'Rabi (Winter / Nov–Mar)');
  const [soilType, setSoilType] = useState(
    initialFarmer?.soilType || soils[0] || 'Black Cotton Soil (Kali Mitti)'
  );
  const [language, setLanguage] = useState<SupportedLanguage>(initialFarmer?.preferredLanguage || 'hi');

  const applyFarmerToStep2 = (farmer: FarmerProfile) => {
    setSelectedFarmer(farmer);
    setCrop(farmer.primaryCrop || crops[0] || 'Wheat (Gehun)');
    setDistrict(farmer.district || districts[0] || 'Bhopal');
    setSoilType(farmer.soilType || soils[0] || 'Black Cotton Soil (Kali Mitti)');
    setLanguage(farmer.preferredLanguage || 'hi');
    setStep('crop');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setAuthError('Enter your Farmer ID (e.g., FRM-101), Mobile Number, or Name.');
      return;
    }
    setSubmitting(true);
    setAuthError(null);
    try {
      const data = await apiFetch<{ farmer: FarmerProfile }>('/api/farmers/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      applyFarmerToStep2(data.farmer);
    } catch (err) {
      const localMatch = findFarmerLocally(identifier, savedFarmers);
      if (localMatch && (err instanceof HtmlApiResponseError || err instanceof TypeError)) {
        applyFarmerToStep2(localMatch);
        return;
      }
      if (localMatch) {
        applyFarmerToStep2(localMatch);
        return;
      }
      setAuthError(
        err instanceof HtmlApiResponseError
          ? 'No matching farmer found locally. Please switch to New Farmer to register.'
          : err instanceof Error
          ? err.message
          : 'Unable to verify farmer.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setAuthError('Please enter your Name and Mobile Number.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setAuthError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setSubmitting(true);
    setAuthError(null);
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      village: village.trim() || 'Phanda Kalan',
      district: regDistrict,
      landAcres: landAcres.trim() || '3.5',
      soilType: soils[0] || 'Black Cotton Soil (Kali Mitti)',
      primaryCrop: crops[0] || 'Wheat (Gehun)',
      preferredLanguage: regLang,
    };

    try {
      const data = await apiFetch<{ farmer: FarmerProfile }>('/api/farmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      onFarmerCreated(data.farmer);
      applyFarmerToStep2(data.farmer);
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const existingLocal = findFarmerLocally(phone.trim(), savedFarmers);
        const localFarmer: FarmerProfile = existingLocal
          ? { ...existingLocal, ...payload }
          : {
              id: `FRM-${Math.floor(100 + Math.random() * 899)}`,
              ...payload,
              createdAt: new Date().toISOString(),
            };
        onFarmerCreated(localFarmer);
        applyFarmerToStep2(localFarmer);
        return;
      }
      setAuthError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartChatbot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmer) return;
    onComplete({
      farmer: selectedFarmer,
      crop,
      district,
      season,
      soilType,
      language,
    });
  };

  return (
    <div className="max-w-3xl mx-auto py-3 sm:py-6">
      {/* Clean 3-Step Flow Indicator */}
      <div className="flex items-center justify-center gap-3 text-xs mb-6">
        <span className={step === 'auth' ? 'text-emerald-800 font-semibold' : 'text-slate-500'}>
          01. Farmer Login
        </span>
        <span className="text-slate-300">→</span>
        <span className={step === 'crop' ? 'text-emerald-800 font-semibold' : 'text-slate-400'}>
          02. Basic Crop Details
        </span>
        <span className="text-slate-300">→</span>
        <span className="text-slate-400">03. Start Chatbot</span>
      </div>

      {step === 'auth' ? (
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <KrishiLogo size={36} className="shrink-0" />
              <div>
                <h1 className="text-lg font-semibold text-slate-900">Farmer Login</h1>
                <p className="text-xs text-slate-500">
                  Sign in with your Farmer ID or Mobile Number, or select a sample option below.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setAuthError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Existing Farmer
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setAuthError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                New Farmer
              </button>
            </div>
          </div>

          {mode === 'login' ? (
            <div className="space-y-5">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-identifier" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Farmer ID, Mobile Number, or Name
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g., FRM-101, 9826012345, or Ramesh Patidar"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4" />
                      Continue to Crop Details
                    </>
                  )}
                </button>
              </form>

              {savedFarmers.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <div className="text-xs font-medium text-slate-500">
                    Quick Demo Login — 5 Sample Farmers (Click any profile)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {savedFarmers.slice(0, 5).map((farmer) => (
                      <button
                        key={farmer.id}
                        type="button"
                        onClick={() => applyFarmerToStep2(farmer)}
                        className="p-3 text-left border border-slate-200 rounded-lg hover:border-emerald-700 hover:bg-emerald-50/30 transition-colors"
                      >
                        <div className="text-xs font-semibold text-slate-900 truncate">{farmer.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono tabular-nums truncate mt-0.5">
                          {farmer.id} · {farmer.phone}
                        </div>
                        <div className="text-[11px] text-emerald-700 truncate mt-0.5">
                          {farmer.district} · {farmer.primaryCrop}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* 1. Full Name + 5 Sample Options */}
                <div className="space-y-1.5">
                  <label htmlFor="new-name" className="block text-xs font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="new-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter farmer name"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {SAMPLE_FARMER_NAMES.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setName(sample)}
                        className={`px-2 py-0.5 text-[11px] rounded border transition-colors whitespace-nowrap ${
                          name === sample
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Mobile Number + 5 Sample Options */}
                <div className="space-y-1.5">
                  <label htmlFor="new-phone" className="block text-xs font-medium text-slate-700">
                    Mobile Number (10 digits)
                  </label>
                  <input
                    id="new-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {SAMPLE_FARMER_PHONES.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setPhone(sample)}
                        className={`px-2 py-0.5 text-[11px] font-mono tabular-nums rounded border transition-colors whitespace-nowrap ${
                          phone === sample
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Village + 5 Sample Options */}
                <div className="space-y-1.5">
                  <label htmlFor="new-village" className="block text-xs font-medium text-slate-700">
                    Village / Tehsil
                  </label>
                  <input
                    id="new-village"
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Enter village or tehsil"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {SAMPLE_VILLAGES.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setVillage(sample)}
                        className={`px-2 py-0.5 text-[11px] rounded border transition-colors whitespace-nowrap ${
                          village === sample
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. District + 5 Sample Options */}
                <div className="space-y-1.5">
                  <label htmlFor="new-district" className="block text-xs font-medium text-slate-700">
                    District (Madhya Pradesh)
                  </label>
                  <select
                    id="new-district"
                    value={regDistrict}
                    onChange={(e) => setRegDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
                  >
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {SAMPLE_DISTRICTS.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setRegDistrict(sample)}
                        className={`px-2 py-0.5 text-[11px] rounded border transition-colors whitespace-nowrap ${
                          regDistrict === sample
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Farm Size + 5 Sample Options */}
                <div className="space-y-1.5">
                  <label htmlFor="new-acres" className="block text-xs font-medium text-slate-700">
                    Farm Size (Acres)
                  </label>
                  <input
                    id="new-acres"
                    type="text"
                    value={landAcres}
                    onChange={(e) => setLandAcres(e.target.value)}
                    placeholder="e.g., 3.5"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {SAMPLE_LAND_ACRES.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setLandAcres(sample)}
                        className={`px-2 py-0.5 text-[11px] font-mono tabular-nums rounded border transition-colors whitespace-nowrap ${
                          landAcres === sample
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sample} ac
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Preferred Language */}
                <div className="space-y-1.5">
                  <label htmlFor="new-lang" className="block text-xs font-medium text-slate-700">
                    Preferred Language
                  </label>
                  <select
                    id="new-lang"
                    value={regLang}
                    onChange={(e) => setRegLang(e.target.value as SupportedLanguage)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
                  >
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving Farmer Profile...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Register & Continue
                  </>
                )}
              </button>
            </form>
          )}
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Signed in as {selectedFarmer?.name} ({selectedFarmer?.id})
              </div>
              <h1 className="text-lg font-semibold text-slate-900">Confirm Basic Crop Details</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick today’s crop, district, season, and soil type using the quick options below.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep('auth')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              Switch Farmer
            </button>
          </div>

          <form onSubmit={handleStartChatbot} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Crop + 5 quick options */}
              <div className="space-y-1.5">
                <label htmlFor="step2-crop" className="block text-xs font-medium text-slate-700">
                  Crop Name
                </label>
                <select
                  id="step2-crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
                >
                  {crops.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {SAMPLE_CROPS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setCrop(sample)}
                      className={`px-2 py-0.5 text-[11px] rounded border transition-colors whitespace-nowrap ${
                        crop === sample
                          ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sample.split(' (')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* District + 5 quick options */}
              <div className="space-y-1.5">
                <label htmlFor="step2-district" className="block text-xs font-medium text-slate-700">
                  District (Madhya Pradesh)
                </label>
                <select
                  id="step2-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {SAMPLE_DISTRICTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setDistrict(sample)}
                      className={`px-2 py-0.5 text-[11px] rounded border transition-colors whitespace-nowrap ${
                        district === sample
                          ? 'bg-emerald-50 border-emerald-700 text-emerald-800 font-medium'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="step2-season" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Cropping Season
                </label>
                <select
                  id="step2-season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
                >
                  {seasons.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="step2-soil" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Soil Type
                </label>
                <select
                  id="step2-soil"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
                >
                  {soils.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs font-medium text-slate-700">Chatbot Language</span>
              <div className="flex items-center gap-1 p-0.5 bg-white border border-slate-200 rounded-lg">
                {(['hi', 'en'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      language === lang
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang === 'hi' ? 'हिन्दी' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Start Farmer Chatbot</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
