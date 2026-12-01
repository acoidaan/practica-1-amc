import { defineConfig } from 'vitepress';

export default defineConfig({
  lang: 'es-ES',
  title: 'Prácticas AMC',
  description:
    'Memoria, guías de uso y referencia técnica de las prácticas de Algorítmica y Modelos de Computación.',
  base: '/documentacion/',
  outDir: '../public/documentacion',
  lastUpdated: true,
  markdown: {
    lineNumbers: true,
    math: true,
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 1024,
    },
  },
  head: [
    ['meta', { name: 'theme-color', content: '#f5f5f7' }],
    ['meta', { name: 'color-scheme', content: 'light dark' }],
  ],
  themeConfig: {
    siteTitle: 'AMC · Prácticas',
    nav: [
      {
        text: '← Abrir el portal',
        link: 'https://practica-1-amc.vercel.app/',
        target: '_self',
      },
      {
        text: 'Práctica 1',
        items: [
          { text: 'Aplicación', link: 'https://practica-1-amc.vercel.app/practica-1' },
          { text: 'Memoria', link: '/memoria' },
          { text: 'Guía de uso', link: '/guia-uso' },
        ],
      },
      {
        text: 'Práctica 2',
        items: [
          { text: 'Simulador', link: 'https://practica-1-amc.vercel.app/practica-2' },
          { text: 'Memoria técnica', link: '/practica-2/memoria' },
          { text: 'Guía de uso', link: '/practica-2/guia-uso' },
          { text: 'Formato de ficheros', link: '/practica-2/formato' },
          { text: 'Corpus de pruebas', link: '/practica-2/corpus' },
          { text: 'Descargar memoria PDF', link: '/downloads/memoria-practica-2-amc.pdf' },
        ],
      },
      {
        text: 'API TypeScript',
        link: 'https://practica-1-amc.vercel.app/documentacion/api/',
      },
    ],
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/acoidaan/practica-1-amc',
        ariaLabel: 'Repositorio de las prácticas en GitHub',
      },
    ],
    sidebar: [
      {
        text: 'Portal',
        items: [{ text: 'Inicio', link: '/' }],
      },
      {
        text: 'Práctica 1 · Par más cercano',
        collapsed: true,
        items: [
          { text: 'Memoria académica', link: '/memoria' },
          { text: 'Guía de uso', link: '/guia-uso' },
        ],
      },
      {
        text: 'Práctica 2 · AFD y AFND',
        items: [
          { text: 'Memoria técnica', link: '/practica-2/memoria' },
          { text: 'Guía de uso', link: '/practica-2/guia-uso' },
          { text: 'Formato de ficheros', link: '/practica-2/formato' },
          { text: 'Corpus de pruebas', link: '/practica-2/corpus' },
          { text: 'Memoria PDF', link: '/downloads/memoria-practica-2-amc.pdf' },
        ],
      },
      {
        text: 'Referencia',
        items: [
          {
            text: 'API TypeScript',
            link: 'https://practica-1-amc.vercel.app/documentacion/api/',
          },
        ],
      },
    ],
    search: {
      provider: 'local',
    },
    outline: {
      level: [2, 3],
      label: 'En esta página',
    },
    docFooter: {
      prev: 'Anterior',
      next: 'Siguiente',
    },
    lastUpdated: {
      text: 'Última actualización',
      formatOptions: {
        dateStyle: 'long',
        timeStyle: 'short',
      },
    },
    returnToTopLabel: 'Volver arriba',
    sidebarMenuLabel: 'Menú',
    darkModeSwitchLabel: 'Tema',
    lightModeSwitchTitle: 'Usar tema claro',
    darkModeSwitchTitle: 'Usar tema oscuro',
  },
});
