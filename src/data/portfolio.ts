export type Language = 'es' | 'en';

type EducationEntry = { type: string; title: string; desc: string };

export const portfolio = {
  es: {
    htmlLang: 'es-AR',
    skip: 'Saltar al contenido',
    brandAria: 'Diego Gelvez, inicio',
    navAria: 'Navegación principal',
    langAria: 'Cambiar idioma',
    moreLabel: 'Más',
    moreAria: 'Más secciones',
    anchors: {
      about: 'sobre-mi',
      contact: 'contacto',
      experience: 'experiencia',
      services: 'servicios',
      workflow: 'metodologia',
      technology: 'tecnologias',
      education: 'formacion',
      hero: 'inicio',
    },
    nav: [
      {
        key: 'hero',
        label: 'Inicio',
        primary: true,
      },
      {
        key: 'about',
        label: 'Perfil',
        primary: false,
      },
      {
        key: 'experience',
        label: 'Experiencia',
        primary: true,
      },
      {
        key: 'services',
        label: 'Servicios',
        primary: true,
      },
      {
        key: 'workflow',
        label: 'Metodología',
        primary: false,
      },
      {
        key: 'technology',
        label: 'Tecnologías',
        primary: false,
      },
      {
        key: 'education',
        label: 'Formación',
        primary: false,
        optional: true,
      },
      {
        key: 'contact',
        label: 'Contacto',
        primary: true,
      },
    ],
    hero: {
      status: 'Córdoba, Argentina · Trabajo remoto',
      h1a: 'Desarrollador Web',
      h1b: 'Sitios, sistemas e integraciones',
      subtitle:
        'Diseño y construyo sitios web, aplicaciones a medida e integraciones con APIs y CRM. Combino desarrollo frontend, backend y WordPress técnico con flujos de trabajo asistidos por IA para entregar software claro y mantenible.',
      ctaPrimary: 'Conversemos',
      ctaSecondary: 'Descargar CV',
      ctaSecondaryHref: '/cv-diego-gelvez-es.pdf',
      micro:
        'Disponible para proyectos freelance, evolución de productos y colaboración con equipos.',
      snapshot: [
        {
          label: 'Experiencia',
          value: 'Desde 2021',
        },
        {
          label: 'Alcance',
          value: 'Sistemas web, APIs y WordPress integral',
        },
      ],
    },
    about: {
      title: 'Sobre mí',
      sub: 'Perfil profesional',
      lead: 'Soy Diego Gelvez, desarrollador web en Córdoba, Argentina. Trabajo de forma remota con clientes y equipos digitales construyendo sitios, sistemas web, plataformas de e-commerce e integraciones a medida.',
      p1: 'Desde 2021 participo en proyectos de distinto alcance: sitios institucionales, plataformas de e-commerce, plataformas educativas LMS, herramientas internas y aplicaciones web. Mi foco está en resolver el problema real de negocio con una arquitectura limpia, buena experiencia de usuario y código fácil de mantener.',
      p2: 'Me involucro desde el análisis técnico hasta la puesta en producción y el mantenimiento continuo. Trabajo tanto en desarrollos a medida como en WordPress integral —desde temas optimizados y bloques reutilizables hasta despliegues headless—, conectando formularios, CRM, webhooks y APIs externas sin perder rendimiento, accesibilidad ni SEO técnico.',
    },
    contact: {
      status: 'Disponible para conversar',
      title: '¿Trabajamos juntos?',
      intro:
        'Si buscás desarrollar un sitio, un sistema web, una tienda WooCommerce, una integración o sumar un desarrollador a tu equipo, contame brevemente qué necesitás.',
      copy: 'Copiar email',
      copied: 'Email copiado',
      cvs: [
        {
          label: 'CV en español (PDF)',
          href: '/cv-diego-gelvez-es.pdf',
        },
        {
          label: 'CV en inglés (PDF)',
          href: '/cv-diego-gelvez-en.pdf',
        },
      ],
      formTitle: 'Enviar un mensaje',
      formNote:
        'Contame el objetivo, el estado actual y si tenés un plazo estimado.',
      nameLabel: 'Nombre',
      namePh: 'Tu nombre',
      surnameLabel: 'Apellido',
      surnamePh: 'Tu apellido',
      emailLabel: 'Email',
      emailPh: 'nombre@empresa.com',
      phoneLabel: 'Teléfono (opcional)',
      typeLabel: 'Tipo de consulta (opcional)',
      typePlaceholder: 'Seleccioná una opción',
      msgLabel: 'Mensaje',
      submit: 'Enviar consulta',
      submitting: 'Enviando mensaje...',
      success:
        'Mensaje enviado. Gracias por escribir, te respondo a la brevedad en tu correo.',
      errName: 'Ingresá tu nombre.',
      errSurname: 'Ingresá tu apellido.',
      errEmail: 'Ingresá un correo electrónico válido.',
      errPhone:
        'Ingresá el teléfono en una sola línea, con hasta 80 caracteres.',
      errMsg: 'Contame brevemente tu consulta (al menos 15 caracteres).',
      errorIntro:
        'No se pudo enviar el formulario en este momento. Podés escribirme directo a',
      errorWhatsApp: 'o por',
      verificationError: 'No se pudo verificar el envío. Volvé a intentarlo.',
      privacyLead: 'Consultá el aviso de',
      privacyLabel: 'Privacidad',
      errorType: 'Seleccioná una opción disponible.',
      offline: 'Podés enviar tu consulta por correo.',
      copyError: 'Seleccioná la dirección para copiarla.',
    },
    footer: {
      loc: 'Córdoba, Argentina · Trabajo remoto',
      top: 'Volver arriba',
      credit: 'Desarrollado por devAcid',
    },
    path: '/',
    locale: 'es_AR',
    title: 'Diego Gelvez — Desarrollador Web · Sistemas, APIs y WordPress',
    description:
      'Desarrollador web en Córdoba, Argentina. Sitios, sistemas web, WordPress integral, WooCommerce e integraciones con APIs y CRM. Disponible para trabajo remoto.',
    newTab: '(abre en una pestaña nueva)',
    experience: {
      title: 'Experiencia profesional',
      sub: '2021 — actualidad',
      items: [
        {
          company: 'Grupo NODS',
          role: 'Web Developer',
          period: 'Ene 2022 — actualidad',
          desc: 'Colaboro con el equipo en el desarrollo de landing pages, sitios institucionales completos y tiendas WooCommerce para universidades de distintos países. También participo en la integración de APIs y servicios externos.',
          points: [
            'Temas de WordPress con bloques nativos de Gutenberg',
            'Uso frecuente de Astro para landing pages y Next.js para aplicaciones internas',
            'Integraciones con servicios como HubSpot y Doppler, y con otros CRM',
          ],
        },
        {
          company: 'Freelance',
          role: 'Web Developer',
          period: 'Ago 2021 — actualidad',
          desc: 'Desarrollo sistemas y aplicaciones web a medida para la gestión operativa, el reporte de errores y la elaboración de cotizaciones. Integro sitios y aplicaciones con APIs externas.',
          points: [
            'Sitios institucionales, sitios de una sola página y landing pages',
            'Tiendas online',
            'Soporte técnico y evolución de productos web',
          ],
        },
      ],
    },
    services: {
      title: 'Servicios y especialidades',
      sub: 'Qué puedo construir',
      intro:
        'Trabajo en proyectos cerrados, mantenimiento evolutivo o integrado a equipos de producto y agencias.',
      items: [
        {
          title: 'Sistemas y aplicaciones web',
          desc: 'Desarrollo de plataformas, herramientas internas y aplicaciones web con flujos claros, componentes reutilizables y lógica adaptada a la operación real.',
          tags: [
            'Plataformas LMS',
            'Herramientas internas',
            'Aplicaciones e interfaces interactivas',
          ],
        },
        {
          title: 'Sitios web y desarrollo frontend',
          desc: 'Sitios institucionales, landing pages e interfaces modernas con foco en velocidad de carga, HTML semántico, accesibilidad y buena lectura en mobile.',
          tags: [
            'Sitios institucionales',
            'Landing pages',
            'Frontend a medida',
          ],
        },
        {
          title: 'WordPress técnico y WooCommerce',
          desc: 'Implementaciones integrales sobre WordPress: temas personalizados y optimizados, arquitectura headless cuando el proyecto lo requiere, bloques nativos de Gutenberg, desarrollo de plugins y funcionalidades a medida, y tiendas WooCommerce pensadas para editar y escalar.',
          tags: [
            'WordPress headless y temas a medida',
            'WooCommerce (catálogo, checkout y pagos)',
            'Bloques nativos de Gutenberg',
          ],
        },
        {
          title: 'Integraciones, automatizaciones e IA',
          desc: 'Conexión entre sitios, sistemas y servicios externos mediante APIs y webhooks para automatizar procesos, sincronizar datos y sumar capacidades de IA dentro de una aplicación.',
          tags: [
            'REST APIs y webhooks',
            'Integraciones con CRM y formularios',
            'Integración de modelos y APIs de IA',
          ],
        },
        {
          title: 'Mantenimiento y evolución técnica',
          desc: 'Mantenimiento mensual de sitios, tiendas online y aplicaciones existentes. Corrijo fallos, incorporo nuevas funcionalidades y brindo soporte técnico continuo.',
          tags: [
            'Refactorización',
            'Rendimiento y accesibilidad',
            'SEO técnico',
          ],
        },
      ],
      ctaText: '¿Tenés un proyecto nuevo o un sistema para evolucionar?',
      ctaLink: 'Hablemos',
    },
    workflow: {
      title: 'Metodología e IA',
      sub: 'Criterio técnico en cada etapa',
      lead: 'Uso inteligencia artificial para acelerar análisis, implementación y pruebas.',
      p: 'Integro asistentes de programación, distintos modelos y flujos con agentes según el problema, la complejidad y los recursos del proyecto. La arquitectura, la seguridad y la calidad final siempre pasan por validación humana.',
      distTitle: 'Dos capacidades distintas:',
      distBody:
        ' desarrollo asistido por IA para mejorar la velocidad y precisión del proceso, e integración de modelos y APIs de IA para construir funcionalidades dentro de un sistema o sitio web.',
      steps: [
        {
          title: 'Análisis',
          description:
            'Relevo el objetivo de negocio, el contexto técnico y las restricciones antes de definir arquitectura o herramientas.',
        },
        {
          title: 'Planificación',
          description:
            'Divido el trabajo en entregas claras y defino qué conviene resolver a medida, qué integrar y dónde suma asistencia con IA.',
        },
        {
          title: 'Desarrollo',
          description:
            'Implemento con código limpio, semántico y mantenible, apoyándome en automatización para iterar rápido sin perder control.',
        },
        {
          title: 'Validación',
          description:
            'Verifico comportamiento real, accesibilidad, rendimiento y responsive en escritorio y mobile antes de publicar.',
        },
      ],
    },
    technology: {
      title: 'Tecnologías',
      label: 'Cinta de tecnologías',
      previous: 'Tecnología anterior',
      next: 'Tecnología siguiente',
      motionLabel: 'Pausar el movimiento de la cinta',
      helpLabel: 'Ayuda sobre el movimiento de la cinta',
      pausedState: 'En pausa',
      playingHint: 'Pulsá la cinta para pausar',
      pausedHint: 'En pausa. Pulsá la cinta para reanudar',
    },
    education: {
      title: 'Formación',
      sub: 'Base y actualización',
      items: [] as EducationEntry[],
    },
  },
  en: {
    htmlLang: 'en',
    skip: 'Skip to content',
    brandAria: 'Diego Gelvez, home',
    navAria: 'Main navigation',
    langAria: 'Change language',
    moreLabel: 'More',
    moreAria: 'More sections',
    anchors: {
      about: 'about',
      contact: 'contact',
      experience: 'experience',
      services: 'services',
      workflow: 'workflow',
      technology: 'tech',
      education: 'education',
      hero: 'top',
    },
    nav: [
      {
        key: 'hero',
        label: 'Home',
        primary: true,
      },
      {
        key: 'about',
        label: 'About',
        primary: false,
      },
      {
        key: 'experience',
        label: 'Experience',
        primary: true,
      },
      {
        key: 'services',
        label: 'Services',
        primary: true,
      },
      {
        key: 'workflow',
        label: 'Workflow',
        primary: false,
      },
      {
        key: 'technology',
        label: 'Tech Stack',
        primary: false,
      },
      {
        key: 'education',
        label: 'Education',
        primary: false,
        optional: true,
      },
      {
        key: 'contact',
        label: 'Contact',
        primary: true,
      },
    ],
    hero: {
      status: 'Córdoba, Argentina · Remote',
      h1a: 'Web Developer',
      h1b: 'Websites, web apps & integrations',
      subtitle:
        'I build websites, custom web applications, and API or CRM integrations. I combine frontend, backend, and technical WordPress development with AI-assisted workflows to deliver clean, maintainable software.',
      ctaPrimary: 'Get in touch',
      ctaSecondary: 'Download CV',
      ctaSecondaryHref: '/cv-diego-gelvez-en.pdf',
      micro:
        'Available for freelance projects, ongoing product improvements, and remote team collaboration.',
      snapshot: [
        {
          label: 'Experience',
          value: 'Since 2021',
        },
        {
          label: 'Focus',
          value: 'Web systems, APIs & technical WordPress',
        },
      ],
    },
    about: {
      title: 'About',
      sub: 'Professional profile',
      lead: 'I am Diego Gelvez, a web developer based in Córdoba, Argentina. I work remotely with clients and digital teams to build websites, custom web systems, e-commerce stores, and third-party integrations.',
      p1: 'Since 2021, I have worked on institutional websites, e-commerce platforms, LMS learning platforms, internal tools, and custom web applications. My focus is solving real business problems with clean architecture, thoughtful user experience, and code built to last.',
      p2: 'I stay involved from technical discovery to launch and ongoing maintenance. I build both custom web applications and end-to-end WordPress solutions —from optimized custom themes and reusable blocks to headless setups— connecting forms, CRMs, webhooks, and external APIs while keeping performance, accessibility, and technical SEO in check.',
    },
    contact: {
      status: 'Available to talk',
      title: "Let's work together",
      intro:
        'If you need a website, a custom web system, a WooCommerce store, an API integration, or a developer to join your team, send a short note with what you are looking to build.',
      copy: 'Copy email',
      copied: 'Email copied',
      cvs: [
        {
          label: 'CV in English (PDF)',
          href: '/cv-diego-gelvez-en.pdf',
        },
        {
          label: 'CV in Spanish (PDF)',
          href: '/cv-diego-gelvez-es.pdf',
        },
      ],
      formTitle: 'Send a message',
      formNote: 'Share your goal, current setup, and approximate timeline.',
      nameLabel: 'First name',
      namePh: 'Your first name',
      surnameLabel: 'Last name',
      surnamePh: 'Your last name',
      emailLabel: 'Email',
      emailPh: 'name@company.com',
      phoneLabel: 'Phone (optional)',
      typeLabel: 'Inquiry type (optional)',
      typePlaceholder: 'Select an option',
      msgLabel: 'Message',
      submit: 'Send message',
      submitting: 'Sending message...',
      success:
        'Message sent. Thanks for reaching out. I will get back to you by email soon.',
      errName: 'Please enter your first name.',
      errSurname: 'Please enter your last name.',
      errEmail: 'Please enter a valid email address.',
      errPhone: 'Enter your phone number on one line, up to 80 characters.',
      errMsg:
        'Please include a brief description of your inquiry (at least 15 characters).',
      errorIntro:
        'The form could not be sent right now. You can email me directly at',
      errorWhatsApp: 'or message me on',
      verificationError:
        'We could not verify your submission. Please try again.',
      privacyLead: 'Read the',
      privacyLabel: 'Privacy notice',
      errorType: 'Please select an available option.',
      offline: 'You can send your inquiry by email.',
      copyError: 'Select the email address to copy it.',
    },
    footer: {
      loc: 'Córdoba, Argentina · Remote work',
      top: 'Back to top',
      credit: 'Developed by devAcid',
    },
    path: '/en/',
    locale: 'en_US',
    title: 'Diego Gelvez — Web Developer · Systems, APIs & WordPress',
    description:
      'Web developer from Córdoba, Argentina. Custom websites, web systems, headless & custom WordPress, WooCommerce, and API/CRM integrations. Remote worldwide.',
    newTab: '(opens in a new tab)',
    experience: {
      title: 'Work Experience',
      sub: '2021 — present',
      items: [
        {
          company: 'Grupo NODS',
          role: 'Web Developer',
          period: 'Jan 2022 — Present',
          desc: 'I work with the team to build landing pages, full institutional websites, and WooCommerce stores for universities in several countries. I also contribute to integrations with APIs and external services.',
          points: [
            'WordPress themes built with native Gutenberg blocks',
            'Frequent use of Astro for landing pages and Next.js for internal applications',
            'Integrations with services such as HubSpot and Doppler, as well as other CRM platforms',
          ],
        },
        {
          company: 'Freelance',
          role: 'Web Developer',
          period: 'Aug 2021 — Present',
          desc: 'I build custom web systems and applications for operations management, bug reporting, and quote preparation. I connect websites and applications to external APIs.',
          points: [
            'Institutional websites, single-page sites, and landing pages',
            'Online stores',
            'Technical support and ongoing development of web products',
          ],
        },
      ],
    },
    services: {
      title: 'Services & Specialties',
      sub: 'What I can build',
      intro:
        'Available for scoped freelance projects, ongoing maintenance, or embedded collaboration with product teams and agencies.',
      items: [
        {
          title: 'Web Systems & Applications',
          desc: 'Platforms, internal tools, and custom web applications with clear user flows, reusable components, and business logic tailored to daily operations.',
          tags: [
            'LMS platforms',
            'Internal tools',
            'Interactive web applications',
          ],
        },
        {
          title: 'Websites & Frontend Development',
          desc: 'Corporate websites, landing pages, and responsive interfaces built with semantic HTML, strong performance, accessibility, and solid mobile execution.',
          tags: ['Institutional websites', 'Landing pages', 'Custom frontend'],
        },
        {
          title: 'Technical WordPress & WooCommerce',
          desc: 'End-to-end WordPress engineering: custom optimized themes, headless CMS architectures when the project calls for it, native Gutenberg blocks, custom WordPress plugins and functionality, and scalable WooCommerce stores.',
          tags: [
            'Headless WordPress & custom themes',
            'WooCommerce (catalog, checkout & payments)',
            'Native Gutenberg blocks',
          ],
        },
        {
          title: 'Integrations, Automations & AI',
          desc: 'Connecting websites, systems, and external platforms through APIs and webhooks to automate workflows, sync data, and embed AI capabilities inside applications.',
          tags: [
            'REST APIs & webhooks',
            'CRM and form integrations',
            'AI models & API integrations',
          ],
        },
        {
          title: 'Maintenance & Technical Evolution',
          desc: 'Monthly maintenance for existing websites, online stores, and applications. I fix bugs, add features, and provide ongoing technical support.',
          tags: [
            'Refactoring',
            'Performance and accessibility',
            'Technical SEO',
          ],
        },
      ],
      ctaText: 'Have a new project or an existing system to improve?',
      ctaLink: "Let's talk",
    },
    workflow: {
      title: 'AI & Workflow',
      sub: 'Engineering judgment at every step',
      lead: 'I use AI to speed up discovery, implementation, and testing.',
      p: 'I work with coding assistants, multiple models, and agent workflows based on the problem, complexity, and project constraints. Architecture, security, and final quality always go through human review.',
      distTitle: 'Two distinct capabilities:',
      distBody:
        ' AI-assisted development to improve engineering speed and consistency, and integrating AI models and APIs to build features directly inside an application or website.',
      steps: [
        {
          title: 'Discovery',
          description:
            'Understand the business goal, technical context, and constraints before choosing architecture or tools.',
        },
        {
          title: 'Planning',
          description:
            'Break work into clear milestones and decide what to build custom, what to integrate, and where AI adds value.',
        },
        {
          title: 'Development',
          description:
            'Write clean, semantic, maintainable code, using automation to iterate quickly without giving up control.',
        },
        {
          title: 'Validation',
          description:
            'Verify real behavior, accessibility, performance, and responsive layouts across desktop and mobile before shipping.',
        },
      ],
    },
    technology: {
      title: 'Tech Stack',
      label: 'Technology strip',
      previous: 'Previous technology',
      next: 'Next technology',
      motionLabel: 'Pause the technology strip',
      helpLabel: 'Help with the technology strip motion',
      pausedState: 'Paused',
      playingHint: 'Press the strip to pause',
      pausedHint: 'Paused. Press the strip to resume',
    },
    education: {
      title: 'Education',
      sub: 'Foundations & ongoing learning',
      items: [] as EducationEntry[],
    },
  },
};

export type Portfolio = (typeof portfolio)[Language];
