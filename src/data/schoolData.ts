export type Language = 'en' | 'gu';

export interface StaffMember {
  id: number;
  nationalCode: string;
  name: string;
  nameGu: string;
  gender: 'Female' | 'Male';
  genderGu: string;
  dateOfJoining: string;
  dateJoinedPresentSchool: string;
  dateOfCurrentPost: string;
  typeOfTeacher: string;
  typeOfTeacherGu: string;
  natureOfAppointment: string;
  natureOfAppointmentGu: string;
  classCategory: 'primary' | 'upper_primary';
  classTaught: string;
  classTaughtGu: string;
  mainSubject: string;
  mainSubjectGu: string;
  appointmentSubject: string;
  appointmentSubjectGu: string;
  academicQualification: string;
  academicQualificationGu: string;
  professionalQualification: string;
  professionalQualificationGu: string;
  profileStatus: 'Completed';
  specialNote?: string;
  specialNoteGu?: string;
}

export interface SphereShot {
  id: string;
  src: string;
  category: 'press' | 'deepshala' | 'classrooms' | 'campus';
  tall?: boolean;
  contain?: boolean;
  title: string;
  titleGu: string;
  where: string;
  whereGu: string;
  note: string;
  noteGu: string;
}

export interface RecognitionItem {
  id: string;
  title: string;
  titleGu: string;
  detail: string;
  detailGu: string;
  source: string;
  sourceGu: string;
}

export const SCHOOL_INFO = {
  nameEn: 'Shri Barvala Baval Primary School',
  nameGu: 'શ્રી બરવાળા બાવળ પ્રાથમિક શાળા',
  brandEn: 'Barvala Baval',
  brandGu: 'બરવાળા બાવળ',
  udiseCode: '24130700801',
  academicYear: '2026–27',
  stateEn: 'Gujarat',
  stateGu: 'ગુજરાત',
  districtEn: 'Amreli',
  districtGu: 'અમરેલી',
  blockEn: 'Kukavav (Vadiya)',
  blockGu: 'કુકાવાવ (વડિયા)',
  mediumEn: 'Gujarati Medium',
  mediumGu: 'ગુજરાતી માધ્યમ',
  gradesEn: 'Balvatika to Std 8',
  gradesGu: 'બાલવાટિકા થી ધોરણ ૮',
  curriculumEn: 'GCERT · School of Excellence',
  curriculumGu: 'GCERT · સ્કૂલ ઓફ એક્સેલન્સ',
  pdfUrl:
    '/assets/aistudio/KUKAVAV_School_Teacher_Profile_Details_24130700801_AY_2026-27_d6fa08f8.pdf',
  pressClippingUrl: '/assets/aistudio/IMG-20261219-WA0033_c08e0635.jpg',
  posterUrl: '/assets/aistudio/IMG-20261221-WA0017_4d01c0a4.jpg',
  awardsShelfUrl: '/assets/aistudio/awards_7347a3c6.jpg',
  heroImageUrl: '/assets/aistudio/garden_f11689f6.jpg',
  deepshalaLeadUrl: '/assets/aistudio/deep_610f29d1.jpg',
  deepshalaSmartUrl: '/assets/aistudio/smart_a47e1fbc.jpg',
  deepshalaSteamUrl: '/assets/aistudio/steam_835ac31a.jpg',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Barvala+Baval+Primary+School+Kukavav+Vadiya+Amreli+Gujarat',
  coordinatorEn: 'Niraj Sheladiya',
  coordinatorGu: 'નિરજ શેલડિયા',
  creatorName: 'Jenish',
  updatedDateEn: '21 December 2026',
  updatedDateGu: '૨૧ ડિસેમ્બર ૨૦૨૬',
};

