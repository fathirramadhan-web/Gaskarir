import fs from 'fs'

const mockData = {
  template: 'professional',
  personalInfo: {
    fullName: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '+62 812 3456 7890',
    location: 'Jakarta, Indonesia',
    linkedin: 'linkedin.com/in/budisantoso',
    website: 'budisantoso.dev'
  },
  summary: 'Experienced Software Engineer with a demonstrated history of working in the information technology and services industry. Skilled in Next.js, React, and Node.js.',
  experience: [
    {
      id: '1',
      title: 'Senior Frontend Developer',
      company: 'Tech Innovators Inc',
      location: 'Jakarta',
      startDate: 'Jan 2021',
      endDate: '',
      current: true,
      description: 'Led the development of a large-scale enterprise application using Next.js.',
      highlights: [
        'Improved application performance by 40%',
        'Mentored a team of 5 junior developers'
      ]
    }
  ],
  education: [
    {
      id: '1',
      degree: 'Bachelor of Computer Science',
      institution: 'Universitas Indonesia',
      location: 'Depok',
      startDate: '2016',
      endDate: '2020',
      gpa: '3.8'
    }
  ],
  skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
  projects: [
    {
      id: '1',
      name: 'E-commerce Platform',
      description: 'Built a full-stack e-commerce platform with Next.js and Supabase.',
      url: 'github.com/budi/ecommerce',
      technologies: ['Next.js', 'Supabase', 'Tailwind CSS']
    }
  ],
  certifications: [
    {
      id: '1',
      name: 'AWS Certified Developer',
      issuer: 'Amazon Web Services',
      date: '2022'
    }
  ]
}

async function testPdf() {
  console.log('Sending request to http://localhost:3000/api/cv/export/pdf...')
  try {
    const res = await fetch('http://localhost:3000/api/cv/export/pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(mockData)
    })
    
    if (!res.ok) {
      const errorText = await res.text()
      throw new Error(`Failed to generate PDF: ${res.status} ${res.statusText} - ${errorText}`)
    }
    
    const buffer = await res.arrayBuffer()
    const pdfPath = 'C:/Users/fathi/.gemini/antigravity/brain/68d53fa5-2fe2-4975-a6f3-18afd9fbb2f1/test_cv.pdf'
    
    fs.writeFileSync(pdfPath, Buffer.from(buffer))
    console.log(`Success! PDF saved to ${pdfPath}`)
  } catch (err) {
    console.error(err)
  }
}

testPdf()
