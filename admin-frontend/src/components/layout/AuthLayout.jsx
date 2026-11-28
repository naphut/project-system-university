import React, { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Globe, ExternalLink, ShieldCheck, GraduationCap } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useUniversity } from '../../context/UniversityContext';

export const AuthLayout = () => {
  const { toggleLanguage, isKhmer } = useLanguage();
  const { university, settings } = useUniversity();
  const [logoError, setLogoError] = useState(false);

  const brandLogo = university?.logo || settings?.branding?.emblemUrl || '/beltei_logo.png';
  const brandName = university?.name || (isKhmer ? 'សាកលវិទ្យាល័យ អេភិច មេត្រូប៉ូលីតាន' : 'APEX METROPOLITAN UNIVERSITY');

  useEffect(() => {
    setLogoError(false);
  }, [brandLogo]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-blue-600 selection:text-white">
      {/* Elegant atmospheric background lighting (dignified navy and royal blue, not neon) */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-indigo-950/30 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] bg-sky-950/20 rounded-full blur-[160px] pointer-events-none" />

      {/* University Official Header */}
      <header className="relative z-20 border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-xl shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Official University Seal & Title */}
          <Link to="/login" className="flex items-center gap-3.5 group">
            {/* University Crest */}
            <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow-md shadow-blue-950/60 border-2 border-amber-400/50 group-hover:scale-105 transition-transform flex items-center justify-center shrink-0 overflow-hidden">
              {!logoError ? (
                <img
                  src={brandLogo}
                  alt={brandName}
                  className="w-full h-full object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-full h-full bg-slate-900 rounded-lg flex flex-col items-center justify-center p-1 text-center">
                  <GraduationCap className="w-5 h-5 text-amber-400" />
                  <span className="text-[8px] font-black tracking-widest text-amber-300">
                    {(university?.code || 'AMU').slice(0, 4)}
                  </span>
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white group-hover:text-amber-300 transition-colors uppercase">
                  {brandName}
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/20">
                  {isKhmer ? 'ទទួលស្គាល់ដោយ ក្រសួងអប់រំ' : 'MoEYS ACCREDITED'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="text-slate-300">
                  {isKhmer ? 'ប្រព័ន្ធគ្រប់គ្រងសាកលវិទ្យាល័យរួម (University Management System)' : 'Central University Management System'}
                </span>
                <span className="hidden md:inline text-slate-600">•</span>
                <span className="hidden md:inline text-slate-400">
                  {isKhmer ? 'ឆ្នាំសិក្សា ២០២៦-២០២៧' : 'Academic Year 2026-2027'}
                </span>
              </div>
            </div>
          </Link>

          {/* Header Right: Language Switcher & Campus Portals */}
          <div className="flex items-center gap-3">
            {/* Language Switcher Button */}
            <button
              type="button"
              onClick={toggleLanguage}
              title="Change Language / ប្តូរភាសា"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>{isKhmer ? '🇰🇭 ភាសាខ្មែរ' : '🇬🇧 English'}</span>
            </button>

            {/* Quick Link to Companion Portals */}
            <div className="hidden lg:flex items-center gap-2 border-l border-slate-700 pl-3">
              <a
                href="http://localhost:3001"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <span>{isKhmer ? 'ផតថលសាស្ត្រាចារ្យ' : 'Faculty Portal'}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href="http://localhost:3002"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <span>{isKhmer ? 'ផតថលនិស្សិត' : 'Student Portal'}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href="http://localhost:3003"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <span>{isKhmer ? 'ផតថលអាណាព្យាបាល' : 'Parent Portal'}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10 relative z-10">
        <Outlet />
      </main>

      {/* Official University Institutional Footer */}
      <footer className="relative z-20 border-t border-slate-800/80 bg-slate-900/95 py-4 px-6 text-xs text-slate-400 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-center md:text-left text-slate-400">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-slate-300 font-semibold">© 2026 {brandName}.</span>
            <span>{isKhmer ? 'រក្សាសិទ្ធិគ្រប់យ៉ាង។' : 'All rights reserved.'}</span>
            <span className="hidden md:inline text-slate-600">•</span>
            <span className="text-slate-400">
              {isKhmer ? 'ទទួលស្គាល់ជាផ្លូវការដោយ គណៈកម្មាធិការទទួលស្គាល់គុណភាពអប់រំនៃកម្ពុជា (ACC)' : 'Officially accredited by the Accreditation Committee of Cambodia (ACC)'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="hover:text-slate-200 transition-colors cursor-pointer">{isKhmer ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}</span>
            <span className="text-slate-700">•</span>
            <span className="hover:text-slate-200 transition-colors cursor-pointer">{isKhmer ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Service'}</span>
            <span className="text-slate-700">•</span>
            <span className="hover:text-slate-200 transition-colors cursor-pointer">{isKhmer ? 'ទំនាក់ទំនង IT Support' : 'IT Support'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;