export const SPHERE_SHOTS: SphereShot[] = [
  {
    id: 'garden-circle',
    src: '/assets/aistudio/garden_f11689f6.jpg',
    category: 'campus',
    title: 'Outdoor Circle Under the Shade Tree',
    titleGu: 'શાળાનો બગીચો અને ખુલ્લામાં અભ્યાસ',
    where: 'School Garden · Kukavav, Amreli',
    whereGu: 'શાળાનો બગીચો · કુકાવાવ, અમરેલી',
    note: 'Students seated in a circle on the green campus lawn during an open-air guided class, learning together beneath mature trees.',
    noteGu: 'વૃક્ષની છાયામાં લીલાછમ બગીચામાં ગોળાકાર બેસીને શિક્ષિકાના માર્ગદર્શન હેઠળ અભ્યાસ કરતા વિદ્યાર્થીઓ.',
  },
  {
    id: 'abtak-press',
    src: '/assets/aistudio/IMG-20261219-WA0033_c08e0635.jpg',
    category: 'press',
    tall: true,
    contain: true,
    title: 'First Place — Taluka Maths-Science Fair',
    titleGu: 'અબતક સમાચાર — તાલુકા ગણિત-વિજ્ઞાન મેળામાં પ્રથમ',
    where: 'Abtak Daily · 19 Dec 2026 · Page 4',
    whereGu: 'અબતક સાંધ્ય દૈનિક · ૧૯ ડિસે. ૨૦૨૬ · પાના ૪',
    note: 'Section 3 project by Chauhan Anjal Pankajbhai and Padaya Jenish Ravjibhai, guided by Shukla Vrundaben V., won 1st Place at the Taluka fair and earned District-level selection.',
    noteGu: 'વિભાગ-૩માં બાળ વૈજ્ઞાનિકો ચૌહાણ અંજલ પંકજભાઈ અને પડાયા જેનીષ રવજીભાઈની કૃતિ શુક્લ વૃંદાબેન વી. ના માર્ગદર્શન હેઠળ તાલુકામાં પ્રથમ આવી જિલ્લા કક્ષાએ પસંદગી પામી.',
  },
  {
    id: 'deepshala-lead',
    src: '/assets/aistudio/deep_610f29d1.jpg',
    category: 'deepshala',
    title: 'AIF DEEPSHALA Interactive Session',
    titleGu: 'AIF દીપશાળા ઇન્ટરેક્ટિવ વર્ગ',
    where: 'Standards 6–8 · Smart Board & Tablets',
    whereGu: 'ધોરણ ૬–૮ · સ્માર્ટ બોર્ડ અને ટેબલેટ',
    note: 'Upper primary students pair personal tablets with interactive flat-panel instruction under the American India Foundation DEEPSHALA initiative.',
    noteGu: 'અમેરિકન ઇન્ડિયા ફાઉન્ડેશન (AIF) સંચાલિત દીપશાળા કાર્યક્રમ હેઠળ સ્માર્ટ બોર્ડ અને ટેબલેટ સાથે અભ્યાસ કરતા ધોરણ ૬–૮ના વિદ્યાર્થીઓ.',
  },
  {
    id: 'awards-shelf',
    src: '/assets/aistudio/awards_7347a3c6.jpg',
    category: 'press',
    title: 'Campus Honours & Trophy Shelf',
    titleGu: 'શાળાના પુરસ્કાર અને ટ્રોફી સંગ્રહ',
    where: 'GCERT · DIET · Global School Awards',
    whereGu: 'GCERT · DIET · ગ્લોબલ સ્કૂલ એવોર્ડ્સ',
    note: 'Institutional trophies including DIET Science-Maths-Environment honours, Global School Award, Best School for Futuristic Education Award, and State Examination Board recognition.',
    noteGu: 'DIET વિજ્ઞાન-ગણિત-પર્યાવરણ પ્રદર્શન ટ્રોફી, ગ્લોબલ સ્કૂલ એવોર્ડ, ફ્યુચરિસ્ટિક એજ્યુકેશન એવોર્ડ અને રાજ્ય પરીક્ષા બોર્ડનું પ્રમાણપત્ર.',
  },
  {
    id: 'aapnu-vadiya-poster',
    src: '/assets/aistudio/IMG-20261221-WA0017_4d01c0a4.jpg',
    category: 'press',
    tall: true,
    contain: true,
    title: 'Wings to Dreams — District Selection',
    titleGu: 'સપનાને પાંખો મળી — જિલ્લા કક્ષાએ પસંદગી',
    where: 'Aapnu Vadiya Feature · Dec 2026',
    whereGu: 'આપણું વડિયા અભિનંદન પોસ્ટર · ડિસે. ૨૦૨૬',
    note: 'Community celebration poster honouring young scientists Chauhan Anjal Pankajbhai and Padaya Jenish Ravjibhai alongside guiding teacher Shukla Vrundaben V.',
    noteGu: '“વિચારમાંથી સર્જન, સર્જનમાંથી સિદ્ધિ અને સિદ્ધિમાંથી શાળાનું ગૌરવ!” — બાળ વૈજ્ઞાનિકો અને માર્ગદર્શક શિક્ષિકાનું સન્માન પોસ્ટર.',
  },
  {
    id: 'prarthna-hall',
    src: '/assets/aistudio/hall_1a95e843.jpg',
    category: 'campus',
    title: 'Kumari Neha Prarthna Mandir',
    titleGu: 'કુમારી નેહા પ્રાર્થના મંદિર',
    where: 'Morning Assembly & Cultural Hall',
    whereGu: 'પ્રાર્થના સભા અને સાંસ્કૃતિક હોલ',
    note: 'Main assembly hall lined with India and Gujarat maps, solar and lunar eclipse science wall charts, and the daily thought board.',
    noteGu: 'ભારત-ગુજરાતના નકશા, સૂર્ય-ચંદ્ર ગ્રહણના ચાર્ટ અને ‘આજનો દીપક’ વિચાર બોર્ડ સાથેનો વિશાળ પ્રાર્થના હોલ.',
  },
  {
    id: 'smart-panel',
    src: '/assets/aistudio/digital_a874b277.jpg',
    category: 'deepshala',
    title: 'Interactive Smart Classroom',
    titleGu: 'સ્માર્ટ ક્લાસરૂમ (ડિજિટલ પેનલ)',
    where: 'School of Excellence · Digital Wing',
    whereGu: 'સ્કૂલ ઓફ એક્સેલન્સ · ડિજિટલ વિભાગ',
    note: 'Bright learning space equipping modern student benches with a wall-mounted interactive flat-panel display.',
    noteGu: 'મોટી ઇન્ટરેક્ટિવ ડિજિટલ સ્ક્રીન અને આધુનિક બેન્ચ સાથેનો સ્માર્ટ વર્ગખંડ.',
  },
  {
    id: 'class-tablets',
    src: '/assets/aistudio/class1_787d2e32.jpg',
    category: 'classrooms',
    title: 'Mathematics with Tablets & Notebooks',
    titleGu: 'ગણિત અભ્યાસ — ટેબલેટ અને નોટબુક',
    where: 'Upper Primary · Standards 6–8',
    whereGu: 'ઉચ્ચ પ્રાથમિક · ધોરણ ૬–૮',
    note: 'Students working through fractions on the chalkboard while practicing directly on personal classroom tablets.',
    noteGu: 'બ્લેકબોર્ડ પર ગણિતના દાખલા સમજી ટેબલેટ અને નોટબુકમાં સાથે અભ્યાસ કરતા વિદ્યાર્થીઓ.',
  },
  {
    id: 'campus-ground',
    src: '/assets/aistudio/ground_4e90b5f3.jpg',
    category: 'campus',
    title: 'Campus Courtyard & Playground',
    titleGu: 'શાળાનું મેદાન અને પ્રાંગણ',
    where: 'Barvala Baval Campus',
    whereGu: 'બરવાળા બાવળ શાળા પરિસર',
    note: 'Clean interlocked courtyard where students gather between periods, framed by trees and the adjoining village pavilion.',
    noteGu: 'ઇન્ટરલોક ટાઇલ્સથી સજ્જ સ્વચ્છ પ્રાંગણ અને વિદ્યાર્થીઓની રમતગમતની જગ્યા.',
  },
  {
    id: 'balvatika',
    src: '/assets/aistudio/balvatika_e2a5dfb8.jpg',
    category: 'classrooms',
    title: 'Balvatika Foundational Room',
    titleGu: 'બાલવાટિકા વર્ગખંડ',
    where: 'Early Childhood · GCERT',
    whereGu: 'પૂર્વ પ્રાથમિક · GCERT',
    note: 'Sunlit early-years classroom featuring woven durries, low desks, Gujarati letter boards, and illustrated wall charts.',
    noteGu: 'ગુજરાતી મૂળાક્ષરો, અંક ચાર્ટ અને બાળકોને અનુકૂળ બેઠક વ્યવસ્થા સાથેનો બાલવાટિકા વર્ગખંડ.',
  },
  {
    id: 'hanuman-mandir',
    src: '/assets/aistudio/mandir_724bd17b.jpg',
    category: 'campus',
    title: 'Campus Hanumanji Mandir',
    titleGu: 'શાળા પ્રાંગણમાં હનુમાનજીનું મંદિર',
    where: 'Sacred Shade Courtyard',
    whereGu: 'શાળા પરિસર',
    note: 'Peaceful campus shrine nestled beneath an old shade tree, anchoring daily cultural values and morning reverence.',
    noteGu: 'ઘટાદાર વૃક્ષની છાયામાં આવેલું પવિત્ર હનુમાનજીનું મંદિર.',
  },
  {
    id: 'computer-lab',
    src: '/assets/aistudio/lab_34517ca4.jpg',
    category: 'deepshala',
    title: 'Desktop Computer Laboratory',
    titleGu: 'કમ્પ્યુટર લેબ',
    where: 'Digital Literacy Lab',
    whereGu: 'ડિજિટલ સાક્ષરતા વિભાગ',
    note: 'Dedicated computer room lined with desktop stations helping students build practical computing skills.',
    noteGu: 'વિદ્યાર્થીઓને પ્રાયોગિક કમ્પ્યુટર શિક્ષણ આપતી ડેસ્કટોપ કમ્પ્યુટર લેબ.',
  },
  {
    id: 'smart-teaching',
    src: '/assets/aistudio/smart_a47e1fbc.jpg',
    category: 'deepshala',
    title: 'Guided Smart Board Lesson',
    titleGu: 'સ્માર્ટ બોર્ડ પર માર્ગદર્શન',
    where: 'AIF DEEPSHALA · Coordinator Niraj Sheladiya',
    whereGu: 'AIF દીપશાળા · કોઓર્ડિનેટર નિરજ શેલડિયા',
    note: 'Live demonstration on the interactive display panel as students take notes and verify concepts on tablets.',
    noteGu: 'ઇન્ટરેક્ટિવ સ્માર્ટ બોર્ડ પર જીવંત સમજૂતી મેળવતા વિદ્યાર્થીઓ.',
  },
  {
    id: 'class-art-board',
    src: '/assets/aistudio/class2_85a0c7b1.jpg',
    category: 'classrooms',
    title: 'Student Art Wall & Study',
    titleGu: 'વર્ગખંડ અને વિદ્યાર્થી કલા બોર્ડ',
    where: 'Upper Primary Classroom',
    whereGu: 'ઉચ્ચ પ્રાથમિક વર્ગખંડ',
    note: 'Focused written study alongside a pinboard filled with student pencil sketches, botanical drawings, and paper crafts.',
    noteGu: 'વિદ્યાર્થીઓના ચિત્રો અને હસ્તકલા પ્રદર્શન સાથેનો વર્ગખંડ.',
  },
  {
    id: 'steam-cubes',
    src: '/assets/aistudio/steam_835ac31a.jpg',
    category: 'deepshala',
    title: 'STEAM & Cube-Roots Collaboration',
    titleGu: 'ટેબલેટ અને STEAM અભ્યાસ',
    where: 'Standards 6–8 · Peer Learning',
    whereGu: 'ધોરણ ૬–૮ · સહયોગી અભ્યાસ',
    note: 'Students cross-referencing mathematics notebooks with digital tablets next to classroom cube-table charts.',
    noteGu: 'ઘન-ઘનમૂળના ચાર્ટ સાથે ટેબલેટ અને નોટબુક દ્વારા સહયોગી અભ્યાસ કરતા વિદ્યાર્થીઓ.',
  },
  {
    id: 'digital-room-two',
    src: '/assets/aistudio/room_6c314ece.jpg',
    category: 'deepshala',
    title: 'Digital Learning Room II',
    titleGu: 'ડિજિટલ શિક્ષણ કક્ષ ૨',
    where: 'Smart Infrastructure',
    whereGu: 'સ્માર્ટ સુવિધા',
    note: 'Second interactive display classroom furnished with crimson desks, instructor lectern, and audio equipment.',
    noteGu: 'ઇન્ટરેક્ટિવ બોર્ડ, શિક્ષક ટેબલ અને સાઉન્ડ સિસ્ટમ સાથેનો બીજો ડિજિટલ વર્ગખંડ.',
  },
  {
    id: 'daily-instruction',
    src: '/assets/aistudio/class3_106d8354.jpg',
    category: 'classrooms',
    title: 'Daily Classroom Instruction',
    titleGu: 'દૈનિક વર્ગખંડ શિક્ષણ',
    where: 'Upper Primary Wing',
    whereGu: 'ઉચ્ચ પ્રાથમિક વિભાગ',
    note: 'Regular afternoon lesson in a well-ventilated classroom decorated with student science posters and anatomy charts.',
    noteGu: 'વિજ્ઞાન ચાર્ટથી સજ્જ હવાદાર વર્ગખંડમાં દૈનિક શિક્ષણ કાર્ય.',
  },
];

