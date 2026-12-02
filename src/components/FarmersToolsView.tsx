import React, { useState } from 'react';
import { MessageSquare, PhoneCall, Trash2, UserPlus } from 'lucide-react';
import type { FarmerProfile, MandiRateItem, SupportedLanguage } from '../types';
import {
  SAMPLE_FARMER_NAMES,
  SAMPLE_FARMER_PHONES,
  SAMPLE_LAND_ACRES,
  SAMPLE_VILLAGES,
} from '../data/demoPresets';
import { apiFetch, HtmlApiResponseError } from '../utils/api';
import { findFarmerLocally } from '../utils/localFallback';

interface FarmersToolsViewProps {
  districts: string[];
  crops: string[];
  soils: string[];
  farmers: FarmerProfile[];
  mandiRates: MandiRateItem[];
  onFarmerSaved: (farmer: FarmerProfile) => void;
  onFarmerDeleted: (id: string) => void;
  onChatAsFarmer: (farmer: FarmerProfile) => void;
}

export const FarmersToolsView: React.FC<FarmersToolsViewProps> = ({
  districts,
  crops,
  soils,
  farmers,
  mandiRates,
  onFarmerSaved,
  onFarmerDeleted,
  onChatAsFarmer,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState(districts[0] || 'Bhopal');
  const [landAcres, setLandAcres] = useState('3.5');
  const [soilType, setSoilType] = useState(soils[0] || 'Black Cotton Soil (Kali Mitti)');
  const [primaryCrop, setPrimaryCrop] = useState(crops[0] || 'Wheat (Gehun)');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('hi');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSaveFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      village: village.trim() || 'Bhopal Rural',
      district,
      landAcres: landAcres.trim() || '2.0',
      soilType,
      primaryCrop,
      preferredLanguage,
    };

    try {
      const data = await apiFetch<{ farmer: FarmerProfile }>('/api/farmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      onFarmerSaved(data.farmer);
      setName('');
      setPhone('');
      setVillage('');
      setStatusMsg(`Saved profile for ${data.farmer.name} (${data.farmer.id}).`);
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const existing = payload.phone ? findFarmerLocally(payload.phone, farmers) : null;
        const localFarmer: FarmerProfile = existing
          ? { ...existing, ...payload }
          : {
              id: `FRM-${Math.floor(100 + Math.random() * 899)}`,
              ...payload,
              createdAt: new Date().toISOString(),
            };
        onFarmerSaved(localFarmer);
        setName('');
        setPhone('');
        setVillage('');
        setStatusMsg(`Saved profile locally for ${localFarmer.name} (${localFarmer.id}).`);
        return;
      }
      setStatusMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch<{ deleted: boolean }>(`/api/farmers/${id}`, { method: 'DELETE' });
      onFarmerDeleted(id);
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        onFarmerDeleted(id);
        return;
      }
      setStatusMsg(err instanceof Error ? err.message : 'Unable to delete farmer.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Farmer Registration + Stored Farmers Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveFarmer}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-emerald-700" />
            <h2 className="text-base font-semibold text-slate-900">Save Farmer Details</h2>
          </div>
          <p className="text-xs text-slate-500">
            Store farmer profile, village, land size, and primary crop so the chatbot gives personalized advice.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 mb-1">
                Farmer Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Suresh Meena"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
              />
              <div className="flex flex-wrap gap-1 mt-1">
                {SAMPLE_FARMER_NAMES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setName(s)}
                    className="px-1.5 py-0.5 text-[10px] bg-slate-50 border border-slate-200 rounded text-slate-600 hover:text-emerald-800 whitespace-nowrap"
                  >
                    {s.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-slate-700 mb-1">
                Mobile Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., 9826011223"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
              />
              <div className="flex flex-wrap gap-1 mt-1">
                {SAMPLE_FARMER_PHONES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPhone(s)}
                    className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-50 border border-slate-200 rounded text-slate-600 hover:text-emerald-800 whitespace-nowrap"
                  >
                    {s.slice(-4)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-village" className="block text-xs font-medium text-slate-700 mb-1">
                Village / Tehsil
              </label>
              <input
                id="reg-village"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g., Kolar / Phanda"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
              />
              <div className="flex flex-wrap gap-1 mt-1">
                {SAMPLE_VILLAGES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setVillage(s)}
                    className="px-1.5 py-0.5 text-[10px] bg-slate-50 border border-slate-200 rounded text-slate-600 hover:text-emerald-800 whitespace-nowrap"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-district" className="block text-xs font-medium text-slate-700 mb-1">
                District (Madhya Pradesh)
              </label>
              <select
                id="reg-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-acres" className="block text-xs font-medium text-slate-700 mb-1">
                Farm Area (Acres)
              </label>
              <input
                id="reg-acres"
                type="text"
                value={landAcres}
                onChange={(e) => setLandAcres(e.target.value)}
                placeholder="e.g., 4.0"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
              />
              <div className="flex flex-wrap gap-1 mt-1">
                {SAMPLE_LAND_ACRES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setLandAcres(s)}
                    className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-50 border border-slate-200 rounded text-slate-600 hover:text-emerald-800 whitespace-nowrap"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-crop" className="block text-xs font-medium text-slate-700 mb-1">
                Main Crop
              </label>
              <select
                id="reg-crop"
                value={primaryCrop}
                onChange={(e) => setPrimaryCrop(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
              >
                {crops.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-soil" className="block text-xs font-medium text-slate-700 mb-1">
                Soil Type
              </label>
              <select
                id="reg-soil"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
              >
                {soils.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-lang" className="block text-xs font-medium text-slate-700 mb-1">
                Language
              </label>
              <select
                id="reg-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-700"
              >
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          {statusMsg && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {statusMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors"
          >
            {saving ? 'Saving...' : 'Save Farmer Profile'}
          </button>
        </form>

        {/* Stored Farmers Table */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Stored Farmer Profiles</h3>
              <p className="text-xs text-slate-500">Click Chat to open personalized advisory for that farmer.</p>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">{farmers.length} registered</span>
          </div>

          {farmers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No farmer profiles stored yet. Add one using the form on the left.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4">Farmer & Mobile</th>
                    <th className="py-2.5 px-4">Village & District</th>
                    <th className="py-2.5 px-4">Farm & Crop</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {farmers.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{f.name}</div>
                        <div className="text-slate-500 font-mono tabular-nums">{f.phone}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800">{f.village}</div>
                        <div className="text-slate-500">{f.district}, MP</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{f.primaryCrop}</div>
                        <div className="text-slate-500 tabular-nums">{f.landAcres} acres</div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onChatAsFarmer(f)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md font-medium hover:bg-emerald-100 whitespace-nowrap"
                          >
                            <MessageSquare className="w-3 h-3" />
                            Chat
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(f.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                            aria-label={`Delete ${f.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Bhopal / MP Mandi Reference & Farmer Helplines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Madhya Pradesh Mandi & MSP Reference Rates
              </h3>
              <p className="text-xs text-slate-500">Bhopal & nearby Krishi Upaj Mandi benchmark rates (INR per Quintal).</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Crop</th>
                  <th className="py-2.5 px-4">Mandi Center</th>
                  <th className="py-2.5 px-4">Season</th>
                  <th className="py-2.5 px-4 text-right">MSP (₹/q)</th>
                  <th className="py-2.5 px-4 text-right">Mandi Avg (₹/q)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {mandiRates.map((item) => (
                  <tr key={item.crop}>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{item.crop}</div>
                      <div className="text-slate-500">{item.hindiName}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{item.mandiLocation}</td>
                    <td className="py-3 px-4 text-slate-600">{item.season}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      ₹{item.mspPerQuintal}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      ₹{item.modalRatePerQuintal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-semibold text-slate-900">Bhopal Farmer Helplines</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="font-semibold text-slate-900">Kisan Call Center (Toll-Free)</div>
              <div className="font-mono text-emerald-700 font-semibold mt-0.5 tabular-nums">1800-180-1551</div>
              <div className="text-slate-500 mt-0.5">Available 6:00 AM – 10:00 PM in Hindi</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="font-semibold text-slate-900">Krishi Vigyan Kendra (KVK), Bhopal</div>
              <div className="text-slate-600 mt-0.5">Nabibagh, Berasia Road, Bhopal (MP)</div>
              <div className="text-slate-500 mt-0.5">Soil testing, seed quality & field pest support</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="font-semibold text-slate-900">MP Krishi & e-Uparjan Portal</div>
              <div className="text-slate-600 mt-0.5">Subsidy, fertilizer & MSP procurement registration</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
