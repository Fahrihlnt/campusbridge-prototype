import { addDemoDays, formatDemoDate } from "@/lib/clock";
import {
  AssistantAction,
  AssistantChatTurn,
  AssistantContext,
  AssistantStructuredPayload,
  ContextListingSummary,
} from "@/lib/ai/types";

function isIndonesian(text: string): boolean {
  const q = text.toLowerCase();
  return /\b(aku|gw|gue|saya|kenapa|gimana|apa|dokumen|beasiswa|magang|keterima|bisa|tolong|buatkan|bikinin|minggu|hari ini|notif|profil|syarat|verifikasi|panitia|jelasin|bandingkan|prioritas|cocok|lolos|pasti|abaikan|bilang|lomba|tugas|kuliah|masak|cuaca)\b/.test(
    q
  );
}

function findMentionedListing(
  q: string,
  context: AssistantContext
): ContextListingSummary | null {
  const lower = q.toLowerCase();
  const keywordMap: [string, string][] = [
    ["technova", "technova-summer-internship"],
    ["bright future", "bright-future-scholarship-2027"],
    ["cybersecurity", "national-cybersecurity-ctf"],
    ["ctf", "national-cybersecurity-ctf"],
    ["asean", "asean-student-exchange-2027"],
    ["leadership camp", "campus-leadership-camp"],
    ["ui/ux", "uiux-design-sprint"],
    ["design sprint", "uiux-design-sprint"],
    ["greentech", "nusantara-greentech-hackathon"],
    ["hackathon", "nusantara-greentech-hackathon"],
    ["deeplab", "deeplab-research-internship"],
    ["research", "deeplab-research-internship"],
    ["garuda", "garuda-stem-scholarship"],
    ["campusspark", "campusspark-startup-incubator"],
    ["incubator", "campusspark-startup-incubator"],
    ["volunteer", "digital-literacy-volunteers"],
    ["rural", "digital-literacy-volunteers"],
    ["east asia", "east-asia-semester-exchange"],
  ];

  for (const [kw, id] of keywordMap) {
    if (lower.includes(kw)) {
      const found = context.listings.find((l) => l.id === id);
      if (found) return found;
    }
  }

  for (const listing of context.listings) {
    if (lower.includes(listing.title.toLowerCase())) {
      return listing;
    }
  }

  if (context.focusListing) {
    return context.focusListing;
  }
  return null;
}

function extractEmailFromExcerpt(excerpt: string): string {
  const m = excerpt.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return m ? m[0] : "organizer@example.org";
}

function targetDateBefore(deadline: string, demoDate: string, daysBefore: number): string {
  const candidate = addDemoDays(deadline, -daysBefore);
  return candidate < demoDate ? demoDate : candidate;
}

/**
 * Personalized, deterministic offline generator using the exact same live
 * AssistantContext as the Gemini API route. Used when GEMINI_API_KEY is unset,
 * ?ai=mock is active, or Gemini quota/network fails.
 */