export const STAFF_MEMBERS: StaffMember[] = [
  {
    id: 1,
    nationalCode: 'TP61749646',
    name: 'Makavana Jyotsanaben R.',
    nameGu: 'મકવાણા જ્યોત્સનાબેન આર.',
    gender: 'Female',
    genderGu: 'સ્ત્રી',
    dateOfJoining: '08/01/2000',
    dateJoinedPresentSchool: '01/12/2026',
    dateOfCurrentPost: '08/01/2000',
    typeOfTeacher: 'Teacher',
    typeOfTeacherGu: 'શિક્ષક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'primary',
    classTaught: 'Primary (Std 1–5)',
    classTaughtGu: 'પ્રાથમિક (ધો. ૧–૫)',
    mainSubject: 'All subjects',
    mainSubjectGu: 'તમામ વિષયો',
    appointmentSubject: 'All subjects',
    appointmentSubjectGu: 'તમામ વિષયો',
    academicQualification: 'Graduate',
    academicQualificationGu: 'સ્નાતક',
    professionalQualification: 'B.Ed. or equivalent',
    professionalQualificationGu: 'B.Ed. અથવા સમકક્ષ',
    profileStatus: 'Completed',
  },
  {
    id: 2,
    nationalCode: 'TP21354442',
    name: 'Mathukiya Alpesh Chandubhai',
    nameGu: 'માથુકીયા અલ્પેશ ચંદુભાઈ',
    gender: 'Male',
    genderGu: 'પુરુષ',
    dateOfJoining: '28/03/2017',
    dateJoinedPresentSchool: '20/12/2024',
    dateOfCurrentPost: '—',
    typeOfTeacher: 'Teacher',
    typeOfTeacherGu: 'શિક્ષક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'upper_primary',
    classTaught: 'Upper Primary (Std 6–8)',
    classTaughtGu: 'ઉચ્ચ પ્રાથમિક (ધો. ૬–૮)',
    mainSubject: 'Social studies',
    mainSubjectGu: 'સામાજિક વિજ્ઞાન',
    appointmentSubject: 'Social studies',
    appointmentSubjectGu: 'સામાજિક વિજ્ઞાન',
    academicQualification: 'Post Graduate',
    academicQualificationGu: 'અનુસ્નાતક',
    professionalQualification: 'B.Ed. or equivalent',
    professionalQualificationGu: 'B.Ed. અથવા સમકક્ષ',
    profileStatus: 'Completed',
  },
  {
    id: 3,
    nationalCode: 'TP18621113',
    name: 'Pandya Hardik M.',
    nameGu: 'પંડ્યા હાર્દિક એમ.',
    gender: 'Male',
    genderGu: 'પુરુષ',
    dateOfJoining: '27/03/2017',
    dateJoinedPresentSchool: '01/05/2025',
    dateOfCurrentPost: '—',
    typeOfTeacher: 'Teacher',
    typeOfTeacherGu: 'શિક્ષક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'upper_primary',
    classTaught: 'Upper Primary (Std 6–8)',
    classTaughtGu: 'ઉચ્ચ પ્રાથમિક (ધો. ૬–૮)',
    mainSubject: 'Sanskrit',
    mainSubjectGu: 'સંસ્કૃત',
    appointmentSubject: 'Sanskrit',
    appointmentSubjectGu: 'સંસ્કૃત',
    academicQualification: 'Post Graduate',
    academicQualificationGu: 'અનુસ્નાતક',
    professionalQualification: 'B.Ed. or equivalent',
    professionalQualificationGu: 'B.Ed. અથવા સમકક્ષ',
    profileStatus: 'Completed',
  },
  {
    id: 4,
    nationalCode: 'TP41590607',
    name: 'Rakholiya Ritaben C.',
    nameGu: 'રાખોલિયા રીટાબેન સી.',
    gender: 'Female',
    genderGu: 'સ્ત્રી',
    dateOfJoining: '06/11/1998',
    dateJoinedPresentSchool: '16/06/2026',
    dateOfCurrentPost: '—',
    typeOfTeacher: 'Teacher',
    typeOfTeacherGu: 'શિક્ષક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'primary',
    classTaught: 'Primary (Std 1–5)',
    classTaughtGu: 'પ્રાથમિક (ધો. ૧–૫)',
    mainSubject: 'All subjects',
    mainSubjectGu: 'તમામ વિષયો',
    appointmentSubject: 'All subjects',
    appointmentSubjectGu: 'તમામ વિષયો',
    academicQualification: 'Secondary',
    academicQualificationGu: 'માધ્યમિક',
    professionalQualification: 'Diploma / certificate in basic teachers’ training (2+ yrs)',
    professionalQualificationGu: 'પ્રાથમિક શિક્ષક તાલીમ ડિપ્લોમા (૨+ વર્ષ)',
    profileStatus: 'Completed',
  },
  {
    id: 5,
    nationalCode: 'TP11961350',
    name: 'Shukla Vrundaben V.',
    nameGu: 'શુક્લ વૃંદાબેન વી.',
    gender: 'Female',
    genderGu: 'સ્ત્રી',
    dateOfJoining: '24/08/2013',
    dateJoinedPresentSchool: '24/08/2013',
    dateOfCurrentPost: '—',
    typeOfTeacher: 'Teacher',
    typeOfTeacherGu: 'શિક્ષક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'upper_primary',
    classTaught: 'Upper Primary (Std 6–8)',
    classTaughtGu: 'ઉચ્ચ પ્રાથમિક (ધો. ૬–૮)',
    mainSubject: 'Mathematics',
    mainSubjectGu: 'ગણિત',
    appointmentSubject: 'Mathematics',
    appointmentSubjectGu: 'ગણિત',
    academicQualification: 'Graduate',
    academicQualificationGu: 'સ્નાતક',
    professionalQualification: 'B.Ed. or equivalent',
    professionalQualificationGu: 'B.Ed. અથવા સમકક્ષ',
    profileStatus: 'Completed',
    specialNote: 'Guiding teacher — 1st Place, Taluka Maths-Science Fair 2026 (Section 3)',
    specialNoteGu: 'માર્ગદર્શક શિક્ષિકા — તાલુકા ગણિત-વિજ્ઞાન મેળો ૨૦૨૬, વિભાગ-૩ પ્રથમ ક્રમ',
  },
  {
    id: 6,
    nationalCode: 'TR60639301',
    name: 'Sonrat Priti Amrutlal',
    nameGu: 'સોનરાત પ્રીતિ અમૃતલાલ',
    gender: 'Female',
    genderGu: 'સ્ત્રી',
    dateOfJoining: '18/07/2025',
    dateJoinedPresentSchool: '18/07/2025',
    dateOfCurrentPost: '—',
    typeOfTeacher: 'Vidhya Sahayak',
    typeOfTeacherGu: 'વિદ્યા સહાયક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'primary',
    classTaught: 'Primary (Std 1–5)',
    classTaughtGu: 'પ્રાથમિક (ધો. ૧–૫)',
    mainSubject: 'All subjects',
    mainSubjectGu: 'તમામ વિષયો',
    appointmentSubject: 'All subjects',
    appointmentSubjectGu: 'તમામ વિષયો',
    academicQualification: 'Post Graduate',
    academicQualificationGu: 'અનુસ્નાતક',
    professionalQualification: 'Diploma / certificate in basic teachers’ training (2+ yrs)',
    professionalQualificationGu: 'પ્રાથમિક શિક્ષક તાલીમ ડિપ્લોમા (૨+ વર્ષ)',
    profileStatus: 'Completed',
  },
  {
    id: 7,
    nationalCode: 'TR79608716',
    name: 'Vora Dinesh Kumar M.',
    nameGu: 'વોરા દિનેશકુમાર એમ.',
    gender: 'Male',
    genderGu: 'પુરુષ',
    dateOfJoining: '17/11/1997',
    dateJoinedPresentSchool: '23/07/2003',
    dateOfCurrentPost: '—',
    typeOfTeacher: 'Teacher',
    typeOfTeacherGu: 'શિક્ષક',
    natureOfAppointment: 'Regular',
    natureOfAppointmentGu: 'કાયમી',
    classCategory: 'primary',
    classTaught: 'Primary (Std 1–5)',
    classTaughtGu: 'પ્રાથમિક (ધો. ૧–૫)',
    mainSubject: 'All subjects',
    mainSubjectGu: 'તમામ વિષયો',
    appointmentSubject: 'All subjects',
    appointmentSubjectGu: 'તમામ વિષયો',
    academicQualification: 'Secondary',
    academicQualificationGu: 'માધ્યમિક',
    professionalQualification: 'Diploma / certificate in basic teachers’ training (2+ yrs)',
    professionalQualificationGu: 'પ્રાથમિક શિક્ષક તાલીમ ડિપ્લોમા (૨+ વર્ષ)',
    profileStatus: 'Completed',
  },
];

