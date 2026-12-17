export interface Course {
  code: string;
  name: string;
  credits: number | null;
  term: number;
  prereqs: string[];
  flag: string | null;
  /** derivada en el cliente a partir del prefijo del código */
  area?: string;
}

export interface Pensum {
  career: string;
  university: string;
  plan: string;
  note: string;
  courses: Course[];
}

export interface TermStat {
  term: number;
  courses: number;
  credits: number;
}

export interface AreaStat {
  area: string;
  courses: number;
  credits: number;
}
