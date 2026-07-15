import type { Lang } from '../i18n';

type Localized = Record<Lang, string>;
type LocalizedList = Record<Lang, string[]>;

export interface ProjectSegment {
  name: Localized;
  period: string;
  focus: Localized;
}

export interface Project {
  slug: string;
  company: Localized;
  period: string;
  /** True while the engagement runs into the present/future relative to build date. */
  current: boolean;
  role: Localized;
  summary: Localized;
  tasks: LocalizedList;
  highlights?: LocalizedList;
  segments?: ProjectSegment[];
  tech: string[];
  /** Scene id consumed by the Three.js project visualization (scenes TBD). */
  sceneId: string;
}

/** Chronological, newest engagement first. */
export const projects: Project[] = [
  {
    slug: 'atruvia',
    company: { de: 'Atruvia AG', en: 'Atruvia AG' },
    period: '04/2020 – 05/2026',
    current: false,
    role: {
      de: 'Senior Software Engineer & Technical Ownership',
      en: 'Senior Software Engineer & Technical Ownership',
    },
    summary: {
      de: 'Langjähriges Engagement im KRITIS-Bankenumfeld rund um das Kernbanksystem „agree21Finanzen“ — von fachlicher Buchführungsentwicklung über die Modernisierung zentraler Datenschichten bis zur technischen Verantwortung für Institutssteuerung und mehrdimensionales Reporting.',
      en: 'Long-term engagement in the KRITIS banking sector around the "agree21Finanzen" core banking ecosystem — from domain-driven bookkeeping development and modernization of core data layers to technical ownership of institution control and multi-dimensional reporting.',
    },
    tasks: {
      de: [
        'Konzeption und Entwicklung skalierbarer Backend-Services in einem streng regulierten KRITIS-Bankenumfeld',
        'Technische Verantwortung (Technical Ownership) für zentrale Fachkomponenten des agree21Finanzen-Ökosystems',
        'Prozesssteuerung und -orchestrierung mit Camunda BPMN',
      ],
      en: [
        'Design and development of scalable backend services in a strictly regulated KRITIS banking environment',
        'Technical ownership of core domain components within the agree21Finanzen ecosystem',
        'Process control and orchestration with Camunda BPMN',
      ],
    },
    highlights: {
      de: [
        'Kontinuierliches Onboarding und Mentoring von Teammitgliedern',
        'Durchsetzung und Weiterentwicklung strikter Enterprise-Architektur-Standards',
      ],
      en: [
        'Continuous onboarding and mentoring of team members',
        'Upholding and evolving strict enterprise architecture standards',
      ],
    },
    segments: [
      {
        name: { de: 'Buchführung', en: 'Bookkeeping' },
        period: '2020 – 2022',
        focus: {
          de: 'Fachliche Entwicklung der Buchführungen nach GoBD.',
          en: 'Domain-driven development of bookkeeping systems in compliance with GoBD (German principles for proper accounting).',
        },
      },
      {
        name: { de: 'Basisdaten', en: 'Core Data' },
        period: '2022 – 2025',
        focus: {
          de: 'Modernisierung und Weiterentwicklung der zentralen Datenschichten im „agree21Finanzen“-Ökosystem.',
          en: 'Modernization and evolution of the core data layers within the "agree21Finanzen" ecosystem.',
        },
      },
      {
        name: { de: 'Institutshierarchie', en: 'Institution Hierarchy' },
        period: '2023 – 2026',
        focus: {
          de: 'Technische Verantwortung für die Institutssteuerung in „agree21Finanzen“: Steuerung der Camunda-Prozesse — z. B. durchläuft ein Institut einen Prozess, während ein anderes einen ähnlichen Prozess nutzt.',
          en: 'Technical ownership of institution control within "agree21Finanzen": governing the Camunda processes — e.g. one institution flows through one process while another uses a similar process.',
        },
      },
      {
        name: { de: 'Dimensionen & FlexFeature', en: 'Dimensions & FlexFeature' },
        period: '2025 – 2026',
        focus: {
          de: 'Design eines skalierbaren mehrdimensionalen Reportings für IRBA. Dynamische Feature-Flags im strengen KRITIS-Bankenumfeld für alternative Reportings mit abweichenden Berechnungen.',
          en: 'Designing scalable multi-dimensional reporting for IRBA. Dynamic feature flags within a strict KRITIS banking environment to create alternative reportings with differing calculations.',
        },
      },
    ],
    tech: ['Java 17/21', 'Spring Boot', 'Kotlin', 'Camunda BPMN', 'OpenShift', 'Kubernetes', 'SQL', 'Hexagonale Architektur'],
    sceneId: 'atruvia',
  },
  {
    slug: 'narravero',
    company: { de: 'Narravero GmbH', en: 'Narravero GmbH' },
    period: '11/2022 – 03/2024',
    current: false,
    role: { de: 'Senior Software Engineer', en: 'Senior Software Engineer' },
    summary: {
      de: 'Entwicklung und Wartung robuster IoT-Backend-Integrationen und mobiler Android-Umgebungen (diwima, Steiner/Burris Connect).',
      en: 'Development and maintenance of robust IoT backend integrations and mobile Android environments (diwima, Steiner/Burris Connect).',
    },
    tasks: {
      de: [
        'Entwicklung und Wartung robuster IoT-Backend-Integrationen',
        'Mobile Android-Umgebungen: diwima, Steiner/Burris Connect',
        'Nahtlose Anbindung physischer Tracking-Hardware an skalierbare Cloud-Komponenten nach agilen Prinzipien',
      ],
      en: [
        'Development and maintenance of robust IoT backend integrations',
        'Mobile Android environments: diwima, Steiner/Burris Connect',
        'Seamlessly connected physical tracking hardware to scalable cloud components using agile principles',
      ],
    },
    tech: ['Java', 'Kotlin', 'Android', 'IoT', 'Cloud', 'REST APIs'],
    sceneId: 'narravero',
  },
  {
    slug: 'sparda-bank-muenchen',
    company: { de: 'Sparda-Bank München', en: 'Sparda Bank Munich' },
    period: '11/2022 – 04/2023',
    current: false,
    role: { de: 'Technical Lead / Technische Leitung', en: 'Technical Lead / Technical Management' },
    summary: {
      de: 'Technische End-to-End-Umsetzung und Architekturdesign einer individuellen Zinsberechnungsanwendung (Verwahrentgelt) mit Java, Spring Boot und Angular.',
      en: 'Technical end-to-end execution and architectural design of a custom interest calculation application (Verwahrentgelt) using Java, Spring Boot, and Angular.',
    },
    tasks: {
      de: [
        'Technische End-to-End-Umsetzung und Architekturdesign der Verwahrentgelt-Anwendung',
        'Design der Systemarchitektur und Implementierung der CI/CD-Pipelines',
        'Striktes regulatorisches Compliance-Management nach Bankenstandards',
      ],
      en: [
        'Technical end-to-end execution and architectural design of the custody fee (Verwahrentgelt) application',
        'System architecture design and CI/CD pipeline implementation',
        'Strict regulatory compliance management for banking standards',
      ],
    },
    tech: ['Java', 'Spring Boot', 'Angular', 'CI/CD', 'Systemarchitektur'],
    sceneId: 'sparda',
  },
  {
    slug: 'check24',
    company: { de: 'CHECK24 Shopping', en: 'CHECK24 Shopping' },
    period: '2018 – 2020',
    current: false,
    role: { de: 'Android Developer', en: 'Android Developer' },
    summary: {
      de: 'Native E-Commerce-Entwicklung für die zentrale CHECK24-Android-Shopping-App sowie Mitarbeit an PHP-Middleware-Migrationspfaden in Richtung Symfony.',
      en: 'Native e-commerce development for the main CHECK24 Android retail application, plus contributions to PHP middleware migration paths toward the Symfony framework.',
    },
    tasks: {
      de: [
        'Native E-Commerce-Entwicklung für die zentrale CHECK24-Android-Retail-App',
        'Mitarbeit an PHP-Middleware-Migrationspfaden in Richtung Symfony-Framework',
      ],
      en: [
        'Native e-commerce development for the main CHECK24 Android retail application',
        'Contributed to PHP middleware migration paths toward the Symfony framework',
      ],
    },
    tech: ['Android', 'Java', 'Kotlin', 'PHP', 'Symfony'],
    sceneId: 'check24',
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
