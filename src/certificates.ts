export type Certificate = {
  title: string
  issuer: string
  date?: string // texto libre, p. ej. '2026' o '2026-03'; sirve también para ordenar
  inProgress?: boolean // curso en marcha: sale con la píldora "En curso"
  url?: string // verificación de la credencial (Credly, Coursera…) o la página del curso
  file?: string // solo el nombre del PDF o imagen guardado en public/certificates/, p. ej. 'rust.pdf'
}

/* Para añadir uno: copia este bloque al array de abajo (el orden da igual) y rellénalo.
  {
    title: 'Nombre del curso o certificado',
    issuer: 'Quien lo emite',
    date: '2026',
    url: 'https://…', // opcional
    file: 'diploma.pdf', // opcional; tapa DNI y datos personales antes de subirlo
  },
*/
const list: Certificate[] = [
  {
    title: 'Aprende Rust',
    issuer: 'aprenderust.dev · midudev',
    inProgress: true,
    url: 'https://aprenderust.dev',
  },
  {
    title: 'Diseño web adaptable legacy V8',
    issuer: 'freeCodeCamp',
    date: '2023-12',
    url: 'https://www.freecodecamp.org/espanol/certification/marioreiares/responsive-web-design',
  }
]

// Primero los cursos en marcha; después, del más reciente al más antiguo (sin fecha, al final)
export const sortCertificates = (items: Certificate[]) =>
  [...items].sort((a, b) => Number(!!b.inProgress) - Number(!!a.inProgress) || (b.date ?? '').localeCompare(a.date ?? ''))

export const certificates = sortCertificates(list)

export const certificateFileUrl = (file: string) => `/certificates/${file}`
