import * as si from 'simple-icons';
import { Cloud, FlaskConical, PenTool, Bot, Sparkles, Code2, Layers, Smartphone, Server, Boxes, Accessibility, Workflow, ShoppingCart, Building2, Trophy, Users, Briefcase, Mail } from 'lucide-react';

// Skill name (lower case) -> Simple Icons brand logo
const BRANDS = {
  php: si.siPhp, laravel: si.siLaravel, 'laravel 12': si.siLaravel, 'laravel ai sdk': si.siLaravel, 'vue.js': si.siVuedotjs,
  javascript: si.siJavascript, 'tailwind css': si.siTailwindcss, graphql: si.siGraphql, lighthouse: si.siGraphql,
  mysql: si.siMysql, postgresql: si.siPostgresql, sql: si.siSqlite, docker: si.siDocker, git: si.siGit, github: si.siGithub,
  gitlab: si.siGitlab, linux: si.siLinux, swagger: si.siSwagger, postman: si.siPostman, figma: si.siFigma,
  'claude ai': si.siClaude, 'claude agents & skills': si.siClaude, 'github copilot': si.siGithubcopilot, html5: si.siHtml5,
  css3: si.siCss, filament: si.siFilament, pwa: si.siPwa, 'ci/cd': si.siGithubactions, blade: si.siLaravel,
  stripe: si.siStripe, anthropic: si.siAnthropic, x: si.siX,
};

// Fallback line icons for skills with no brand logo
const FALLBACK = {
  'gen ai': Sparkles, 'generative ai': Sparkles, aws: Cloud, playwright: FlaskConical, 'adobe xd': PenTool, 'openai codex': Bot, aeo: Sparkles, 'ai integrations': Bot,
  'rest api': Code2, 'multi-tenant saas': Layers, 'multi-seller marketplace': ShoppingCart, 'modular packages': Boxes,
  'design systems': Workflow, 'responsive design': Smartphone, 'wcag 2.1/2.2': Accessibility, aria: Accessibility,
};

// Lighten logos that would be invisible on the dark background
function visible(hex) {
  const n = parseInt(hex, 16);
  const lum = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum < 70 ? '#e5e7eb' : `#${hex}`;
}

export function TechIcon({ name, size = 16 }) {
  const key = String(name).toLowerCase();
  const brand = BRANDS[key];
  if (brand) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill={visible(brand.hex)} aria-hidden="true" className="ti">
        <path d={brand.path} />
      </svg>
    );
  }
  const Line = FALLBACK[key] || Server;
  return <Line size={size} className="ti" color="#c4b5fd" aria-hidden="true" />;
}

const LINKEDIN = 'M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z';

const SOCIAL = { github: si.siGithub.path, x: si.siX.path, twitter: si.siX.path, whatsapp: si.siWhatsapp.path, linkedin: LINKEDIN, instagram: si.siInstagram?.path };

export function SocialIcon({ name, size = 20 }) {
  const path = SOCIAL[String(name).toLowerCase()];
  if (!path) return <Mail size={size} aria-hidden="true" />;
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={path} /></svg>;
}

const PROJECT_ICONS = { cart: ShoppingCart, erp: Building2, award: Trophy, crm: Users };

export function ProjectIcon({ name, size = 44 }) {
  const Icon = PROJECT_ICONS[name] || Briefcase;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}
