import { FormEvent, useEffect, useState } from 'react';
import { ExternalLink, Loader2, MapPin, Search, X } from 'lucide-react';
import {
  Language,
  RECOGNITIONS,
  SAMPLE_QUESTIONS,
  SCHOOL_INFO,
  STAFF_MEMBERS,
  StaffMember,
} from '../data/schoolData';

export type ActivePanel = 'achievements' | 'deepshala' | 'faculty' | 'knowledge' | null;

interface SchoolPanelsProps {
  panel: ActivePanel;
  lang: Language;
  onClose: () => void;
  onChangePanel: (panel: ActivePanel) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

interface CitationSource {
  url: string;
  title: string;
}

function safeHttpUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function SchoolPanels({
  panel,
  lang,
  onClose,
  onChangePanel,
  searchInputRef,
}: SchoolPanelsProps) {
  const [staffFilter, setStaffFilter] = useState<'all' | 'primary' | 'upper_primary'>('all');
  const [staffQuery, setStaffQuery] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<CitationSource[]>([]);
  const [askError, setAskError] = useState<string | null>(null);
  const [askLoading, setAskLoading] = useState(false);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedStaff) setSelectedStaff(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel, selectedStaff, onClose]);

  if (!panel) return null;

  const tabs: Array<{ id: Exclude<ActivePanel, null>; en: string; gu: string }> = [
    { id: 'achievements', en: 'Press & Awards', gu: 'સમાચાર અને સિદ્ધિઓ' },
    { id: 'deepshala', en: 'AIF Deepshala', gu: 'AIF દીપશાળા' },
    { id: 'faculty', en: 'Faculty (7)', gu: 'શિક્ષકગણ (૭)' },
    { id: 'knowledge', en: 'Knowledge & Map', gu: 'જ્ઞાન અને નકશો' },
  ];

  const filteredStaff = STAFF_MEMBERS.filter((m) => {
    if (staffFilter !== 'all' && m.classCategory !== staffFilter) return false;
    const q = staffQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.nameGu.toLowerCase().includes(q) ||
      m.mainSubject.toLowerCase().includes(q) ||
      m.mainSubjectGu.toLowerCase().includes(q) ||
      m.nationalCode.toLowerCase().includes(q)
    );
  });

  const askQuestion = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    setAskLoading(true);
    setAskError(null);
    setAnswer(null);
    setSources([]);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, lang }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAskError(
          data?.error ||
            (lang === 'gu'
              ? 'ક્ષમા કરશો, જવાબ મેળવી શકાયો નથી.'
              : 'Unable to retrieve an answer.')
        );
        return;
      }
      setAnswer(data.answer || '');
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch {
      setAskError(
        lang === 'gu'
          ? 'નેટવર્ક સમસ્યા આવી છે. કૃપા કરીને ફરી પ્રયાસ કરો.'
          : 'A network issue occurred. Please try again.'
      );
    } finally {
      setAskLoading(false);
    }
  };

  const handleAskSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askQuestion(question);
  };

  return (
    <div
      className="fixed inset-0 z-85 bg-black/90 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-10 py-8 md:py-12 min-h-full flex flex-col">
        {/* Top panel bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/15">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/8 rounded-sm"
            role="tablist"
            aria-label="School information sections"
          >
            {tabs.map((tab) => {
              const active = panel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangePanel(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#F4F2EF] text-black'
                      : 'text-[#F4F2EF]/75 hover:text-white'
                  }`}
                >
                  {lang === 'gu' ? tab.gu : tab.en}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F4F2EF] border border-white/30 hover:border-white rounded-sm transition-colors whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            {lang === 'gu' ? '3D ગેલેરી પર પાછા જાઓ' : 'Back to 3D Sphere'}
          </button>
        </div>

        {/* ACHIEVEMENTS & PRESS */}
        {panel === 'achievements' && (
          <div className="py-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-6">
                <p className="text-xs text-[#D6B37C]">
                  {lang === 'gu'
                    ? 'અબતક સાંધ્ય દૈનિક · ૧૯ ડિસેમ્બર ૨૦૨૬ · પાના નં. ૪'
                    : 'Abtak Evening Daily · 19 December 2026 · Page 4'}
                </p>
                <h2 className="font-editorial text-3xl md:text-4xl text-[#F4F2EF] leading-tight">
                  {lang === 'gu'
                    ? 'તાલુકા ગણિત-વિજ્ઞાન મેળામાં પ્રથમ ક્રમ મેળવી જિલ્લા કક્ષાએ પસંદગી'
                    : 'First Place at Taluka Maths-Science Fair, Advancing to District Level'}
                </h2>
                <p className="text-[15px] text-[#F4F2EF]/80 leading-relaxed max-w-prose">
                  {lang === 'gu'
                    ? 'વડિયા-કુકાવાવ તાલુકા કક્ષાના ગણિત-વિજ્ઞાન મેળામાં વિભાગ-૩માં શ્રી બરવાળા બાવળ પ્રાથમિક શાળાની કૃતિ પ્રથમ ક્રમે પસંદગી પામી અમરેલી જિલ્લા કક્ષાએ પહોંચી છે. આ સિદ્ધિ બાળ વૈજ્ઞાનિકો ચૌહાણ અંજલ પંકજભાઈ અને પડાયા જેનીષ રવજીભાઈ તેમજ માર્ગદર્શક શિક્ષિકા શુક્લ વૃંદાબેન વી. ની મહેનતનું પરિણામ છે.'
                    : 'In Section 3 of the Kukavav–Vadiya Taluka Maths-Science Fair, Shri Barvala Baval Primary School secured first place and earned selection for the Amreli District exhibition. Created by young scientists Chauhan Anjal Pankajbhai and Padaya Jenish Ravjibhai under the guidance of Mathematics teacher Shukla Vrundaben V.'}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-white/15">
                  <div>
                    <dt className="text-xs text-[#8C8783] mb-1">
                      {lang === 'gu' ? 'બાળ વૈજ્ઞાનિકો' : 'Young Scientists'}
                    </dt>
                    <dd className="text-sm font-medium text-[#F4F2EF]">
                      {lang === 'gu' ? 'ચૌહાણ અંજલ પંકજભાઈ' : 'Chauhan Anjal Pankajbhai'}
                      <span className="block mt-0.5">
                        {lang === 'gu' ? 'પડાયા જેનીષ રવજીભાઈ' : 'Padaya Jenish Ravjibhai'}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#8C8783] mb-1">
                      {lang === 'gu' ? 'માર્ગદર્શક શિક્ષિકા' : 'Guiding Teacher'}
                    </dt>
                    <dd className="text-sm font-medium text-[#F4F2EF]">
                      {lang === 'gu' ? 'શુક્લ વૃંદાબેન વી.' : 'Shukla Vrundaben V.'}
                      <span className="block text-xs text-[#8C8783] mt-0.5">
                        {lang === 'gu' ? 'ગણિત · ધો. ૬–૮' : 'Mathematics · Std 6–8'}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#8C8783] mb-1">
                      {lang === 'gu' ? 'સમાચાર માધ્યમ' : 'Publication'}
                    </dt>
                    <dd className="text-sm font-medium text-[#F4F2EF]">
                      {lang === 'gu' ? 'અબતક સાંધ્ય દૈનિક' : 'Abtak Evening Daily'}
                      <span className="block text-xs text-[#8C8783] mt-0.5">
                        {lang === 'gu' ? 'માહિર સુમરા · વડિયા' : 'Saurashtra Edition'}
                      </span>
                    </dd>
                  </div>
                </dl>

                <blockquote className="font-editorial italic text-xl text-[#F4F2EF]/90">
                  {lang === 'gu'
                    ? '“વિચારમાંથી સર્જન, સર્જનમાંથી સિદ્ધિ અને સિદ્ધિમાંથી શાળાનું ગૌરવ!”'
                    : '“From idea to creation, from creation to achievement, and from achievement to the pride of the school.”'}
                </blockquote>

                <div className="border border-white/15 bg-[#0C0C0C] overflow-hidden">
                  <img
                    src={SCHOOL_INFO.awardsShelfUrl}
                    alt="School awards and trophy shelf"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
                <figure className="border border-white/15 bg-[#0C0C0C] p-3">
                  <img
                    src={SCHOOL_INFO.pressClippingUrl}
                    alt="Abtak Evening Daily clipping"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain mx-auto"
                  />
                  <figcaption className="mt-2.5 text-xs text-[#8C8783]">
                    {lang === 'gu' ? 'અબતક સાંધ્ય દૈનિક · ૧૯ ડિસે. ૨૦૨૬' : 'Abtak · 19 Dec 2026'}
                  </figcaption>
                </figure>
                <figure className="border border-white/15 bg-[#0C0C0C] p-3">
                  <img
                    src={SCHOOL_INFO.posterUrl}
                    alt="Aapnu Vadiya celebration poster"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[360px] object-contain mx-auto"
                  />
                  <figcaption className="mt-2.5 text-xs text-[#8C8783]">
                    {lang === 'gu' ? 'આપણું વડિયા અભિનંદન પોસ્ટર' : 'Aapnu Vadiya Celebration Poster'}
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className="pt-8 border-t border-white/15 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {RECOGNITIONS.map((rec) => (
                <div key={rec.id} className="space-y-2">
                  <p className="text-xs text-[#D6B37C]">
                    {lang === 'gu' ? rec.sourceGu : rec.source}
                  </p>
                  <h3 className="font-editorial text-lg text-[#F4F2EF]">
                    {lang === 'gu' ? rec.titleGu : rec.title}
                  </h3>
                  <p className="text-sm text-[#8C8783] leading-relaxed">
                    {lang === 'gu' ? rec.detailGu : rec.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AIF DEEPSHALA */}
        {panel === 'deepshala' && (
          <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-xs text-[#D6B37C]">
                {lang === 'gu'
                  ? 'અમેરિકન ઇન્ડિયા ફાઉન્ડેશન (AIF) · ધોરણ ૬–૮'
                  : 'American India Foundation · Standards 6–8'}
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl text-[#F4F2EF] leading-tight">
                {lang === 'gu' ? 'AIF દીપશાળા કાર્યક્રમ' : 'AIF DEEPSHALA Program'}
              </h2>
              <p className="text-[15px] text-[#F4F2EF]/80 leading-relaxed">
                {lang === 'gu'
                  ? 'શાળામાં ધોરણ ૬ થી ૮ ના વિદ્યાર્થીઓ માટે AIF સંચાલિત દીપશાળા કાર્યક્રમ કાર્યરત છે, જેમાં વ્યક્તિગત ટેબલેટ, ઇન્ટરેક્ટિવ સ્માર્ટ બોર્ડ અને પ્રાયોગિક STEAM શિક્ષણ દ્વારા બાળકોની જિજ્ઞાસા અને સર્જનાત્મકતા વિકસાવવામાં આવે છે.'
                  : 'Students in Standards 6 through 8 participate in the DEEPSHALA initiative, combining individual student tablets with interactive smart boards and hands-on STEAM exploration alongside notebook study.'}
              </p>

              <div className="pt-5 border-t border-white/15">
                <p className="text-xs text-[#8C8783]">
                  {lang === 'gu' ? 'ક્લસ્ટર કોઓર્ડિનેટર' : 'Cluster Coordinator'}
                </p>
                <p className="font-editorial text-xl text-[#F4F2EF] mt-1">
                  {lang === 'gu' ? SCHOOL_INFO.coordinatorGu : SCHOOL_INFO.coordinatorEn}
                </p>
                <p className="text-xs text-[#8C8783] mt-0.5">
                  {lang === 'gu' ? 'AIF દીપશાળા · કુકાવાવ ક્લસ્ટર' : 'AIF DEEPSHALA · Kukavav Cluster'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 border border-white/15 overflow-hidden aspect-[16/9]">
                <img
                  src={SCHOOL_INFO.deepshalaLeadUrl}
                  alt="AIF DEEPSHALA classroom session"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="border border-white/15 overflow-hidden aspect-[16/10]">
                <img
                  src={SCHOOL_INFO.deepshalaSmartUrl}
                  alt="Smart board teaching"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="border border-white/15 overflow-hidden aspect-[16/10]">
                <img
                  src={SCHOOL_INFO.deepshalaSteamUrl}
                  alt="Students collaborating on tablets"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        )}

        {/* FACULTY DIRECTORY */}
        {panel === 'faculty' && (
          <div className="py-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#D6B37C] mb-1">
                  {lang === 'gu'
                    ? `UDISE+ ${SCHOOL_INFO.udiseCode} · શૈક્ષણિક વર્ષ ૨૦૨૬–૨૭`
                    : `UDISE+ ${SCHOOL_INFO.udiseCode} · Academic Year 2026–27`}
                </p>
                <h2 className="font-editorial text-3xl text-[#F4F2EF]">
                  {lang === 'gu' ? 'શિક્ષકગણ પરિચય' : 'Teaching Faculty Directory'}
                </h2>
              </div>

              <a
                href={SCHOOL_INFO.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#F4F2EF] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                {lang === 'gu' ? 'અધિકૃત UDISE+ PDF ખોલો' : 'Open Official UDISE+ PDF'}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/8 rounded-sm">
                {[
                  { id: 'all' as const, en: `All (${STAFF_MEMBERS.length})`, gu: `તમામ (${STAFF_MEMBERS.length})` },
                  { id: 'primary' as const, en: 'Primary (1–5)', gu: 'પ્રાથમિક (૧–૫)' },
                  { id: 'upper_primary' as const, en: 'Upper Primary (6–8)', gu: 'ઉચ્ચ પ્રાથમિક (૬–૮)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStaffFilter(f.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                      staffFilter === f.id
                        ? 'bg-[#F4F2EF] text-black'
                        : 'text-[#F4F2EF]/70 hover:text-white'
                    }`}
                  >
                    {lang === 'gu' ? f.gu : f.en}
                  </button>
                ))}
              </div>

              <label className="relative block w-full sm:w-72">
                <Search className="w-4 h-4 text-[#8C8783] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={staffQuery}
                  onChange={(e) => setStaffQuery(e.target.value)}
                  placeholder={lang === 'gu' ? 'નામ અથવા વિષય શોધો…' : 'Search by name or subject…'}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white/6 border border-white/18 rounded-sm text-[#F4F2EF] placeholder:text-[#8C8783] focus-visible:outline-2 focus-visible:outline-[#F4F2EF]"
                />
              </label>
            </div>

            <div className="border border-white/15 bg-[#0A0A0A] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead>
                  <tr className="border-b border-white/15 text-xs text-[#8C8783]">
                    <th className="py-3.5 px-5">{lang === 'gu' ? 'શિક્ષકનું નામ' : 'Teacher Name'}</th>
                    <th className="py-3.5 px-4">{lang === 'gu' ? 'રાષ્ટ્રીય કોડ' : 'Code'}</th>
                    <th className="py-3.5 px-4">{lang === 'gu' ? 'ધોરણ' : 'Classes'}</th>
                    <th className="py-3.5 px-4">{lang === 'gu' ? 'મુખ્ય વિષય' : 'Subject'}</th>
                    <th className="py-3.5 px-4">{lang === 'gu' ? 'લાયકાત' : 'Qualification'}</th>
                    <th className="py-3.5 px-5">{lang === 'gu' ? 'પ્રથમ નિમણૂક' : 'First Joined'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {filteredStaff.map((member) => (
                    <tr
                      key={member.nationalCode}
                      onClick={() => setSelectedStaff(member)}
                      className="hover:bg-white/6 cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-5">
                        <span className="font-medium text-[#F4F2EF] block">
                          {lang === 'gu' ? member.nameGu : member.name}
                        </span>
                        {member.specialNote && (
                          <span className="text-xs text-[#D6B37C] block mt-0.5">
                            {lang === 'gu' ? member.specialNoteGu : member.specialNote}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[#8C8783] tabular-nums">
                        {member.nationalCode}
                      </td>
                      <td className="py-4 px-4 text-[#F4F2EF]/85">
                        {lang === 'gu' ? member.classTaughtGu : member.classTaught}
                      </td>
                      <td className="py-4 px-4 text-[#F4F2EF]">
                        {lang === 'gu' ? member.mainSubjectGu : member.mainSubject}
                      </td>
                      <td className="py-4 px-4 text-[#F4F2EF]/80">
                        {lang === 'gu' ? member.academicQualificationGu : member.academicQualification}
                      </td>
                      <td className="py-4 px-5 font-mono text-xs text-[#8C8783] tabular-nums">
                        {member.dateOfJoining}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#8C8783]">
              {lang === 'gu'
                ? 'સ્ત્રોત: UDISE+ Staff Details (AY 2026–27). ગોપનીયતા માટે મોબાઇલ અને આધાર નંબર દર્શાવેલ નથી.'
                : 'Source: UDISE+ Staff Details (AY 2026–27). Personal phone and Aadhaar numbers are omitted for privacy.'}
            </p>

            {selectedStaff && (
              <div className="p-6 border border-white/20 bg-[#111111] space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#D6B37C]">{selectedStaff.nationalCode}</p>
                    <h3 className="font-editorial text-2xl text-[#F4F2EF] mt-1">
                      {lang === 'gu' ? selectedStaff.nameGu : selectedStaff.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStaff(null)}
                    className="text-xs text-[#8C8783] hover:text-white px-3 py-1.5 border border-white/20 rounded-sm"
                  >
                    {lang === 'gu' ? 'બંધ કરો' : 'Close'}
                  </button>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm pt-2 border-t border-white/10">
                  <div>
                    <dt className="text-xs text-[#8C8783]">{lang === 'gu' ? 'હોદ્દો' : 'Role'}</dt>
                    <dd className="text-[#F4F2EF] mt-0.5">
                      {lang === 'gu' ? selectedStaff.typeOfTeacherGu : selectedStaff.typeOfTeacher}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#8C8783]">{lang === 'gu' ? 'વ્યાવસાયિક લાયકાત' : 'Professional'}</dt>
                    <dd className="text-[#F4F2EF] mt-0.5">
                      {lang === 'gu' ? selectedStaff.professionalQualificationGu : selectedStaff.professionalQualification}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#8C8783]">{lang === 'gu' ? 'હાલની શાળામાં તારીખ' : 'Present School Joined'}</dt>
                    <dd className="font-mono text-[#F4F2EF] tabular-nums mt-0.5">
                      {selectedStaff.dateJoinedPresentSchool}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        )}

        {/* KNOWLEDGE CORNER & MAP */}
        {panel === 'knowledge' && (
          <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div>
                <p className="text-xs text-[#D6B37C] mb-2">
                  {lang === 'gu' ? 'ઇન્ટરનેટ અને AI સહાય' : 'Grounded Student Knowledge Desk'}
                </p>
                <h2 className="font-editorial text-3xl text-[#F4F2EF]">
                  {lang === 'gu' ? 'વિદ્યાર્થી જ્ઞાન અને શોધ વિભાગ' : 'Student Knowledge & Search Corner'}
                </h2>
                <p className="mt-2 text-sm text-[#8C8783] max-w-2xl leading-relaxed">
                  {lang === 'gu'
                    ? 'શાળાની સિદ્ધિઓ, શિક્ષકો અથવા કોઈપણ શૈક્ષણિક પ્રશ્ન ગુજરાતી કે અંગ્રેજીમાં પૂછો.'
                    : 'Ask about school achievements, faculty, or any academic topic in English or Gujarati with Google-grounded sources.'}
                </p>
              </div>

              <form onSubmit={handleAskSubmit} className="flex flex-col sm:flex-row gap-3">
                <label className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8C8783] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={
                      lang === 'gu'
                        ? 'વિદ્યાર્થીઓ કે વાલીઓ માટે પ્રશ્ન લખો…'
                        : 'Ask a question for students or visitors…'
                    }
                    className="w-full pl-10 pr-4 py-3 text-sm bg-white/6 border border-white/20 rounded-sm text-[#F4F2EF] placeholder:text-[#8C8783] focus-visible:outline-2 focus-visible:outline-[#F4F2EF]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={askLoading || !question.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-black bg-[#F4F2EF] hover:bg-white disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap"
                >
                  {askLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {askLoading
                    ? lang === 'gu'
                      ? 'શોધાઈ રહ્યું છે…'
                      : 'Searching…'
                    : lang === 'gu'
                    ? 'શોધો'
                    : 'Search'}
                </button>
              </form>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#8C8783]">
                {SAMPLE_QUESTIONS[lang].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void askQuestion(prompt)}
                    className="hover:text-[#F4F2EF] underline decoration-white/25 underline-offset-4 text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {askError && (
                <div className="p-4 border border-red-400/30 bg-red-950/30 text-sm text-red-200">
                  {askError}
                </div>
              )}

              {answer && (
                <div className="p-6 border border-white/15 bg-[#0C0C0C] space-y-4">
                  <div className="text-[15px] text-[#F4F2EF]/90 leading-relaxed whitespace-pre-wrap max-w-prose">
                    {answer}
                  </div>
                  {sources.length > 0 && (
                    <div className="pt-4 border-t border-white/10">
                      <p className="text-xs text-[#8C8783] mb-2">
                        {lang === 'gu' ? 'સંદર્ભ સ્ત્રોતો' : 'Sources'}
                      </p>
                      <ul className="space-y-1.5">
                        {sources.map((s) => {
                          const safeUrl = safeHttpUrl(s.url);
                          if (!safeUrl) return null;
                          return (
                            <li key={safeUrl}>
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-[#D6B37C] hover:underline break-all"
                              >
                                {s.title}
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 border border-white/15 bg-[#0B0B0B] p-6 space-y-5">
              <div className="flex items-center gap-2 text-[#D6B37C]">
                <MapPin className="w-4 h-4 shrink-0" />
                <h3 className="font-editorial text-xl text-[#F4F2EF]">
                  {lang === 'gu' ? 'શાળાનું સ્થાન' : 'School Location'}
                </h3>
              </div>
              <dl className="divide-y divide-white/10 text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#8C8783]">{lang === 'gu' ? 'તાલુકો' : 'Block'}</dt>
                  <dd className="text-[#F4F2EF]">{lang === 'gu' ? SCHOOL_INFO.blockGu : SCHOOL_INFO.blockEn}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#8C8783]">{lang === 'gu' ? 'જિલ્લો' : 'District'}</dt>
                  <dd className="text-[#F4F2EF]">{lang === 'gu' ? SCHOOL_INFO.districtGu : SCHOOL_INFO.districtEn}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#8C8783]">UDISE</dt>
                  <dd className="font-mono text-[#F4F2EF] tabular-nums">{SCHOOL_INFO.udiseCode}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#8C8783]">{lang === 'gu' ? 'ધોરણ' : 'Grades'}</dt>
                  <dd className="text-[#F4F2EF]">{lang === 'gu' ? SCHOOL_INFO.gradesGu : SCHOOL_INFO.gradesEn}</dd>
                </div>
              </dl>
              <a
                href={SCHOOL_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-medium text-black bg-[#F4F2EF] hover:bg-white rounded-sm transition-colors"
              >
                {lang === 'gu' ? 'ગૂગલ મેપ્સ પર જુઓ' : 'Open in Google Maps'}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
