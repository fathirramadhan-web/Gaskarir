export interface Persona {
  name: string
  role: string
  age: number
  company: string
  bio: string
  gender: 'male' | 'female'
  avatarIcon: string
  avatarColor: string
  exampleQuestion: string
}

const getSuperiorRole = (job: string, seedValue: number): string => {
  const normJob = job.toLowerCase();
  
  if (normJob.includes('manager') || normJob.includes('manajer')) {
    const titles = ['Senior Manager', 'Director of', 'VP of', 'Head of', 'Chief'];
    return `${titles[seedValue % titles.length]} ${job}`;
  }
  
  if (normJob.includes('head') || normJob.includes('vp') || normJob.includes('director') || normJob.includes('chief')) {
    const titles = ['Senior Executive', 'VP of', 'Senior Director of', 'Managing Director'];
    return `${titles[seedValue % titles.length]} ${job}`;
  }

  if (normJob.includes('senior')) {
    const titles = ['Lead', 'Manager', 'Head of', 'Principal'];
    return `${titles[seedValue % titles.length]} ${job.replace(/senior/i, '').trim()}`;
  }

  const normalTitles = ['Manager', 'Senior', 'Lead', 'Kepala', 'Koordinator', 'Kepala Koordinator'];
  const title = normalTitles[seedValue % normalTitles.length];
  
  return title === 'Kepala' ? `${title} Tim ${job}` : `${title} ${job}`;
};

/**
 * Generates a deterministic persona based on the interview ID as a seed.
 * Ensures consistency between setup and session.
 */
export const generateDynamicPersona = (
  job: string,
  stage: 'hr' | 'user',
  style: 'santai' | 'profesional' | 'teknis',
  lang: 'id' | 'en',
  id: string | undefined,
  companyName: string = 'GasKarir AI'
): Persona => {
  // Fallback for demo or missing ID
  const seed = id || 'demo-seed-123';
  const seedValue = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const getRand = <T>(arr: T[]): T => arr[seedValue % arr.length]

  // Named persons with gender tagging
  const persons = [
    { name: 'Bapak Aditya Wicaksono', gender: 'male' },
    { name: 'Ibu Citra Wulandari', gender: 'female' },
    { name: 'Bapak Bambang Suryadi', gender: 'male' },
    { name: 'Ibu Farah Nasution', gender: 'female' },
    { name: 'Bapak Gilang Maulana', gender: 'male' },
    { name: 'Ibu Kartika Putri', gender: 'female' },
    { name: 'Bapak Nugroho Fauzi', gender: 'male' },
    { name: 'Ibu Maya Ramadan', gender: 'female' },
    { name: 'Bapak Raka Situmorang', gender: 'male' },
    { name: 'Ibu Santi Wibowo', gender: 'female' },
    { name: 'Bapak Taufik Hidayat', gender: 'male' },
    { name: 'Ibu Indah Sukmawati', gender: 'female' },
    { name: 'Bapak Joko Sutrisno', gender: 'male' },
    { name: 'Ibu Lia Siregar', gender: 'female' },
    { name: 'Bapak Putu Pangestu', gender: 'male' }
  ];

  const selected = getRand(persons);

  // Roles based on stage
  const formattedCompany = companyName || 'Perusahaan';
  const userRole = getSuperiorRole(job, seedValue);
  const role = stage === 'hr' ? `HRD Manager di ${formattedCompany}` : `${userRole} di ${formattedCompany}`;

  // Bio based on style and language
  const bios = {
    id: {
      teknis: 'Fokus pada arsitektur sistem dan efisiensi kode.',
      santai: 'Lebih suka diskusi dua arah yang santai tapi berisi.',
      profesional: 'Professional berpengalaman dalam membangun tim skala besar.'
    },
    en: {
      teknis: 'Focuses on system architecture and code efficiency.',
      santai: 'Prefers relaxed but meaningful two-way discussions.',
      profesional: 'Experienced professional in building large-scale teams.'
    }
  };

  const bio = (bios[lang] || bios.id)[style];

  // Dynamic example questions based on role, style, and parameter
  const normJob = job || 'posisi ini';
  const enJob = job || 'this position';
  
  let exampleQuestion = '';
  
  if (lang === 'id') {
    if (stage === 'hr') {
      const hrQs = [
        `Bisa ceritakan sedikit tentang pengalaman Anda?`,
        `Apa motivasi Anda melamar posisi ${normJob}?`,
        `Bagaimana Anda menangani tekanan dalam bekerja?`,
        `Mengapa Anda tertarik bergabung dengan perusahaan kami?`,
        `Apa pencapaian terbesar Anda sejauh ini?`
      ];
      exampleQuestion = hrQs[seedValue % hrQs.length];
    } else {
      if (style === 'teknis') {
         const techQs = [
           `Bagaimana Anda menyelesaikan masalah teknis yang rumit di posisi ${normJob}?`,
           `Alat atau teknologi apa yang paling Anda andalkan sebagai ${normJob}?`,
           `Ceritakan satu proyek ${normJob} yang paling menantang.`,
           `Bagaimana pendekatan Anda dalam memastikan kualitas kerja Anda?`
         ];
         exampleQuestion = techQs[seedValue % techQs.length];
      } else {
         const userQs = [
           `Bisa sharing pengalaman kerja Anda sebagai ${normJob}?`,
           `Apa tantangan terbesar yang pernah Anda hadapi sebagai ${normJob}?`,
           `Bagaimana gaya kerja Anda saat berkolaborasi dalam tim?`,
           `Inovasi apa yang pernah Anda buat di peran ${normJob} sebelumnya?`
         ];
         exampleQuestion = userQs[seedValue % userQs.length];
      }
    }
  } else {
     if (stage === 'hr') {
        const hrQs = [
          `Could you tell me a little bit about yourself?`,
          `What motivated you to apply for the ${enJob} position?`,
          `How do you handle pressure at work?`,
          `Why are you interested in joining our company?`,
          `What is your greatest professional achievement?`
        ];
        exampleQuestion = hrQs[seedValue % hrQs.length];
     } else {
        if (style === 'teknis') {
           const techQs = [
             `How do you solve complex technical problems as a ${enJob}?`,
             `What tools or technologies do you rely on most?`,
             `Tell me about your most challenging project as a ${enJob}.`,
             `How do you ensure the quality of your work?`
           ];
           exampleQuestion = techQs[seedValue % techQs.length];
        } else {
           const userQs = [
             `Could you share your experience working as a ${enJob}?`,
             `What is the biggest challenge you've faced as a ${enJob}?`,
             `How would you describe your collaboration style?`,
             `What innovations have you brought to your previous roles?`
           ];
           exampleQuestion = userQs[seedValue % userQs.length];
        }
     }
  }

  return {
    name: selected.name,
    role,
    age: 30 + (seedValue % 20),
    company: companyName || 'GasKarir AI',
    bio,
    gender: selected.gender as 'male' | 'female',
    avatarIcon: stage === 'hr' ? 'person' : 'engineering',
    avatarColor: style === 'teknis' ? '#a855f7' : style === 'santai' ? '#10b981' : '#3b82f6',
    exampleQuestion

  };
}
