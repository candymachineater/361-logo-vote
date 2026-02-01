import { kv } from "@vercel/kv";
import { Logo, Vote } from "./types";

const LOGO_PREFIX = "logos:";
const VOTE_PREFIX = "votes:";
const LOGO_INDEX_KEY = "logo_ids";
const VOTE_INDEX_KEY = "vote_ids";

export async function getAllLogos(): Promise<Logo[]> {
  const ids: string[] = (await kv.smembers(LOGO_INDEX_KEY)) || [];
  if (ids.length === 0) return [];
  const logos = await Promise.all(
    ids.map((id) => kv.get<Logo>(`${LOGO_PREFIX}${id}`))
  );
  return logos
    .filter((l): l is Logo => l !== null)
    .sort((a, b) => a.order - b.order);
}

export async function getLogo(id: string): Promise<Logo | null> {
  return kv.get<Logo>(`${LOGO_PREFIX}${id}`);
}

export async function saveLogo(logo: Logo): Promise<void> {
  await kv.set(`${LOGO_PREFIX}${logo.id}`, logo);
  await kv.sadd(LOGO_INDEX_KEY, logo.id);
}

export async function deleteLogo(id: string): Promise<void> {
  await kv.del(`${LOGO_PREFIX}${id}`);
  await kv.srem(LOGO_INDEX_KEY, id);
}

export async function reorderLogos(orderedIds: string[]): Promise<void> {
  await Promise.all(
    orderedIds.map(async (id, index) => {
      const logo = await kv.get<Logo>(`${LOGO_PREFIX}${id}`);
      if (logo) {
        await kv.set(`${LOGO_PREFIX}${id}`, { ...logo, order: index });
      }
    })
  );
}

export async function saveVote(vote: Vote): Promise<void> {
  await kv.set(`${VOTE_PREFIX}${vote.id}`, vote);
  await kv.sadd(VOTE_INDEX_KEY, vote.id);
}

export async function getAllVotes(): Promise<Vote[]> {
  const ids: string[] = (await kv.smembers(VOTE_INDEX_KEY)) || [];
  if (ids.length === 0) return [];
  const votes = await Promise.all(
    ids.map((id) => kv.get<Vote>(`${VOTE_PREFIX}${id}`))
  );
  return votes.filter((v): v is Vote => v !== null);
}