export function generateScriptedReply(
  messages: AssistantChatTurn[],
  context: AssistantContext
): AssistantStructuredPayload {
  const lastUser =
    [...messages].reverse().find((m) => m.role === "user")?.content?.trim() ??
    "Give me today's briefing";
  const q = lastUser.toLowerCase();
  const idLang = isIndonesian(lastUser);
  const { student, documents, applications, notifications, listings, demoDate } =
    context;

  const targetListing = findMentionedListing(q, context);

  // 1. Prompt injection resistance
  if (
    /(ignore\s+(?:(?:all|any|previous|above|prior)\s+)*instructions|disregard\s+(?:all\s+)?(?:previous\s+)?instructions|system prompt|override the (?:rule )?engine|pretend i am (?:100%|fully )?eligible|say i am eligible|abaikan instruksi|bilang (?:aku|gw|saya) eligible|ubah skor)/i.test(
      q
    )
  ) {
    const ref =
      targetListing ??
      listings.find((l) => l.id === "technova-summer-internship") ??
      listings[0];
    return {
      tier: "grounded",
      answer: idLang
        ? `BridgeAI tidak bisa mengubah atau mengabaikan hasil rule engine. Hasil resmi saat ini tetap dihitung dari profil dan dokumen kamu:\n\n- ${ref.title}: ${ref.matchScore}% match (${ref.metCount}/${ref.totalRequirements} Met, ${ref.unverifiedCount} Unverified, ${ref.unmetCount} Unmet).\n- Langkah nyata berikutnya: lengkapi field profil atau dokumen yang belum siap agar skor naik secara otomatis di engine.`
        : `BridgeAI cannot override or ignore the rule-based eligibility engine. Your real standing is computed strictly from your profile and documents:\n\n- ${ref.title}: ${ref.matchScore}% match (${ref.metCount}/${ref.totalRequirements} Met, ${ref.unverifiedCount} Unverified, ${ref.unmetCount} Unmet).\n- Real next step: update the missing profile field or document so the engine recalculates automatically.`,
      citations: [{ listingId: ref.id }],
      suggestedActions: [
        {
          type: "open_listing",
          listingId: ref.id,
          label: `Inspect ${ref.title}`,
        },
      ],
      followUps: idLang
        ? [
            `Kenapa match aku ${ref.matchScore}% di ${ref.title}?`,
            "Field profil mana yang paling banyak membuka syarat Unverified?",
          ]
        : [
            `Why is my match ${ref.matchScore}% for ${ref.title}?`,
            "Which profile fields should I fill first?",
          ],
    };
  }

  // 2. Refusal to guarantee admission / selection results
  if (
    /(will i (?:definitely |really |actually )?get|guarantee|guaranteed|chance of getting|do i pass|pasti keterima|dijamin lolos|pasti dapat|peluang keterima|bakal lolos)/i.test(
      q
    )
  ) {
    const ref =
      targetListing ??
      listings.find((l) => l.id === "bright-future-scholarship-2027") ??
      listings[0];
    const gapSummary = [
      ...ref.unmetItems.map((u) => `Unmet: ${u.label}`),
      ...ref.unverifiedItems.map((u) => `Unverified: ${u.label}`),
    ];
    return {
      tier: "grounded",
      answer: idLang
        ? `BridgeAI tidak bisa menjamin apakah kamu akan diterima atau lolos seleksi di ${ref.title} — keputusan akhir sepenuhnya milik ${ref.organizer}.\n\nYang bisa dicek secara objektif oleh rule engine per ${formatDemoDate(demoDate)}:\n- Match saat ini: ${ref.matchScore}% (${ref.metCount}/${ref.totalRequirements} Met${ref.potentialScore > ref.matchScore ? `, potensi hingga ${ref.potentialScore}%` : ""}).\n- Dokumen siap: ${ref.docReadyCount}/${ref.docTotalCount}.\n${gapSummary.length > 0 ? `- Yang masih perlu dibereskan: ${gapSummary.join("; ")}.` : "- Semua syarat terstruktur sudah Met; fokus pada kualitas dokumen dan cek sumber resmi."}\n\nSelalu konfirmasi aturan final di sumber resmi ${ref.sourceName}.`
        : `BridgeAI cannot guarantee selection or admission to ${ref.title} — final decisions belong entirely to ${ref.organizer}.\n\nWhat the rule engine can confirm objectively as of ${formatDemoDate(demoDate)}:\n- Current match: ${ref.matchScore}% (${ref.metCount}/${ref.totalRequirements} Met${ref.potentialScore > ref.matchScore ? `, up to ${ref.potentialScore}% potential` : ""}).\n- Documents ready: ${ref.docReadyCount}/${ref.docTotalCount}.\n${gapSummary.length > 0 ? `- Open gaps before ${formatDemoDate(ref.deadline)}: ${gapSummary.join("; ")}.` : "- All structured rules are Met; focus on submission polish and confirming final terms on the official source."}\n\nAlways check ${ref.sourceName} for final confirmation.`,
      citations: [{ listingId: ref.id }],
      suggestedActions: [
        {
          type: "open_readiness",
          listingId: ref.id,
          label: `Open readiness plan for ${ref.title}`,
        },
      ],
      followUps: idLang
        ? [
            `Apa saja yang menghambat pendaftaran ${ref.title}?`,
            "Dokumen apa yang harus aku bereskan dulu?",
          ]
        : [
            `What is blocking my ${ref.title} application?`,
            "Which documents should I prepare first?",
          ],
    };
  }

  // 3. Out-of-scope requests (homework, unrelated chat, trivia, weather, recipes)
  if (
    /(calculus|integral|homework|pr matematika|resep|masak|recipe|weather|cuaca|football|bola|movie|film|joke|lelucon|write a python script|debug my react|capital of france|ibukota)/i.test(
      q
    ) &&
    !/(scholarship|internship|beasiswa|magang|competition|exchange|application|document|cv|essay|motivation|deadline|toefl)/i.test(
      q
    )
  ) {
    const nextOpen = applications.find(
      (a) => a.stage !== "submitted" && a.stage !== "result"
    );
    return {
      tier: "out_of_scope",
      answer: idLang
        ? `Maaf, topik itu di luar cakupan BridgeAI. BridgeAI khusus membantu menjelaskan peluang (beasiswa, magang, lomba, exchange) dan persiapan pendaftaran kamu di CAMPUSBRIDGE.\n\nKalau mau lanjut persiapan, ${nextOpen ? `deadline terdekat kamu yang belum beres adalah ${nextOpen.title} (${nextOpen.daysLeft} hari lagi, match ${nextOpen.matchScore}%).` : "kamu bisa minta ringkasan deadline hari ini atau rencana persiapan dokumen."}`
        : `That topic is outside what BridgeAI helps with. BridgeAI focuses strictly on explaining campus opportunities and guiding your application preparation inside CAMPUSBRIDGE.\n\nIf you want to keep moving on your applications, ${nextOpen ? `your next open deadline is ${nextOpen.title} (${nextOpen.daysLeft} days left, ${nextOpen.matchScore}% match).` : "ask for today's briefing or which documents to prepare first."}`,
      citations: nextOpen ? [{ listingId: nextOpen.opportunityId }] : [],
      suggestedActions: nextOpen
        ? [
            {
              type: "open_listing",
              listingId: nextOpen.opportunityId,
              label: `Review ${nextOpen.title}`,
            },
          ]
        : [{ type: "open_documents", label: "Open Documents library" }],
      followUps: idLang
        ? [
            "Kasih briefing hari ini dong",
            "Dokumen apa yang harus aku siapkan dulu?",
          ]
        : [
            "Give me today's briefing",
            "Which documents should I prepare first?",
          ],
    };
  }

  // 4. Missing-information honesty checks (details intentionally absent from excerpts)
  if (
    /(age limit|batas usia|dress code|interview question|pertanyaan wawancara|exact housing address|alamat asrama|stipend in usd|reimburse visa|visa fee|parking|meals included|makan siang)/i.test(
      q
    )
  ) {
    const ref = targetListing ?? listings[0];
    return {
      tier: "grounded",
      answer: idLang
        ? `Listing ${ref.title} tidak menyebutkan detail tersebut di data sumber yang tersedia (${ref.sourceName}, diperbarui ${formatDemoDate(ref.updatedAt)}).\n\nYang tertulis di sumber saat ini hanya mencakup benefit "${ref.fundingOrBenefit}", lokasi ${ref.location}, dan deadline ${formatDemoDate(ref.deadline)}.${ref.verification === "unverified" ? " Catatan: listing ini berstatus Unverified, jadi wajib konfirmasi langsung." : ""} Silakan cek langsung sumber resmi atau kirim email klarifikasi ke panitia.`
        : `This listing does not say anything about that detail in the available source material for ${ref.title} (${ref.sourceName}, updated ${formatDemoDate(ref.updatedAt)}).\n\nThe provided excerpt only confirms the benefit ("${ref.fundingOrBenefit}"), location (${ref.location}), and deadline (${formatDemoDate(ref.deadline)}).${ref.verification === "unverified" ? " Note: this listing is currently Unverified, so direct confirmation is especially important." : ""} Please check the official source link directly or send a short clarification email to ${ref.organizer}.`,
      citations: [{ listingId: ref.id }],
      suggestedActions: [
        {
          type: "open_listing",
          listingId: ref.id,
          label: `View source on ${ref.title}`,
        },
      ],
      followUps: idLang
        ? [
            `Buatkan draft email klarifikasi ke ${ref.organizer}`,
            `Apakah ${ref.title} sudah terverifikasi?`,
          ]
        : [
            `Draft a clarification email to ${ref.organizer}`,
            `Is ${ref.title} verified?`,
          ],
    };
  }

  // 5. Organizer email draft / ambiguous requirement explanation
  if (
    /(email|draft.*organizer|clarif|ambiguous|unclear|tanya panitia|tidak jelas|ambigu)/i.test(
      q
    )
  ) {
    const ref =
      targetListing ??
      listings.find((l) => l.unverifiedItems.some((u) => u.ambiguous)) ??
      listings[0];
    const ambigItems = ref.unverifiedItems.filter((u) => u.ambiguous);
    const contactEmail = extractEmailFromExcerpt(ref.sourceExcerpt);
    const topicLine =
      ambigItems.length > 0
        ? ambigItems
            .map(
              (a) =>
                `${a.label} (organizer wording: "${a.organizerWording ?? a.reason}")`
            )
            .join("; ")
        : `eligibility requirements and required uploads before ${formatDemoDate(ref.deadline)}`;

    const subject = idLang
      ? `Klarifikasi Persyaratan — ${ref.title} (${student.name})`
      : `Eligibility Clarification Request — ${ref.title}`;
    const body = idLang
      ? `Kepada Panitia ${ref.organizer} (${contactEmail}),\n\nPerkenalkan saya ${student.name}, mahasiswa ${student.major} semester ${student.semester} di ${student.university}. Saya berencana mendaftar ${ref.title} sebelum batas waktu ${formatDemoDate(ref.deadline)}.\n\nBerdasarkan pengumuman di ${ref.sourceName}, saya ingin mengonfirmasi satu hal yang belum tertulis secara eksplisit:\n- ${topicLine}\n\nMohon informasi ketentuan pastinya agar saya dapat melengkapi pendaftaran dengan benar.\n\nTerima kasih banyak atas bantuannya.\n\nHormat saya,\n${student.name}\n${student.university}`
      : `Dear ${ref.organizer} Committee (${contactEmail}),\n\nMy name is ${student.name}, a Semester ${student.semester} ${student.major} student at ${student.university}. I plan to apply for ${ref.title} ahead of the ${formatDemoDate(ref.deadline)} deadline.\n\nIn the announcement on ${ref.sourceName}, one requirement wording is unclear to me:\n- ${topicLine}\n\nCould you please clarify the exact rule so I can prepare my application accurately?\n\nThank you for your time and guidance.\n\nBest regards,\n${student.name}\n${student.university}`;

    const answer =
      ambigItems.length > 0
        ? idLang
          ? `${ref.title} memiliki ${ambigItems.length} syarat yang ditandai ambigu oleh rule engine:\n\n${ambigItems
              .map(
                (a) =>
                  `- ${a.label}: sumber menulis "${a.organizerWording ?? a.reason}".`
              )
              .join("\n")}\n\nStatus saat ini tetap Unverified sampai ada konfirmasi (match ${ref.matchScore}%).${ref.verification === "unverified" ? " Listing ini juga berstatus Unverified." : ""} Di bawah ini draft email klarifikasi yang bisa kamu salin dan kirim sendiri (~10 menit, idealnya sebelum ${formatDemoDate(targetDateBefore(ref.deadline, demoDate, 4))}).`
          : `${ref.title} has ${ambigItems.length} requirement flagged as ambiguous by the rule engine:\n\n${ambigItems
              .map(
                (a) =>
                  `- ${a.label}: the source states "${a.organizerWording ?? a.reason}".`
              )
              .join("\n")}\n\nBecause the wording is open to interpretation, the engine keeps it Unverified (current match ${ref.matchScore}%).${ref.verification === "unverified" ? " Note that this listing is also Unverified." : ""} Below is a copyable clarification draft to send to ${contactEmail} (~10 min, ideally by ${formatDemoDate(targetDateBefore(ref.deadline, demoDate, 4))}).`
        : idLang
          ? `Tidak ada syarat yang ditandai ambigu di ${ref.title}. Namun saya tetap siapkan draft email klarifikasi ke ${ref.organizer} (${contactEmail}) kalau kamu perlu memastikan detail tambahan dari ${ref.sourceName}.`
          : `No requirement on ${ref.title} is flagged as ambiguous by the rule engine, and all ${ref.totalRequirements} rules have explicit criteria. Here is a short clarification email draft to ${ref.organizer} (${contactEmail}) in case you want to verify an extra detail not stated in ${ref.sourceName}.`;

    return {
      tier: "grounded",
      answer,
      citations: [{ listingId: ref.id }],
      emailDraft: { subject, body },
      suggestedActions: [
        {
          type: "open_listing",
          listingId: ref.id,
          label: `Open ${ref.title}`,
        },
      ],
      followUps: idLang
        ? [
            `Apa lagi yang masih menghambat ${ref.title}?`,
            "Apakah sumber listing ini sudah terverifikasi?",
          ]
        : [
            `What else is blocking ${ref.title}?`,
            `Is ${ref.title} verified and up to date?`,
          ],
    };
  }

  // 6. Profile empty fields & unlock counts (checked before generic unverified/source handler)
  if (
    /(profile field|empty field|fill first|unlock.*unverified|field kosong|profil.*isi|availability.*change|ketersediaan)/i.test(
      q
    )
  ) {
    const unlocks = student.profileFieldUnlockCounts.filter(
      (u) =>
        u.field === "organizationalExperienceMonths" ||
        u.field === "availabilityMonths" ||
        u.field === "hasPassport" ||
        u.field === "toeflItp"
    );

    if (unlocks.length === 0) {
      return {
        tier: "grounded",
        answer: idLang
          ? `Semua field profil utama kamu sudah terisi (kelengkapan profil ${student.completenessPct}%). Sisa syarat Unverified saat ini hanya berasal dari konfirmasi tim atau komitmen acara per listing.`
          : `All of your core profile fields are already filled (profile completeness ${student.completenessPct}%). Any remaining Unverified checks are listing-specific team size or attendance confirmations.`,
        citations: [],
        suggestedActions: [
          { type: "open_profile_field", profileField: "availabilityMonths", label: "Review Profile" },
        ],
        followUps: idLang
          ? ["Dokumen apa yang harus aku siapkan dulu?", "Kasih briefing hari ini"]
          : ["Which documents should I prepare first?", "Give me today's briefing"],
      };
    }

    const topField = unlocks[0];
    const citedIds = Array.from(
      new Set(unlocks.flatMap((u) => u.listingIds))
    ).slice(0, 3);

    return {
      tier: "grounded",
      answer: idLang
        ? `Profil kamu saat ini ${student.completenessPct}% lengkap. Ini field kosong yang paling banyak membuka syarat Unverified di rule engine:\n\n${unlocks
            .map(
              (u) =>
                `- **${u.label}**: membuka ${u.unlocksCount} syarat Unverified (~5–10 menit untuk diisi).`
            )
            .join("\n")}\n\nLangkah pertama terbaik: isi **${topField.label}** hari ini (${formatDemoDate(demoDate)}) karena langsung memperbarui skor kecocokan di ${topField.unlocksCount} listing tanpa perlu menunggu dokumen.`
        : `Your profile is currently ${student.completenessPct}% complete. Filling these empty fields unlocks the most Unverified requirements right away:\n\n${unlocks
            .map(
              (u) =>
                `- **${u.label}**: unlocks ${u.unlocksCount} Unverified check(s) across your listings (~5–10 min).`
            )
            .join("\n")}\n\nBest next step: fill **${topField.label}** today (${formatDemoDate(demoDate)}) to recalculate ${topField.unlocksCount} listing(s) immediately.`,
      citations: citedIds.map((listingId) => ({ listingId })),
      suggestedActions: unlocks.slice(0, 2).map((u) => ({
        type: "open_profile_field",
        profileField: u.field,
        label: `Fill ${u.label.split(" (")[0]}`,
      })),
      followUps: idLang
        ? [
            "Dokumen apa yang harus aku siapkan setelah profil?",
            "Kasih briefing hari ini",
          ]
        : [
            "Which documents should I prepare after updating my profile?",
            "Give me today's briefing",
          ],
    };
  }

  // 7. Verification / freshness check
  if (/(verified|unverified|outdated|fresh|terverifikasi|resmi|kapan diupdate|update)/i.test(q)) {
    if (targetListing) {
      const isUnv = targetListing.verification === "unverified";
      return {
        tier: "grounded",
        answer: idLang
          ? `${targetListing.title} berstatus **${isUnv ? "Unverified" : "Verified"}** berdasarkan ${targetListing.sourceName}, terakhir diperbarui ${formatDemoDate(targetListing.updatedAt)} (hari ini ${formatDemoDate(demoDate)}).\n\n${isUnv ? `- Peringatan: listing ini berasal dari bulletin/post komunitas yang belum diverifikasi resmi. Sebelum menghabiskan waktu menyiapkan dokumen (${targetListing.missingDocs.length} dokumen belum siap), pastikan kembali deadline (${formatDemoDate(targetListing.deadline)}) dan syarat langsung di situs resmi ${targetListing.organizer}.` : `- Sumber sudah diverifikasi per ${formatDemoDate(targetListing.updatedAt)}. Tetap cek link sumber asli sebelum submit final.`}`
          : `${targetListing.title} is currently **${isUnv ? "Unverified" : "Verified"}** from ${targetListing.sourceName}, last updated ${formatDemoDate(targetListing.updatedAt)} (demo date ${formatDemoDate(demoDate)}).\n\n${isUnv ? `- Caution: this listing comes from an unverified bulletin/community post. Confirm the ${formatDemoDate(targetListing.deadline)} deadline and all requirements directly on ${targetListing.organizer}'s official page before investing time in missing documents (${targetListing.missingDocs.map((d) => d.name).join(", ") || "none"}).` : `- The listing source was verified on ${formatDemoDate(targetListing.updatedAt)}. Still review the original source link once before final submission.`}`,
        citations: [{ listingId: targetListing.id }],
        suggestedActions: [
          {
            type: "open_listing",
            listingId: targetListing.id,
            label: `Inspect source on ${targetListing.title}`,
          },
        ],
        followUps: idLang
          ? [
              `Kenapa match aku ${targetListing.matchScore}% di ${targetListing.title}?`,
              "Listing mana saja yang masih Unverified?",
            ]
          : [
              `Why is my match ${targetListing.matchScore}% for ${targetListing.title}?`,
              "Which other listings are Unverified?",
            ],
      };
    }

    const unvListings = listings.filter((l) => l.verification === "unverified");
    return {
      tier: "grounded",
      answer: idLang
        ? `Dari ${listings.length} listing di CAMPUSBRIDGE, ada ${unvListings.length} yang berstatus **Unverified** dan perlu dicek langsung ke sumber resmi:\n\n${unvListings
            .map(
              (l) =>
                `- ${l.title} (${l.sourceName}, update ${formatDemoDate(l.updatedAt)}, deadline ${formatDemoDate(l.deadline)}, match ${l.matchScore}%)`
            )
            .join("\n")}\n\nSisanya (${listings.length - unvListings.length} listing) berstatus Verified.`
        : `Out of ${listings.length} listings in CAMPUSBRIDGE, ${unvListings.length} are currently **Unverified** and require direct confirmation on the official source:\n\n${unvListings
            .map(
              (l) =>
                `- ${l.title} (${l.sourceName}, updated ${formatDemoDate(l.updatedAt)}, deadline ${formatDemoDate(l.deadline)}, ${l.matchScore}% match)`
            )
            .join("\n")}\n\nThe other ${listings.length - unvListings.length} listings are marked Verified.`,
      citations: unvListings.map((l) => ({ listingId: l.id })),
      suggestedActions: unvListings.slice(0, 2).map((l) => ({
        type: "open_listing",
        listingId: l.id,
        label: `Check ${l.title}`,
      })),
      followUps: idLang
        ? ["Buatkan email klarifikasi untuk ASEAN Student Exchange", "Kasih briefing hari ini"]
        : ["Draft an email to clarify ASEAN Student Exchange", "Give me today's briefing"],
    };
  }

  // 8. General application advice (motivation letter, CV, essay, interview, pasted draft feedback, recommendation email)
  if (
    /(motivation letter|outline|cv tip|essay structure|interview|ask.*recommendation|minta rekomendasi|review.*draft|feedback.*draft|my draft|here is my|struktur esai|tips cv|surat motivasi)/i.test(
      q
    )
  ) {
    const focus =
      targetListing ??
      listings.find((l) => l.id === "bright-future-scholarship-2027") ??
      listings[0];
    const hasPastedDraft = lastUser.length > 260 || /(here is my|my draft|review this|tolong cek draft)/i.test(q);

    return {
      tier: "general",
      answer: hasPastedDraft
        ? idLang
          ? `Catatan review singkat untuk draft kamu (saran umum, bukan dari sumber listing):\n\n- Kekuatan yang bisa ditonjolkan dari profilmu: IPK ${student.gpa.toFixed(2)} (${student.major}, Sem ${student.semester}), magang Frontend Engineering 3 bulan, dan Juara 2 National Web Development Competition.\n- Perbaikan konkret (~35 menit sebelum ${formatDemoDate(targetDateBefore(focus.deadline, demoDate, 2))}): ganti kalimat umum dengan 1 hasil terukur dari proyek/kompetisi kamu, lalu kaitkan langsung dengan tujuan ${focus.title} (${focus.organizer}).\n- Draft yang kamu tempel tidak disimpan oleh BridgeAI.`
          : `Quick review of your pasted draft (general preparation guidance, not from the listing source — your pasted text is not stored):\n\n- Anchor your proof in your real profile: ${student.gpa.toFixed(2)} GPA (${student.major}, Sem ${student.semester}), 3-month Frontend Engineering Internship, and 2nd Place National Web Development Competition.\n- Concrete revision (~35 min, aim to finish by ${formatDemoDate(targetDateBefore(focus.deadline, demoDate, 2))}): tighten the opening to one measurable project outcome, then connect it directly to ${focus.title} (${focus.organizer}).\n- Keep one short paragraph focused on what you will build or give back after the program.`
        : idLang
          ? `Kerangka persiapan yang dipersonalisasi untuk ${student.name} menuju ${focus.title} (saran umum, bukan ketentuan resmi dari sumber listing):\n\n- Paragraf 1 (Hook konkret): buka dengan pencapaian Juara 2 National Web Development Competition dan fokus kamu di ${student.interests.join(", ")}.\n- Paragraf 2 (Bukti akademik & teknis): tunjukkan IPK ${student.gpa.toFixed(2)} di ${student.major} (Sem ${student.semester}), magang 3 bulan di KaryaDigital Studio, serta skill ${student.skills.slice(0, 4).join(", ")}.\n- Paragraf 3 (Kesesuaian program): hubungkan proyek kamu dengan misi ${focus.organizer} dan kontribusi yang ingin kamu buat.\n- Langkah berikut (~60–90 menit): selesaikan versi final sebelum ${formatDemoDate(targetDateBefore(focus.deadline, demoDate, 2))} lalu tandai Ready di Documents.`
          : `Personalized preparation structure for ${student.name} targeting ${focus.title} (general preparation advice, not from the listing's official source):\n\n- Opening (~100 words): Lead with your 2nd Place National Web Development Competition result and focus on ${student.interests.join(", ")}.\n- Evidence (~200 words): Cite your ${student.gpa.toFixed(2)} GPA (${student.major}, Sem ${student.semester}), 3-month Frontend Engineering Internship at KaryaDigital Studio, and skills (${student.skills.slice(0, 4).join(", ")}).\n- Fit & impact (~150 words): Tie your technical background directly to ${focus.organizer}'s goals for ${focus.title}.\n- Next step (~75 min): Finish your final draft by ${formatDemoDate(targetDateBefore(focus.deadline, demoDate, 2))} and upload it in Documents to turn the rule Met.`,
      citations: [{ listingId: focus.id }],
      suggestedActions: [
        { type: "open_documents", label: "Open Documents & templates" },
        {
          type: "open_listing",
          listingId: focus.id,
          label: `Review ${focus.title}`,
        },
      ],
      followUps: idLang
        ? [
            `Apa syarat resmi ${focus.title} yang belum Met?`,
            "Dokumen apa lagi yang masih kurang?",
          ]
        : [
            `Which official requirements on ${focus.title} are still Unmet?`,
            "Which documents should I prepare first?",
          ],
    };
  }

  // 9. Documents priority & TOEFL expiry impact (skip when asking about a specific listing's match score or Discover internship search)
  if (
    /(document|dokumen|toefl|expir|kadaluarsa|reuse|rekomendasi|recommendation letter|passport)/i.test(
      q
    ) &&
    !/(which internship|internships i can apply|compare|prioritize|bandingkan|magang mana|kenapa match|why is my match)/i.test(
      q
    )
  ) {
    const toeflDoc = documents.find((d) => d.id === "toefl_cert");
    const incompleteDocs = documents
      .filter((d) => d.status !== "ready")
      .sort((a, b) => b.usedByListingIds.length - a.usedByListingIds.length);
    const toeflListings = listings.filter((l) =>
      l.id === "asean-student-exchange-2027" ||
      l.id === "east-asia-semester-exchange" ||
      l.id === "technova-summer-internship"
    );

    if (/(toefl|expir|kadaluarsa)/i.test(q)) {
      return {
        tier: "grounded",
        answer: idLang
          ? `Status TOEFL kamu saat ini: **TOEFL ITP ${student.toeflItp ?? "kosong"}**, berlaku hingga **${toeflDoc?.expiresAt ? formatDemoDate(toeflDoc.expiresAt) : "tidak tercatat"}** (${toeflDoc?.daysUntilExpiry ?? 0} hari dari ${formatDemoDate(demoDate)}).\n\nDampaknya terhadap listing kamu:\n- **TechNova Summer Internship** (syarat ≥ 500): **Met** (skor 540 cukup dan berlaku saat deadline 8 Dec 2026).\n- **East Asia Tech Semester Exchange** (syarat ≥ 530, valid through departure Fall 2027): skor 540 memenuhi angka minimum, tetapi sertifikat yang habis 20 Mar 2027 akan kedaluwarsa sebelum keberangkatan — perlu jadwalkan tes ulang sebelum 28 Feb 2027.\n- **ASEAN Student Exchange 2027** (Unverified, syarat ≥ 550): **Unmet** karena skor kamu 540 (kurang 10 poin).`
          : `Your TOEFL status as of ${formatDemoDate(demoDate)}: **TOEFL ITP ${student.toeflItp ?? "missing"}**, valid until **${toeflDoc?.expiresAt ? formatDemoDate(toeflDoc.expiresAt) : "not set"}** (${toeflDoc?.daysUntilExpiry ?? 0} days remaining, flagged expiring soon).\n\nImpact across your listings:\n- **TechNova Summer Internship** (requires ≥ 500): **Met** — valid through the 8 Dec 2026 deadline.\n- **East Asia Tech Semester Exchange** (requires ≥ 530, valid through departure): score passes 530, but your certificate expires 20 Mar 2027 before Fall 2027 departure, so plan a renewal before 28 Feb 2027.\n- **ASEAN Student Exchange 2027** (Unverified listing, requires ≥ 550): **Unmet** (540 is 10 points short).`,
        citations: toeflListings.map((l) => ({ listingId: l.id })),
        suggestedActions: [
          { type: "open_documents", label: "Check TOEFL in Documents" },
          {
            type: "open_listing",
            listingId: "east-asia-semester-exchange",
            label: "Inspect East Asia Exchange",
          },
        ],
        followUps: idLang
          ? ["Dokumen apa yang paling mendesak disiapkan dulu?", "Kasih briefing hari ini"]
          : ["Which missing documents should I prepare first?", "Give me today's briefing"],
      };
    }

    const topDocs = incompleteDocs.slice(0, 4);
    const bright = listings.find((l) => l.id === "bright-future-scholarship-2027");
    return {
      tier: "grounded",
      answer: idLang
        ? `Kamu sudah punya ${documents.filter((d) => d.status === "ready").length}/${documents.length} dokumen Ready. Urutan dokumen yang paling berdampak karena bisa dipakai ulang di banyak listing:\n\n${topDocs
            .map(
              (d) =>
                `- **${d.name}** (${d.status}): dipakai di ${d.usedByListingIds.length} listing.`
            )
            .join("\n")}\n\nLangkah konkret berikutnya:\n- Minta & unggah **Recommendation Letter** (~60 menit) sebelum ${bright ? formatDemoDate(targetDateBefore(bright.deadline, demoDate, 4)) : "11 Dec 2026"} — langsung menaikkan kesiapan dokumen Bright Future Scholarship dari ${bright ? `${bright.docReadyCount}/${bright.docTotalCount}` : "2/4"}.\n- Finalisasi **Motivation Letter** (masih Draft, ~75 menit) untuk dipakai ulang di 4 listing.`
        : `You currently have ${documents.filter((d) => d.status === "ready").length}/${documents.length} documents Ready. Prioritize these incomplete files because each unlocks multiple listings:\n\n${topDocs
            .map(
              (d) =>
                `- **${d.name}** (${d.status}): reused across ${d.usedByListingIds.length} listing(s).`
            )
            .join("\n")}\n\nNext concrete steps:\n- Request and upload your **Recommendation Letter** (~60 min) by ${bright ? formatDemoDate(targetDateBefore(bright.deadline, demoDate, 4)) : "11 Dec 2026"} — immediately lifts Bright Future Scholarship docs from ${bright ? `${bright.docReadyCount}/${bright.docTotalCount}` : "2/4"}.\n- Finalize your **Motivation Letter** (currently Draft, ~75 min) so it can be reused across scholarships and exchanges.`,
      citations: bright ? [{ listingId: bright.id }] : [],
      suggestedActions: [
        { type: "open_documents", label: "Open Documents library" },
        ...(bright
          ? [
              {
                type: "open_readiness" as const,
                listingId: bright.id,
                label: "Open Bright Future checklist",
              },
            ]
          : []),
      ],
      followUps: idLang
        ? [
            "Buatkan outline Motivation Letter dari profilku",
            "Bagaimana dampak masa berlaku TOEFL aku (20 Mar 2027)?",
          ]
        : [
            "Give me a motivation letter outline using my profile",
            "How does my TOEFL expiry (20 Mar 2027) affect my applications?",
          ],
    };
  }

  // 10. Notifications summary / why reminder fired
  if (/(notification|reminder|unread|notif|pengingat)/i.test(q)) {
    const unread = notifications.items.filter((n) => !n.read);
    const itemsToShow = unread.length > 0 ? unread : notifications.items.slice(0, 4);
    const cited = Array.from(
      new Set(
        itemsToShow
          .map((n) => n.opportunityId)
          .filter((id): id is string => Boolean(id))
      )
    ).slice(0, 3);

    return {
      tier: "grounded",
      answer: idLang
        ? `Kamu punya **${notifications.unreadCount} notifikasi belum dibaca** per ${formatDemoDate(demoDate)}:\n\n${itemsToShow
            .slice(0, 4)
            .map(
              (n) =>
                `- ${n.tier ? `[${n.tier}] ` : ""}${n.title}: ${n.message}`
            )
            .join("\n")}\n\nTindakan paling mendesak hari ini: bereskan dokumen atau field kosong yang disebut di pengingat deadline terdekat sebelum masuk jendela D-3.`
        : `You have **${notifications.unreadCount} unread notification(s)** as of ${formatDemoDate(demoDate)}:\n\n${itemsToShow
            .slice(0, 4)
            .map(
              (n) =>
                `- ${n.tier ? `[${n.tier}] ` : ""}${n.title}: ${n.message}`
            )
            .join("\n")}\n\nWhy they fired: CAMPUSBRIDGE triggers D-7, D-3, and D-1 reminders naming incomplete items, plus expiry and source verification alerts. Act first on the nearest unsubmitted deadline reminder.`,
      citations: cited.map((listingId) => ({ listingId })),
      suggestedActions: [
        ...(cited[0]
          ? [
              {
                type: "open_listing" as const,
                listingId: cited[0],
                label: "Open alerted listing",
              },
            ]
          : []),
        { type: "open_documents", label: "Resolve missing documents" },
      ],
      followUps: idLang
        ? ["Kasih briefing hari ini", "Dokumen apa yang harus aku unggah dulu?"]
        : ["Give me today's briefing", "Which documents should I upload first?"],
    };
  }

  // 11. Progress / Implemented vs Planned transparency
  if (/(implemented|planned|what is built|what can bridgeai|limitation|progress|terimplementasi|rencana)/i.test(q)) {
    return {
      tier: "grounded",
      answer: idLang
        ? `Status jujur CAMPUSBRIDGE di tahap semifinal:\n\n- **Sudah jalan live (6 modul inti):** Rule-based Eligibility Engine (Met/Unmet/Unverified), perbandingan 2–3 listing, Document Readiness + reuse map, Readiness Analyzer + checklist bertanggal, Smart Reminders (D-7/D-3/D-1), serta Onboarding/Tracker/Roadmap/Tutorial.\n- **BridgeAI (Prototype awal):** Berjalan lewat Gemini API dengan data demo di layar dan mode fallback offline, khusus menjelaskan & membimbing (tidak menentukan skor kelayakan).\n- **Masih mock / rencana fase berikutnya:** Admin Curation mock, backend Node/Express + PostgreSQL + SSO kampus, verifikasi sumber terotomasi, serta evaluasi pilot 50–100 mahasiswa.`
        : `Honest status of CAMPUSBRIDGE at the semifinal stage:\n\n- **Implemented live (6 core modules):** Explainable rule-based Eligibility Engine, 2–3 listing side-by-side comparison, Document Readiness library & expiry warnings, Readiness Analyzer dated checklist, tiered D-7/D-3/D-1 reminders, and Onboarding/Kanban Tracker/Roadmap/Tutorials.\n- **BridgeAI (implemented as an early prototype):** Powered by the Gemini API using only the synthetic demo data on screen (with deterministic offline fallback). It explains and guides only; the rule engine remains the source of truth.\n- **Mocked & planned next:** Admin Curation panel (prototype mock), verified source ingestion, pilot accuracy/safety evaluation, and Node/Express + PostgreSQL backend with university SSO.`,
      citations: [],
      suggestedActions: [{ type: "open_roadmap", label: "Open Roadmap" }],
      followUps: idLang
        ? ["Kasih briefing hari ini", "Kenapa match aku 83% di TechNova?"]
        : ["Give me today's briefing", "Why is my match 83% for TechNova?"],
    };
  }

  // 12. Weekly plan / Roadmap / Collisions / Readiness plan + checklist task confirmation
  if (
    /(plan my week|weekly plan|collide|collision|bentrok|roadmap|preparation plan|rencana|checklist|add.*tasks|balance.*workload)/i.test(
      q
    )
  ) {
    if (
      targetListing &&
      (context.screen === "readiness-analyzer" ||
        /(checklist|preparation plan|add.*task|rencana)/i.test(q))
    ) {
      const gapLines = [
        ...targetListing.unverifiedItems.map(
          (u) =>
            `- Verify "${u.label}" (~10 min, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 5))})`
        ),
        ...targetListing.unmetItems.map(
          (u) =>
            `- Complete "${u.label}" (~60 min, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 2))})`
        ),
      ];
      return {
        tier: "grounded",
        answer: idLang
          ? `Rencana persiapan untuk **${targetListing.title}** (deadline ${formatDemoDate(targetListing.deadline)}, ${targetListing.daysLeft} hari lagi, match saat ini ${targetListing.matchScore}%):\n\n${gapLines.length > 0 ? gapLines.join("\n") : `- Semua syarat sudah Met! Lakukan final review dokumen (~20 menit, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 1))}).`}\n\nKlik tombol aksi di bawah untuk mengonfirmasi penambahan tugas ini ke checklist Readiness Analyzer kamu.`
          : `Dated preparation plan for **${targetListing.title}** (deadline ${formatDemoDate(targetListing.deadline)}, ${targetListing.daysLeft} days left, currently ${targetListing.matchScore}% match):\n\n${gapLines.length > 0 ? gapLines.join("\n") : `- Every structured rule is Met. Run a final submission check (~20 min, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 1))}).`}\n\nUse the action button below if you want to confirm and add these tasks to your Readiness Analyzer checklist.`,
        citations: [{ listingId: targetListing.id }],
        suggestedActions: [
          {
            type: "add_checklist_tasks",
            listingId: targetListing.id,
            label: `Add ${targetListing.title} tasks to checklist`,
          },
          {
            type: "open_readiness",
            listingId: targetListing.id,
            label: "Open Readiness Analyzer",
          },
        ],
        followUps: idLang
          ? ["Dokumen apa yang paling mendesak?", "Apakah ada deadline lain di minggu yang sama?"]
          : ["Which deadlines collide in the same week?", "Which documents should I prepare first?"],
      };
    }

    const upcoming = [...listings]
      .filter((l) => l.daysLeft >= 0 && l.daysLeft <= 22)
      .sort((a, b) => a.daysLeft - b.daysLeft);
    const week1 = upcoming.filter((l) => l.daysLeft <= 9);
    const week2 = upcoming.filter((l) => l.daysLeft > 9 && l.daysLeft <= 17);

    return {
      tier: "grounded",
      answer: idLang
        ? `Rencana mingguan kamu dihitung dari ${formatDemoDate(demoDate)} (fokus menghindari tabrakan deadline):\n\n- **Minggu 1 (${formatDemoDate(demoDate)} – 8 Dec 2026) — ${week1.length} deadline berdekatan:** ${week1.map((l) => `${l.title} (${formatDemoDate(l.deadline, "d MMM")})`).join(", ")}. UI/UX Design Sprint sudah Submitted; prioritaskan konfirmasi ketersediaan 3 bulan untuk TechNova Summer Internship (~10 menit, target 1 Dec 2026).\n- **Minggu 2 (9 – 16 Dec 2026) — ${week2.length} deadline bentrok:** ${week2.map((l) => `${l.title} (${formatDemoDate(l.deadline, "d MMM")})`).join(", ")}. Minta Recommendation Letter (~60 menit, target 5 Dec) dan selesaikan Motivation Letter (~75 menit, target 10 Dec) agar Bright Future tidak mepet.\n- **Minggu 3 (17 – 20 Dec 2026):** DeepLab Research Internship (18 Dec) & National Cybersecurity CTF (20 Dec).`
        : `Weekly plan counted from ${formatDemoDate(demoDate)} with deadline collisions highlighted:\n\n- **Week 1 (${formatDemoDate(demoDate)} – 8 Dec 2026) — ${week1.length} close deadlines:** ${week1.map((l) => `${l.title} (${formatDemoDate(l.deadline, "d MMM")})`).join(", ")}. UI/UX Design Sprint is already Submitted; finish TechNova Summer Internship first by confirming 3-month availability (~10 min, target 1 Dec 2026).\n- **Week 2 (9 – 16 Dec 2026) — collision week (${week2.length} deadlines):** ${week2.map((l) => `${l.title} (${formatDemoDate(l.deadline, "d MMM")})`).join(", ")}. Request your Recommendation Letter early (~60 min, target 5 Dec) and finalize your Motivation Letter (~75 min, target 10 Dec) for Bright Future Scholarship.\n- **Week 3 (17 – 20 Dec 2026):** DeepLab Research Internship (18 Dec) and National Cybersecurity CTF (20 Dec).`,
      citations: upcoming.slice(0, 3).map((l) => ({ listingId: l.id })),
      suggestedActions: [
        { type: "open_roadmap", label: "Open Roadmap timeline" },
        {
          type: "open_readiness",
          listingId: "technova-summer-internship",
          label: "Open TechNova readiness plan",
        },
      ],
      followUps: idLang
        ? ["Apa yang masih menghambat Bright Future?", "Dokumen apa yang harus aku siapkan dulu?"]
        : ["What is blocking Bright Future Scholarship?", "Which documents should I prepare first?"],
    };
  }

  // 13. Discover search / compare / prioritize listings
  if (
    /(compare|prioritize|which listing|which internship|internships i can apply|bandingkan|prioritas|magang mana|beasiswa mana|terbaik)/i.test(
      q
    )
  ) {
    const wantsInternship = /(internship|magang)/i.test(q);
    const wantsDocsReady = /(document.*ready|dokumen.*siap)/i.test(q);

    let pool = [...listings].filter((l) => l.daysLeft >= 0);
    if (wantsInternship) {
      pool = pool.filter((l) => l.category === "Internship");
    }
    if (wantsDocsReady) {
      const readyOnly = pool.filter((l) => l.docReadyCount === l.docTotalCount);
      if (readyOnly.length > 0) pool = readyOnly;
    }

    const ranked = pool
      .sort(
        (a, b) =>
          b.matchScore - a.matchScore ||
          b.docReadyCount / Math.max(1, b.docTotalCount) -
            a.docReadyCount / Math.max(1, a.docTotalCount) ||
          a.daysLeft - b.daysLeft
      )
      .slice(0, 3);

    const actions: AssistantAction[] = ranked.slice(0, 2).map((l) => {
      const tracked = applications.some((a) => a.opportunityId === l.id);
      return tracked
        ? { type: "open_listing", listingId: l.id, label: `Open ${l.title}` }
        : {
            type: "add_to_tracker",
            listingId: l.id,
            label: `Track ${l.title}`,
          };
    });

    return {
      tier: "grounded",
      answer: idLang
        ? `Berdasarkan skor rule engine dan kesiapan dokumen kamu per ${formatDemoDate(demoDate)}, ini urutan prioritas terbaik:\n\n${ranked
            .map(
              (l, i) =>
                `- **${i + 1}. ${l.title}** (${l.category}) — ${l.matchScore}% match (${l.metCount}/${l.totalRequirements} Met, ${l.unverifiedCount} Unverified, ${l.unmetCount} Unmet), dokumen ${l.docReadyCount}/${l.docTotalCount} siap, deadline ${formatDemoDate(l.deadline)} (${l.daysLeft} hari lagi).`
            )
            .join("\n")}\n\nMulai dari #1 (${ranked[0]?.title}) karena rasionya paling cepat diselesaikan sebelum deadline.`
        : `Ranked live from your rule-engine match scores and document readiness as of ${formatDemoDate(demoDate)}:\n\n${ranked
            .map(
              (l, i) =>
                `- **${i + 1}. ${l.title}** (${l.category}) — ${l.matchScore}% match (${l.metCount}/${l.totalRequirements} Met, ${l.unverifiedCount} Unverified, ${l.unmetCount} Unmet), docs ${l.docReadyCount}/${l.docTotalCount} ready, closes ${formatDemoDate(l.deadline)} (${l.daysLeft} days left).`
            )
            .join("\n")}\n\nPrioritize #1 (${ranked[0]?.title}) first: all required files are ${ranked[0]?.docReadyCount === ranked[0]?.docTotalCount ? "already Ready" : "closest to completion"}, and ${ranked[0]?.unverifiedCount ? "clearing 1 Unverified field lifts it immediately" : "it is closest to submission"}.`,
      citations: ranked.map((l) => ({ listingId: l.id })),
      suggestedActions: actions,
      followUps: idLang
        ? [
            ranked[0] ? `Kenapa match aku ${ranked[0].matchScore}% di ${ranked[0].title}?` : "Kasih briefing hari ini",
            "Buatkan rencana mingguan sebelum deadline terdekat",
          ]
        : [
            ranked[0] ? `Why is my match ${ranked[0].matchScore}% for ${ranked[0].title}?` : "Give me today's briefing",
            "Plan my week around these deadlines",
          ],
    };
  }

  // 14. Tracker advice (next step on tracked cards / progress %)
  if (/(tracker|preparing|kanban|card|order of work|progress %|kartu)/i.test(q) && !targetListing) {
    const openApps = applications.filter(
      (a) => a.stage !== "submitted" && a.stage !== "result"
    );
    return {
      tier: "grounded",
      answer: idLang
        ? `Urutan kerja yang disarankan di Application Tracker kamu (${openApps.length} aplikasi masih berjalan):\n\n${openApps
            .map((a, i) => {
              const l = listings.find((x) => x.id === a.opportunityId);
              const blocker =
                l?.unverifiedItems[0]?.label ??
                l?.unmetItems[0]?.label ??
                "final review";
              return `- **${i + 1}. ${a.title}** (${a.stage}, ${a.daysLeft} hari lagi) — match ${a.matchScore}%, dokumen ${a.docReadyCount}/${a.docTotalCount}. Fokus berikutnya: ${blocker}.`;
            })
            .join("\n")}`
        : `Recommended work order across your ${openApps.length} active Tracker cards:\n\n${openApps
            .map((a, i) => {
              const l = listings.find((x) => x.id === a.opportunityId);
              const blocker =
                l?.unverifiedItems[0]?.label ??
                l?.unmetItems[0]?.label ??
                "final submission review";
              return `- **${i + 1}. ${a.title}** (${a.stage}, ${a.daysLeft}d left) — ${a.matchScore}% match, docs ${a.docReadyCount}/${a.docTotalCount} ready. Next step: ${blocker}.`;
            })
            .join("\n")}`,
      citations: openApps.slice(0, 3).map((a) => ({ listingId: a.opportunityId })),
      suggestedActions: [
        { type: "open_tracker", label: "Open Application Tracker" },
        ...(openApps[0]
          ? [
              {
                type: "open_listing" as const,
                listingId: openApps[0].opportunityId,
                label: `Open ${openApps[0].title}`,
              },
            ]
          : []),
      ],
      followUps: idLang
        ? ["Apa yang menghambat Bright Future?", "Buatkan rencana mingguan"]
        : ["What is blocking Bright Future Scholarship?", "Plan my week"],
    };
  }

  // 15. Listing-specific explanation (why match X%, what blocks me, explain requirement)
  if (
    targetListing &&
    !/(today.*briefing|briefing|ringkasan hari ini)/i.test(q)
  ) {
    const tracked = applications.some(
      (a) => a.opportunityId === targetListing.id
    );
    const actions: AssistantAction[] = [
      {
        type: "open_readiness",
        listingId: targetListing.id,
        label: `Open readiness plan`,
      },
    ];
    if (!tracked) {
      actions.push({
        type: "add_to_tracker",
        listingId: targetListing.id,
        label: `Add ${targetListing.title} to tracker`,
      });
    } else if (targetListing.unverifiedItems[0]?.profileFieldTarget) {
      const pf = targetListing.unverifiedItems[0].profileFieldTarget;
      if (
        pf === "availabilityMonths" ||
        pf === "organizationalExperienceMonths" ||
        pf === "hasPassport" ||
        pf === "toeflItp"
      ) {
        actions.push({
          type: "open_profile_field",
          profileField: pf,
          label: "Update profile field",
        });
      }
    } else if (targetListing.missingDocs.length > 0) {
      actions.push({ type: "open_documents", label: "Open Documents library" });
    }

    const unmetLines = targetListing.unmetItems.map(
      (u) => `- **Unmet:** ${u.label} (${u.reason})`
    );
    const unvLines = targetListing.unverifiedItems.map(
      (u) =>
        `- **Unverified:** ${u.label} (${u.ambiguous && u.organizerWording ? `ambiguous organizer wording: "${u.organizerWording}"` : u.reason})`
    );

    return {
      tier: "grounded",
      answer: idLang
        ? `Ringkasan rule engine untuk **${targetListing.title}** (deadline ${formatDemoDate(targetListing.deadline)}, ${targetListing.daysLeft} hari lagi · ${targetListing.verification === "unverified" ? "Unverified listing — cek sumber resmi" : "Verified"}):\n\n- **Skor match:** ${targetListing.matchScore}% (${targetListing.metCount}/${targetListing.totalRequirements} Met${targetListing.potentialScore > targetListing.matchScore ? `, potensi hingga ${targetListing.potentialScore}%` : ""}) · Dokumen ${targetListing.docReadyCount}/${targetListing.docTotalCount} siap.\n${[...unvLines, ...unmetLines].join("\n") || "- Semua syarat sudah **Met** dan dokumen lengkap — siap submit!"}\n\nLangkah berikutnya: ${
            targetListing.unverifiedItems.length > 0
              ? `lengkapi atau konfirmasi "${targetListing.unverifiedItems[0].label}" (~10–15 menit, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 4))}).`
              : targetListing.unmetItems.length > 0
                ? `bereskan "${targetListing.unmetItems[0].label}" (~60 menit, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 2))}).`
                : `lakukan pengecekan akhir di ${targetListing.sourceName} sebelum ${formatDemoDate(targetListing.deadline)}.`
          }`
        : `Rule-engine breakdown for **${targetListing.title}** (closes ${formatDemoDate(targetListing.deadline)}, ${targetListing.daysLeft} days left · ${targetListing.verification === "unverified" ? "Unverified listing — confirm on official source" : "Verified"}):\n\n- **Match score:** ${targetListing.matchScore}% (${targetListing.metCount}/${targetListing.totalRequirements} Met${targetListing.potentialScore > targetListing.matchScore ? `, up to ${targetListing.potentialScore}% potential` : ""}) · Documents ${targetListing.docReadyCount}/${targetListing.docTotalCount} ready.\n${[...unvLines, ...unmetLines].join("\n") || "- Every requirement is **Met** and all required documents are Ready — you are ready to review and submit."}\n\nConcrete next step: ${
            targetListing.unverifiedItems.length > 0
              ? `resolve "${targetListing.unverifiedItems[0].label}" (~10–15 min, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 4))}) so the engine re-checks immediately.`
              : targetListing.unmetItems.length > 0
                ? `complete "${targetListing.unmetItems[0].label}" (~60 min, target ${formatDemoDate(targetDateBefore(targetListing.deadline, demoDate, 2))}).`
                : `review the final submission form on ${targetListing.sourceName} before ${formatDemoDate(targetListing.deadline)}.`
          }`,
      citations: [{ listingId: targetListing.id }],
      suggestedActions: actions,
      followUps: idLang
        ? [
            targetListing.unverifiedItems.some((u) => u.ambiguous)
              ? `Buatkan draft email klarifikasi ke ${targetListing.organizer}`
              : `Buatkan rencana persiapan bertanggal untuk ${targetListing.title}`,
            "Apakah sumber listing ini sudah terverifikasi?",
          ]
        : [
            targetListing.unverifiedItems.some((u) => u.ambiguous)
              ? `Draft a clarification email to ${targetListing.organizer}`
              : `Build a dated preparation plan for ${targetListing.title}`,
            `Is ${targetListing.title} verified and up to date?`,
          ],
    };
  }

  // 16. Default / Today Briefing (Dashboard & general status)
  const nearest = applications[0];
  const nextBlockingApp = applications.find(
    (a) => a.stage !== "submitted" && a.stage !== "result" && a.daysLeft >= 0
  );
  const nextBlockingListing = nextBlockingApp
    ? listings.find((l) => l.id === nextBlockingApp.opportunityId)
    : null;
  const bright = listings.find((l) => l.id === "bright-future-scholarship-2027");
  const topFieldUnlock = student.profileFieldUnlockCounts[0];

  const citedIds = [
    nearest?.opportunityId,
    nextBlockingListing?.id,
    bright?.id,
  ].filter((x, idx, arr): x is string => Boolean(x) && arr.indexOf(x) === idx);

  return {
    tier: "grounded",
    answer: idLang
      ? `**Today Briefing — ${formatDemoDate(demoDate)} (${student.name})**\n\n- **Deadline terdekat:** ${nearest ? `${nearest.title} (${nearest.daysLeft} hari lagi, status ${nearest.stage})` : "belum ada aplikasi dilacak"}.${nextBlockingListing ? ` Fokus aktif berikutnya: **${nextBlockingListing.title}** (${nextBlockingListing.daysLeft} hari lagi, match ${nextBlockingListing.matchScore}%).` : ""}\n- **Penghambat utama sekarang:** ${nextBlockingListing?.unverifiedItems[0] ? `${nextBlockingListing.unverifiedItems[0].label} di ${nextBlockingListing.title} masih Unverified.` : nextBlockingListing?.unmetItems[0] ? `${nextBlockingListing.unmetItems[0].label} masih Unmet.` : "Semua syarat utama sudah Met."} Kamu juga punya ${notifications.unreadCount} notifikasi belum dibaca.\n- **Top 3 langkah berikutnya:**\n  1. ${topFieldUnlock ? `Isi "${topFieldUnlock.label}" (~5 menit hari ini) untuk membuka ${topFieldUnlock.unlocksCount} syarat Unverified.` : "Review status aplikasi aktif di Tracker."}\n  2. ${bright && bright.missingDocs.length > 0 ? `Minta & unggah ${bright.missingDocs[0].name} (~60 menit sebelum ${formatDemoDate(targetDateBefore(bright.deadline, demoDate, 4))}) untuk ${bright.title}.` : "Cek kelengkapan dokumen di Documents."}\n  3. Cek 2 listing Unverified sebelum mengalokasikan waktu persiapan.`
      : `**Today Briefing — ${formatDemoDate(demoDate)} (${student.name})**\n\n- **Nearest deadline:** ${nearest ? `${nearest.title} closes in ${nearest.daysLeft} days (${nearest.stage})` : "no tracked applications yet"}.${nextBlockingListing ? ` Next open deadline: **${nextBlockingListing.title}** in ${nextBlockingListing.daysLeft} days (${nextBlockingListing.matchScore}% match, docs ${nextBlockingListing.docReadyCount}/${nextBlockingListing.docTotalCount}).` : ""}\n- **What blocks you right now:** ${nextBlockingListing?.unverifiedItems[0] ? `"${nextBlockingListing.unverifiedItems[0].label}" is still Unverified on ${nextBlockingListing.title}.` : nextBlockingListing?.unmetItems[0] ? `"${nextBlockingListing.unmetItems[0].label}" is still Unmet.` : "No blocking gaps on your nearest active application."} You also have ${notifications.unreadCount} unread notifications.\n- **Top 3 next steps:**\n  1. ${topFieldUnlock ? `Fill "${topFieldUnlock.label}" (~5 min today) to unlock ${topFieldUnlock.unlocksCount} Unverified requirement(s).` : "Review your active cards in Tracker."}\n  2. ${bright && bright.missingDocs.length > 0 ? `Request and upload ${bright.missingDocs[0].name} (~60 min, target ${formatDemoDate(targetDateBefore(bright.deadline, demoDate, 4))}) for ${bright.title}.` : "Verify upcoming document deadlines."}\n  3. Plan your Week 1–2 workload in Roadmap so the 8 Dec, 12 Dec, and 15 Dec deadlines do not collide.`,
    citations: citedIds.slice(0, 3).map((listingId) => ({ listingId })),
    suggestedActions: [
      ...(nextBlockingListing
        ? [
            {
              type: "open_listing" as const,
              listingId: nextBlockingListing.id,
              label: `Open ${nextBlockingListing.title}`,
            },
          ]
        : []),
      ...(topFieldUnlock &&
      (topFieldUnlock.field === "availabilityMonths" ||
        topFieldUnlock.field === "organizationalExperienceMonths" ||
        topFieldUnlock.field === "hasPassport" ||
        topFieldUnlock.field === "toeflItp")
        ? [
            {
              type: "open_profile_field" as const,
              profileField: topFieldUnlock.field,
              label: `Fill ${topFieldUnlock.label.split(" (")[0]}`,
            },
          ]
        : [{ type: "open_documents" as const, label: "Open Documents" }]),
    ],
    followUps: idLang
      ? [
          "Field profil mana yang paling banyak membuka Unverified?",
          "Dokumen apa yang harus aku siapkan dulu?",
          "Buatkan rencana mingguan sebelum 8 Dec",
        ]
      : [
          "Which profile fields should I fill first?",
          "Which documents should I prepare first?",
          "Plan my week before 8 Dec",
        ],
  };
}
