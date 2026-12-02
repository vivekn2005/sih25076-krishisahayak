import React from 'react';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Academic Guidance & Faculty Mentorship (Top Section) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Academic Guidance & Mentorship</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Department of Computer Science and Engineering — Data Science
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs text-slate-500 mb-1">Guided By</div>
            <div className="text-sm font-semibold text-slate-900">Dr. Swati Pandey</div>
            <div className="text-xs text-slate-700 mt-1">
              Head of Department, Computer Science and Engineering — Data Science
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs text-slate-500 mb-1">Faculty Guide</div>
            <div className="text-sm font-semibold text-slate-900">Professor Anshu Shrivastava</div>
            <div className="text-xs text-slate-700 mt-1">
              Faculty Mentor, Department of Computer Science and Engineering — Data Science
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs text-slate-500 mb-1">Teacher Guardian</div>
            <div className="text-sm font-semibold text-slate-900">Mrs. Vijayta Raikwar</div>
            <div className="text-xs text-slate-700 mt-1">
              Teacher Guardian, Department of Computer Science and Engineering — Data Science
            </div>
          </div>
        </div>
      </section>

      {/* Project Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <div className="text-xs font-medium text-emerald-700 mb-1">
            Smart India Hackathon Problem Statement Code: SIH25076
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            KrishiSahayak — AI-Based Farmer Query Support and Advisory System
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            KrishiSahayak is a farmer-friendly web application built for the Madhya Pradesh region (centered on Bhopal and surrounding districts). It enables farmers to sign in using their Farmer ID or mobile number, confirm their crop and soil details, ask questions in English or Hindi via text, voice, or crop leaf photographs, and receive instant guidance with Krishi Vigyan Kendra (KVK) officer support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs font-semibold text-slate-900 mb-1">01. Farmer Entry & Profile</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Farmers log in with their ID or phone number, or register a new profile storing village, district, land area, and primary crop details.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs font-semibold text-slate-900 mb-1">02. Grounded AI & Dataset Chatbot</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Express.js backend matches Madhya Pradesh ICAR / JNKVV / RVSKVV crop protection rules and responds via Gemini Multimodal API or local dataset lookup.
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs font-semibold text-slate-900 mb-1">03. Krishi Officer Verification</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              High-severity or uncertain cases can be escalated directly to the Agriculture Officer queue for expert verification and official treatment notes.
            </p>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Project Specifications & Tech Stack</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-lg border border-slate-200">
            <div className="text-slate-500 mb-1">Frontend Framework</div>
            <div className="font-semibold text-slate-900">React 19 + TypeScript + Vite</div>
          </div>
          <div className="p-3.5 rounded-lg border border-slate-200">
            <div className="text-slate-500 mb-1">Backend Server</div>
            <div className="font-semibold text-slate-900">Node.js + Express.js API</div>
          </div>
          <div className="p-3.5 rounded-lg border border-slate-200">
            <div className="text-slate-500 mb-1">AI & Voice</div>
            <div className="font-semibold text-slate-900">Gemini Multimodal + Web Speech API</div>
          </div>
          <div className="p-3.5 rounded-lg border border-slate-200">
            <div className="text-slate-500 mb-1">Target Region & Languages</div>
            <div className="font-semibold text-slate-900">Bhopal, Madhya Pradesh · English & Hindi</div>
          </div>
        </div>
      </section>

      {/* Developer & Deployment Ownership */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Developer & Project Ownership</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Independently designed, developed, and deployed end-to-end.
          </p>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-900">Vivek Nema</div>
            <div className="text-slate-600">
              Full-Stack Developer — System Architecture, Farmer & Officer Portals, Bilingual AI Chatbot, Backend API & Deployment
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0 space-y-0.5">
            <div className="font-mono text-slate-600">GitHub · main</div>
            <div className="font-semibold text-emerald-700 tabular-nums">100% Contribution</div>
          </div>
        </div>
      </section>
    </div>
  );
};
