export interface Logo {
  id: string;
  name: string;
  blobUrl: string;
  uploadedAt: string;
  order: number;
}

export interface Vote {
  id: string;
  rankings: [string, string, string];
  votedAt: string;
}

export interface LogoResult {
  logo: Logo;
  points: number;
  firstPlace: number;
  secondPlace: number;
  thirdPlace: number;
}
