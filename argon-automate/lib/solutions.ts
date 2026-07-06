export type Solution = {
  id: string;
  n: string;
  title: string;
  desc: string;
};

// Single source of truth for the solutions — used by the Soluciones section
// and the navbar "Soluciones" dropdown.
export const SOLUTIONS: Solution[] = [
  {
    id: "crm",
    n: "01",
    title: "CRMs personalizados",
    desc: "Organiza clientes, seguimientos, ventas y equipos.",
  },
  {
    id: "embudos",
    n: "02",
    title: "Embudos de venta",
    desc: "Conectamos anuncios, landing pages, formularios, WhatsApp, CRM y seguimiento para que los prospectos no se pierdan.",
  },
  {
    id: "automatizaciones",
    n: "03",
    title: "Automatizaciones inteligentes",
    desc: "Responde, clasifica, asigna y da seguimiento sin depender de tareas manuales.",
  },
  {
    id: "apps",
    n: "04",
    title: "Aplicaciones internas",
    desc: "Herramientas para controlar operaciones, gastos, tickets, pedidos, equipos y procesos.",
  },
  {
    id: "landing",
    n: "05",
    title: "Landing pages de alto impacto",
    desc: "Páginas pensadas para convertir visitas en oportunidades reales.",
  },
];
