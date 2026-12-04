import { describe, expect, it } from "vitest";
import { HASSANIYA_GAP } from "../i18n/line.ts";
import { fictionLabel } from "../knowledge/epistemic.ts";
import { getKnowledgeEntry, searchKnowledge } from "../knowledge/search.ts";
import { shouldRetrieveSemantically } from "../ml/retrieve.ts";
import { generation1 } from "./generation1.ts";
import { generation2 } from "./generation2.ts";
import { generation3 } from "./generation3.ts";
import { generation4 } from "./generation4.ts";
import { generation5 } from "./generation5.ts";
import type { EngineRequest } from "./types.ts";

const mould = "the mould that killed nearby bacteria in a hospital dish";
const penicillin = getKnowledgeEntry("penicillin")!;
const iphone = getKnowledgeEntry("H05")!;
const fictional = getKnowledgeEntry("F01")!;

function request(message: string, extra: Partial<EngineRequest> = {}): EngineRequest {
  return { message, locale: "en", recentMessages: [], ...extra };
}

describe("semantic retrieval stays behind the existing engines", () => {
  it("asks the worker only after G3–G5 lexical search misses", () => {
    expect(searchKnowledge(mould)).toEqual([]);
    expect(searchKnowledge("quantum blockchain")).toEqual([]);
    expect(shouldRetrieveSemantically(1, mould)).toBe(false);
    expect(shouldRetrieveSemantically(2, mould)).toBe(false);
    expect(shouldRetrieveSemantically(3, mould)).toBe(true);
    expect(shouldRetrieveSemantically(5, "What is ELIZA?")).toBe(false);
    expect(
      shouldRetrieveSemantically(3, "tell me more", [
        { role: "assistant", text: "stored", knowledgeEntryIds: ["eliza"] },
      ]),
    ).toBe(false);
    expect(shouldRetrieveSemantically(4, "help")).toBe(false);
    expect(shouldRetrieveSemantically(4, "who are you")).toBe(false);
    expect(shouldRetrieveSemantically(3, "plan a museum tour")).toBe(true);
  });

  it("leaves generations 1 and 2 unchanged when a semantic hit is supplied", () => {
    const hit = [{ entry: penicillin, score: 0.9 }];
    expect(generation1.respond(request("hello", { semanticHits: hit }))).toEqual(generation1.respond(request("hello")));
    expect(generation2.respond(request(mould, { semanticHits: hit }))).toEqual(generation2.respond(request(mould)));
  });

  it("cites a semantic hit in G3 and keeps the miss path when none is supplied", () => {
    const missed = generation3.respond(request(mould));
    expect(missed.coverage).toBe("not_found");
    expect(missed.knowledgeEntryIds).toEqual([]);

    const cited = generation3.respond(request(mould, { semanticHits: [{ entry: penicillin, score: 0.852 }] }));
    expect(cited.coverage).toBe("grounded");
    expect(cited.knowledgeEntryIds).toEqual(["penicillin"]);
    expect(cited.text).toContain(penicillin.summary);
    expect(cited.text).toContain("Source:");

    const story = generation3.respond(
      request("a submerged hall of servers", { semanticHits: [{ entry: fictional, score: 0.9 }] }),
    );
    expect(story.text).toContain(fictionLabel("en"));
    expect(story.knowledgeEntryIds).toEqual(["F01"]);

    const hassaniya = generation3.respond(
      request("zzzz", {
        locale: "mey",
        semanticHits: [{ entry: iphone, score: 0.9 }],
      }),
    );
    expect(hassaniya.text).toContain(HASSANIYA_GAP);
    expect(hassaniya.text).toContain(iphone.summary);
  });

  it("does not let a semantic neighbor replace help, follow-ups, or a lexical hit", () => {
    const neighbor = [{ entry: penicillin, score: 0.99 }];
    const help = generation3.respond(request("help", { semanticHits: neighbor }));
    expect(help.knowledgeEntryIds).toEqual([]);
    expect(help.text).not.toContain(penicillin.summary);

    const follow = generation3.respond(
      request("tell me more", {
        semanticHits: neighbor,
        recentMessages: [{ role: "assistant", text: "stored", knowledgeEntryIds: ["eliza"] }],
      }),
    );
    expect(follow.knowledgeEntryIds).toEqual(["eliza"]);
    expect(follow.text).not.toContain(penicillin.summary);

    const named = generation3.respond(request("What is ELIZA?", { semanticHits: neighbor }));
    expect(named.knowledgeEntryIds).toEqual(["eliza"]);
  });

  it("uses a semantic anchor in G4 and G5 and still refuses an unmatched question", () => {
    const tour = generation4.respond(request("plan a museum tour"));
    expect(tour.coverage).toBe("grounded");
    expect(tour.text).toContain("fixed default museum path");

    const planned = generation4.respond(request(mould, { semanticHits: [{ entry: penicillin, score: 0.852 }] }));
    expect(planned.knowledgeEntryIds).toContain("penicillin");
    expect(planned.text).toContain(penicillin.title);

    const open = generation5.respond(request("quantum blockchain"));
    expect(open.coverage).toBe("not_found");
    expect(open.text).toContain("will not invent a future");

    const scene = generation5.respond(
      request("a submerged hall of servers", { semanticHits: [{ entry: fictional, score: 0.9 }] }),
    );
    expect(scene.knowledgeEntryIds).toContain("F01");
    expect(scene.text).toContain(fictionLabel("en"));
  });
});
