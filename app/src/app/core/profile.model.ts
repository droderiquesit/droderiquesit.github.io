/** Shape of public/profile.json. Every field is optional on purpose: a missing
 *  field hides its section instead of breaking the page. */
export interface Link { label: string; href?: string; requires?: keyof Links; primary?: boolean }
export interface Links { linkedin?: string; github?: string; medium?: string; email?: string; calendar?: string; resumePdf?: string }
export interface Highlight { value: number; prefix?: string; suffix?: string; label: string }
export interface Job { company: string; title: string; location?: string; start?: string; end?: string; summary?: string; bullets?: string[]; tags?: string[] }
export interface Project { name: string; kind?: string; featured?: boolean; summary: string; outcome?: string; facts?: string[]; stack?: string[]; url?: string }
export interface AiSkill { name: string; level?: number; note?: string }
export interface SkillGroup { group: string; items: string[] }
export interface Certification { name: string; issuer?: string; year?: string; url?: string }
export interface Education { school: string; degree?: string; field?: string; year?: string }
export interface Principle { title: string; text: string }
export interface Article { title: string; url: string; date?: string; summary?: string; image?: string; tags?: string[] }

export interface Profile {
  name: string;
  headline?: string;
  tagline?: string;
  location?: string;
  summary?: string;
  about?: string[];
  openTo?: string[];
  links?: Links;
  analytics?: { goatcounter?: string };
  ai?: { apiBase?: string; assistantName?: string; suggested?: string[] };
  highlights?: Highlight[];
  actions?: Link[];
  experience?: Job[];
  projects?: Project[];
  aiSkills?: AiSkill[];
  skills?: SkillGroup[];
  certifications?: Certification[];
  education?: Education[];
  principles?: Principle[];
  interests?: Principle[];
  articles?: { mediumHandle?: string; fallback?: Article[]; covers?: Record<string, string> };
}
