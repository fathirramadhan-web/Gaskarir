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

/**
 * Generates a deterministic persona based on the interview ID as a seed.
 * Ensures consistency between setup and session.
 */
export const generateDynamicPersona = (
  job: string,
  stage: 'hr' | 'user',
  style: 'santai' | 'profesional' | 'teknis',
  lang: 'id' | 'en',
  id: string | undefined
): Persona => {
  // Fallback for demo or missing ID
  const seed = id || 'demo-seed-123';
  const seedValue = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const getRand = (arr: any[]) => arr[seedValue % arr.length]
  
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
  const role = stage === 'hr' ? 'Manajer Talent Acquisition' : `Engineering Lead (${job})`;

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
  
  // Example questions in target language
  const questions = {
    id: 'Bisa ceritakan pengalaman terbaik Anda?',
    en: 'Can you tell me about your best experience?'
  };

  return {
    name: selected.name,
    role,
    age: 30 + (seedValue % 20),
    company: 'Latview AI',
    bio,
    gender: selected.gender as 'male' | 'female',
    avatarIcon: stage === 'hr' ? 'person' : 'engineering',
    avatarColor: style === 'teknis' ? '#a855f7' : style === 'santai' ? '#10b981' : '#3b82f6',
    exampleQuestion: questions[lang] || questions.id
  };
}
