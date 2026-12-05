import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const GET: APIRoute = async () => {
  const entries = await getCollection("quiz");
  const questions = entries.flatMap(entry=>entry.data.items).filter(quiz=>quiz.variant_of);
  return new Response(JSON.stringify(questions),{headers:{"Content-Type":"application/json; charset=utf-8"}});
};
