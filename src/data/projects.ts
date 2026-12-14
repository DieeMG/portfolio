export interface Project {
  slug: string;
  name: string;
  category: string;
  description: string;
  participation: string;
  stack: string[];
  image: string;
  url: string | null;
}

export const projects: Project[] = [
  {
    slug: 'paseo-libertad',
    name: 'Paseo Libertad',
    category: 'WordPress a medida',
    description: 'Un sitio que conecta los distintos Paseos y sus contenidos.',
    participation:
      'Rediseño de la home y desarrollo de sitios dedicados a cada Paseo, con contenido variable por sección y custom post types para cine y promociones.',
    stack: ['WordPress', 'Theme b5st personalizado', 'Custom Post Types'],
    url: 'https://paseolibertad.com.ar/',
    image: '/images/projects/paseo-libertad.webp',
  },
  {
    slug: 'idk-store',
    name: 'IDK Store',
    category: 'E-commerce · Demo',
    description: 'Una tienda online con catálogo y distintas opciones de pago.',
    participation:
      'Desarrollo del e-commerce con Elementor Pro, Container y Loop Builder, e implementación de pasarelas de pago. Presentado como demo en el portfolio original.',
    stack: [
      'WordPress',
      'Elementor Pro',
      'Mercado Pago',
      'Coinbase Commerce',
      'Ualá Bis',
    ],
    url: 'https://idkstore.com.ar/',
    image: '/images/projects/idk-store.webp',
  },
  {
    slug: 'punto-ceramico',
    name: 'Punto Cerámico',
    category: 'Sitio institucional',
    description: 'Presencia web para Punto Cerámico.',
    participation:
      'Desarrollo del sitio y personalización del theme b5st para el proyecto.',
    stack: ['WordPress', 'Theme b5st personalizado'],
    url: 'https://puntoceramico.com.ar/',
    image: '/images/projects/punto-ceramico.webp',
  },
  {
    slug: 'saint-michel',
    name: 'Saint Michel',
    category: 'Salud · Sitio institucional',
    description: 'Un nuevo sitio para Clínica Saint Michel.',
    participation:
      'Creación del sitio web con una implementación del theme b5st adaptada a la clínica.',
    stack: ['WordPress', 'Theme b5st personalizado'],
    url: 'https://saintmichelsrl.com.ar/',
    image: '/images/projects/saint-michel.webp',
  },
  {
    slug: 'mii-uc',
    name: 'MII UC',
    category: 'Educación · Frontend',
    description: 'Actualización de la implementación de un sitio educativo.',
    participation:
      'Actualización de plantillas con Elementor, recreando el diseño existente sobre Hello Elementor y un child theme.',
    stack: ['WordPress', 'Elementor Pro', 'Child theme'],
    url: 'https://miiuc.cl/',
    image: '/images/projects/mii-uc.webp',
  },
  {
    slug: 'instituto-ferrini',
    name: 'Instituto Ferrini',
    category: 'Educación · WordPress',
    description: 'Un sitio educativo con contenido estructurado.',
    participation:
      'Desarrollo del sitio con Elementor Pro, child theme y distintos custom post types.',
    stack: ['WordPress', 'Elementor Pro', 'Custom Post Types'],
    url: 'https://iferrinipanama.edu.pa/',
    image: '/images/projects/instituto-ferrini.webp',
  },
  {
    slug: 'betos',
    name: 'Betos',
    category: 'Frontend · Evolución web',
    description: 'Actualización visual del sitio de Betos.',
    participation:
      'Actualización de estilos y personalización del theme strapWord existente.',
    stack: ['WordPress', 'Theme strapWord personalizado'],
    url: 'https://betos.com.ar/',
    image: '/images/projects/betos.webp',
  },
  {
    slug: 'eco-indice',
    name: 'ECOíndice',
    category: 'Frontend · Herramienta web',
    description:
      'Una herramienta para calcular el índice de inscripción a materias en Ciencias Económicas de la UNC.',
    participation:
      'Creación del sitio de cálculo con HTML, CSS y JavaScript, utilizando Materialize CSS.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Materialize CSS'],
    url: null,
    image: '/images/projects/eco-indice.webp',
  },
];