export const RECOGNITIONS: RecognitionItem[] = [
  {
    id: 'taluka-fair-2026',
    title: '1st Place — Taluka Maths-Science Fair 2026',
    titleGu: 'પ્રથમ ક્રમ — તાલુકા ગણિત-વિજ્ઞાન મેળો ૨૦૨૬',
    detail:
      'Section 3 project selected for the Amreli District level exhibition. Young scientists: Chauhan Anjal Pankajbhai and Padaya Jenish Ravjibhai, guided by Shukla Vrundaben V.',
    detailGu:
      'વિભાગ-૩ની કૃતિ જિલ્લા કક્ષાએ પસંદગી પામી. બાળ વૈજ્ઞાનિકો: ચૌહાણ અંજલ પંકજભાઈ અને પડાયા જેનીષ રવજીભાઈ; માર્ગદર્શક: શુક્લ વૃંદાબેન વી.',
    source: 'Abtak Daily · 19 Dec 2026',
    sourceGu: 'અબતક સાંધ્ય દૈનિક · ૧૯ ડિસે. ૨૦૨૬',
  },
  {
    id: 'diet-gcert',
    title: 'GCERT & DIET Exhibition Honour',
    titleGu: 'GCERT અને DIET પ્રદર્શન સન્માન',
    detail:
      'District Institute of Education and Training (DIET) trophy recognising student participation and performance in Science, Mathematics, and Environment exhibitions.',
    detailGu:
      'વિજ્ઞાન, ગણિત અને પર્યાવરણ પ્રદર્શનમાં શાળાના ઉત્કૃષ્ટ પ્રદર્શન બદલ જિલ્લા શિક્ષણ અને તાલીમ ભવન (DIET) દ્વારા સન્માન.',
    source: 'Awards Display Shelf',
    sourceGu: 'શાળા ટ્રોફી સંગ્રહ',
  },
  {
    id: 'futuristic-global',
    title: 'Global School & Futuristic Education Shields',
    titleGu: 'ગ્લોબલ સ્કૂલ અને ફ્યુચરિસ્ટિક એજ્યુકેશન એવોર્ડ',
    detail:
      'Institutional plaques presented on the campus honours shelf, including the Global School Award and Best School for Futuristic Education Award.',
    detailGu:
      'શાળાના સન્માન કક્ષમાં પ્રદર્શિત ગ્લોબલ સ્કૂલ એવોર્ડ અને બેસ્ટ સ્કૂલ ફોર ફ્યુચરિસ્ટિક એજ્યુકેશન શિલ્ડ.',
    source: 'Awards Display Shelf',
    sourceGu: 'શાળા ટ્રોફી સંગ્રહ',
  },
  {
    id: 'seb-certificate',
    title: 'State Examination Board Recognition',
    titleGu: 'રાજ્ય પરીક્ષા બોર્ડ પ્રમાણપત્ર',
    detail:
      'Framed State Examination Board (રાજ્ય પરીક્ષા બોર્ડ) recognition displayed alongside student activity excellence mementos.',
    detailGu:
      'રાજ્ય પરીક્ષા બોર્ડનું પ્રમાણપત્ર તથા વિદ્યાર્થી પ્રવૃત્તિ શ્રેષ્ઠતા સ્મૃતિચિહ્નો.',
    source: 'Principal Office Wall',
    sourceGu: 'આચાર્ય કાર્યાલય',
  },
];

export const SAMPLE_QUESTIONS = {
  en: [
    'Tell me about the 2026 Maths-Science Fair achievement',
    'Who teaches Mathematics at Shri Barvala Baval Primary School?',
    'What is the AIF DEEPSHALA program for Std 6 to 8?',
    'Explain how plants make food in simple words',
  ],
  gu: [
    '૨૦૨૬ના ગણિત-વિજ્ઞાન મેળાની સિદ્ધિ વિશે જણાવો',
    'શાળામાં ગણિત કોણ ભણાવે છે?',
    'ધોરણ ૬ થી ૮ માટે AIF દીપશાળા કાર્યક્રમ શું છે?',
    'પ્રકાશસંશ્લેષણ એટલે શું? સરળ ભાષામાં સમજાવો',
  ],
};
