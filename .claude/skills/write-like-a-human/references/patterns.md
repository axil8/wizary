# Catalog of AI-writing patterns

Source: the Wikipedia project page "Signs of AI writing" (Wikipedia:Signs_of_AI_writing, WikiProject AI Cleanup), read in full on 10 Dec 2026, plus its two linked subpages, "/Style" and "/Markup". Every pattern below comes from those pages. Where the page quotes real text, the AI example is that quote or a short cut of it. The human rewrites are ours.

How to read an entry: the name, one line on what it is, an AI-sounding example, and a rewrite that says the same thing plainly. Where the original was empty, the rewrite says less, because that is the honest fix. Where a good rewrite needs a concrete detail the vague original never had (a number, a name, a date), the detail in the rewrite is a made-up stand-in that shows the shape. In real writing, use the real fact or cut the sentence. Never invent one.

Three things the page insists on, which apply to writing as much as to detection:

1. The list is descriptive, not a rulebook. Humans write all of these sometimes. A sign is a hint, not proof.
2. Fixing the surface sign is not the fix. The page warns that scrubbing tells "could just make detection harder" while the real problem (vague content, made-up sources, empty claims) stays. When you write, fix the content first, then the words.
3. The core mechanism is regression to the mean: AI text swaps specific, unusual facts for generic, positive, important-sounding ones. "Inventor of the first train-coupling device" becomes "a revolutionary titan of industry". The subject gets less specific and more exaggerated at the same time. Most patterns below are symptoms of that one habit.

## Contents

1. Word choice (W1–W14)
2. Sentence construction (S1–S13)
3. Punctuation and formatting (P1–P18)
4. Tone (T1–T21)
5. Structure (R1–R11)
6. Chatbot leftovers (C1–C20)
7. Other: citations, wiki markup and meta signs (O1–O18)
8. Appendix: what human text does more often, and signs that don't work

---

## 1. Word choice

### W1. AI vocabulary, 2023 to mid-2024 (GPT-4 era)
A cluster of words that jumped in frequency once chatbots spread: *Additionally* (opening a sentence), *boasts*, *bolstered*, *crucial*, *delve*, *emphasizing*, *enduring*, *garner*, *intricate/intricacies*, *interplay*, *key*, *landscape* (abstract), *meticulously*, *pivotal*, *underscore*, *tapestry* (abstract), *testament*, *valuable*, *vibrant*. One is chance; several together is one of the strongest tells.
- AI: "Somali cuisine is an intricate and diverse fusion... drawing from the rich tapestry of Arab, Indian, and Italian flavours. This culinary tapestry is a direct result of Somalia's longstanding heritage of vibrant trade."
- Human: "Somali cooking mixes Arab, Indian and Italian influences, mostly through centuries of trade."

### W2. AI vocabulary, mid-2024 to mid-2025 (GPT-4o era)
*align with*, *bolstered*, *crucial*, *emphasizing*, *enhance*, *enduring*, *fostering*, *highlighting*, *pivotal*, *showcasing*, *underscore*, *vibrant*.
- AI: "The event highlighted the contributions of Indian Americans... It also underscored the strategic importance of U.S.-India relations, fostering a deeper political engagement."
- Human: "Speakers talked about Indian Americans' role in U.S. politics and business. Turnout was about 50,000."

### W3. AI vocabulary, mid-2025 to mid-2026 (GPT-5 era)
Fewer showy words, but *emphasizing*, *enhance*, *highlighting*, *showcasing* stay, joined by the coverage words in T3 (*featured in*, *independent coverage*).
- AI: "The redesign enhances usability, highlighting the team's focus on accessibility and showcasing its commitment to users."
- Human: "The redesign cut the checkout from five screens to three and passes WCAG AA contrast."

### W4. AI vocabulary, mid-2026 on (GPT-6 era)
*challenge*, *clearer*, *dependable*, *echoed*, *foster*, *leverage*, *matters*, *multifaceted*, *practical*, *prioritize*, *quietly*, *steady*, *universally*, with shorter sentences held to roughly 8 to 20 words. (The page flags this list as not yet well sourced.)
- AI: "This matters. The team quietly built a dependable, practical system. It prioritizes clarity. It fosters steady progress."
- Human: "Nobody announced it, but the team rebuilt the sync engine over the summer and it hasn't dropped an order since."

### W5. Pseudo-scientific vocabulary (Grok)
Grok in particular overuses *causal*, *empirical*, *correlate*, and still *underscore*.
- AI: "Chiang's strategy prioritized empirical consolidation of power amid fragmented loyalties rather than ideological purity."
- Human: "Chiang wanted control first and loyalty to his ideas second."

### W6. Copula avoidance: "serves as" instead of "is"
Replacing *is/are/has* with *serves as, stands as, marks, functions as, represents, boasts, features, offers, maintains, refers to*. Studies found a 10% drop in "is" and "are" in 2023 academic text.
- AI: "Gallery 825 serves as LAAA's exhibition space for contemporary art. The gallery features four separate spaces."
- Human: "Gallery 825 is LAAA's exhibition space for contemporary art. It has four rooms."

### W7. Inflated career phrasing
A recent strain of W6: "began his career as", "ventured into politics as a candidate" instead of "was".
- AI: "He ventured into politics as a candidate for the city council in 2019."
- Human: "He ran for city council in 2019."

### W8. Stiff or euphemistic synonyms
The page notes human text uses the plain word more: *wrote* not *authored*, *moved* not *relocated*, *used* not *utilized*, *tried* not *attempted*, *died* not *passed away*.
- AI: "She authored three books before relocating to Lisbon, where she utilized her expertise until she passed away in 2019."
- Human: "She wrote three books, moved to Lisbon, and worked there as a translator until she died in 2019."

### W9. Vague association words
*associated with, in connection with, connected to, in association with*, often stacked, where a plain relationship (taught at, ran, was CEO of) is known or should be found.
- AI: "He later became associated with musical education in Knokke-Heist."
- Human: "He later taught violin at the music school in Knokke-Heist."

### W10. Legacy stock phrases
*stands as, is a testament/reminder, a pivotal/crucial/key moment, underscores its importance, reflects broader, enduring/lasting legacy, setting the stage for, marks a shift, key turning point, evolving landscape, focal point, indelible mark, deeply rooted, forms part of the wider*. (The habit behind them is T1.)
- AI: "The Statistical Institute of Catalonia was established in 1989, marking a pivotal moment in the evolution of regional statistics in Spain."
- Human: "The Statistical Institute of Catalonia was set up in 1989."

### W11. Superficial-analysis verbs
*highlighting, underscoring, emphasizing, ensuring, reflecting, symbolizing, contributing to, cultivating, fostering, encompassing, enhancing, valuable insights, align with, resonate with*, usually as the trailing clause in S6.
- AI: "The temple's colors resonate with the region's natural beauty, evoking enduring faith and resilience."
- Human: "The temple is painted blue, green and gold, which the architects said stand for bluebonnets, the Gulf and the Texas plains."

### W12. Promotional and travel-brochure words (common 2023–2025)
*boasts a, vibrant, rich, profound, enhancing, showcasing, exemplifies, commitment to, natural beauty, nestled, in the heart of, groundbreaking, renowned, featuring, diverse array, breathtaking, seamless*.
- AI: "Nestled within the breathtaking region of Gonder, Alamata Raya Kobo stands as a vibrant town with a rich cultural heritage."
- Human: "Alamata is a market town in the Raya Kobo district, about 600 km north of Addis Ababa."

### W13. Online-presence phrasing
"maintains an active social media presence", "strong digital presence". Rare in human writing before 2024.
- AI: "The mall maintains a strong digital presence, particularly on Instagram, where it actively shares the latest updates."
- Human: "The mall posts its events on Instagram." (Or cut it: it tells the reader nothing.)

### W14. Formulaic opening transitions
*Additionally, Moreover, Furthermore, Consequently, Notably* starting sentence after sentence. The page says this is weak on its own (humans do it in essays), but a run of them adds to other signs.
- AI: "Additionally, Somali merchants played a pivotal role in the coffee trade. Moreover, ..."
- Human: "Somali merchants were also among the first to export coffee."

---

## 2. Sentence construction

### S1. "Not only X, but also Y"
A contrast set up to correct a misconception nobody had.
- AI: "This choice of language is not only dismissive but also unnecessarily harsh and confrontational."
- Human: "Calling their comment 'bogus' was harsh."

### S2. "It's not X, it's Y"
States the subject doesn't have the first quality at all, to land a reveal.
- AI: "The issue here isn't just sourcing—it's framing."
- Human: "I think the framing is the bigger problem."

### S3. "Not X, not Y, just Z"
Listed denials ending in a punchy fragment.
- AI: "Not a career, not a body of work, not sustained relevance — just an algorithmic moment."
- Human: "She's in the news because of one viral video."

### S4. "Y rather than X"
The reversed form, common in 2026 output, and often used for corrective disclaimers (T13).
- AI: "Rather than introducing a new decompiler, REA acts as an interface between AI agents and established analysis tools."
- Human: "REA connects AI agents to existing tools like Ghidra and IDA."

### S5. Negative parallelism across sentences
The same "however, actually" twist spread over two sentences.
- AI: "He hailed from the esteemed Duse family, renowned for their theatrical legacy. Eugenio's life, however, took a path that intertwined both personal ambition and familial complexities."
- Human: "He was born into the Duse acting family but became a painter."

### S6. Trailing participle commentary ("..., highlighting its importance")
A fact followed by a comma and an *-ing* clause that tells the reader what to feel about it.
- AI: "The population stood at approximately 56,998, creating a lively community within its borders."
- Human: "The population was 56,998 in 2008."

### S7. Rule of three
Adjective, adjective, adjective; or three short phrases, used to look thorough. Stronger as a sign where no one would bother (edit summaries, quick notes).
- AI: "The film preserves Nezha's mythological image, magical weapons, and spirit of resistance while reshaping them through contemporary values, modern aesthetics, and digital animation technology."
- Human: "The film keeps the original Nezha story but gives him a modern family drama."

### S8. Triads in "debate" sentences
"Generated debate about X, Y, and Z" (a combination of S7 and T6).
- AI: "The phenomenon has generated debate about authenticity, consent, and the psychological effects of digitally extending personhood."
- Human: "Critics, including the ethicist Carl Öhman, worry that grief bots keep people from mourning."

### S9. Hedging preamble before inflating anyway
Conceding the subject is minor, then claiming significance.
- AI: "Though it saw only limited application, it contributes to the broader history of early aviation engineering."
- Human: "Only three were built."

### S10. Defining a title as if it were a thing ("X refers to")
Opening by defining the topic's name, or treating a list title as a proper noun.
- AI: "The 'List of songs about Mexico' is a curated compilation of musical works that reference Mexico."
- Human: "These songs are about Mexico or set there."

### S11. Uniform medium sentences with only commas and periods
Since late 2026, models told to avoid dashes produce strings of 8–20-word sentences with no colons, parentheses or semicolons. Same rhythm, every line.
- AI: "The update is live today. It improves load times across the app. It also fixes several sync issues. We are grateful for your patience."
- Human: "The update's out. Pages load about twice as fast, and the sync bug that ate drafts (sorry) is fixed."

### S12. Elegant variation (synonym cycling)
A repetition penalty makes the text rename the same thing every time: "the constraints of socialist realism", "Soviet artistic constraints", "state-imposed artistic norms".
- AI: "Yankilevsky, alongside other non-conformist artists... a community of like-minded artists... the Russian avant-garde artists... the diverse yet united front of non-conformist artists."
- Human: "Yankilevsky and the other unofficial artists..." (and then "they", or "the unofficial artists" again).

### S13. Statement plus meaning-of-the-statement
Two sentences where the second only explains why the first matters.
- AI: "The continued appearance of Libyssa in Late Antique itineraries reflects the importance of the location as a route station."
- Human: "Libyssa still appears on Late Antique road maps as a stop."

---

## 3. Punctuation and formatting

### P1. Em dash overuse (2022–Sep 2026)
Em dashes where people use commas, parentheses or colons, often spaced, often to "punch up" a clause. Claude still uses more than professional writers.
- AI: "Ultimately, one of the admins blocked me — not because of the AI usage itself — but because I didn't respond."
- Human: "An admin blocked me because I didn't answer their questions, not because I'd used AI."

### P2. The overcorrection: no dashes, no anything
Newer models hard-coded off em dashes use only commas and periods. The loss of variety is now its own sign (see S11).
- AI: "We made a change. It is a big change. We hope you like it."
- Human: "We changed the home screen: your orders are first now, and offers moved to their own tab."

### P3. Title Case Headings
Capitalizing every main word in headings.
- AI: "## Challenges And Future Directions"
- Human: "## What's still hard"

### P4. Boldface overuse
Bolding every key term, "key takeaways" style, inherited from READMEs, slide decks and sales pages.
- AI: "A **leveraged buyout (LBO)** is characterized by the extensive use of **debt financing**... **private equity firms** and **financial sponsors**..."
- Human: "In a leveraged buyout, a private equity firm buys a company mostly with borrowed money."

### P5. Bold to mark achievements in running prose
Every title, award and employer bolded in a biography or post.
- AI: "She was named the team's **Rookie of the Year** and later became **General Counsel**."
- Human: "She was the team's rookie of the year and later its general counsel."

### P6. Inline-header vertical lists
Bullets that each open with a bold label and a colon, then a sentence.
- AI: "- **Durability:** Unlike roasted meats... - **Portability:** ... - **Ruggedness:** ..."
- Human: "Fried fish kept for days and travelled well, so sailors stocked up before leaving port."

### P7. Lists with bold labels and no punctuation
The same list without the colon.
- AI: "**The Fire Hazard** Cooking with boiling oil on a wooden ship was an invitation to disaster."
- Human: "Ships didn't fry at sea: hot oil on a wooden deck was too dangerous."

### P8. Emoji as bullets or heading decoration
Emoji in front of each heading or list item.
- AI: "🧠 Cognitive Dissonance Pattern: ... 🧱 Structural Gatekeeping: ... 🚨 Underlying Motivation: ..."
- Human: "I think the reviewers are applying the sourcing rule more strictly to my draft than to similar pages."

### P9. Curly quotes and apostrophes where straight ones are the norm
“ ” and ’ in contexts (wiki source, plain text, code-adjacent) where people type " and '. ChatGPT does this; Gemini and Claude mostly don't.
- AI: “It’s the team’s call.”
- Human: "It's the team's call."

### P10. Markdown where it doesn't render
`**bold**`, `## headings`, `[text](url)`, `---` in places that aren't Markdown: emails, wiki source, DMs, plain-text forms.
- AI: "He enlisted on **17 November 1941** and was discharged on **21 June 1947**."
- Human: "He enlisted on 17 November 1941 and was discharged on 21 June 1947."

### P11. Thematic breaks between every section
A `---` or `----` rule after each section, even short ones.
- AI: "## History ... ---- ## Form and construction ... ----"
- Human: plain headings, no rules.

### P12. Title heading repeated at the top
Opening with a level-1 heading that repeats the page or document title the reader can already see.
- AI: "# Pixaroo" at the top of the Pixaroo page.
- Human: start with the first sentence.

### P13. Skipped or misused heading levels
Starting sections at level 3, or using level 1 for every section.
- AI: "= History = ... = Programming = ... = Main Characters ="
- Human: "== History ==" (or no headings for a short piece).

### P14. Headings that hold only other headings
A heading with no text of its own, just subheadings.
- AI: "## Overview / ### Background / ### Context"
- Human: drop "Overview"; start with the background.

### P15. Small tables that should be a sentence
Two-column, three-row tables for facts that read fine as prose.
- AI: "| Metric | Figure | / | Biobanks | 19 | / | Samples | 2 million |"
- Human: "India has 19 biobanks holding about 2 million samples."

### P16. Markdown tables or code blocks pasted into another format
A Markdown table inside a wiki table, or prose wrapped in triple backticks (often labelled "wikitext").
- AI: "```wikitext\n'''Travomate''' is a logistics company...\n```"
- Human: the text itself, no fence.

### P17. Exposed internal citation markup (unambiguous)
Chatbot plumbing left in the text: `:contentReference[oaicite:0]{index=0}`, `oai_citation`, `turn0search0`, `[attached_file:1]`, `[web:1]`, `:::writing{variant="document" id="12345"}`.
- AI: "...matched inflation [oai_citation:1‡en.wikipedia.org](https://...utm_source=chatgpt.com)."
- Human: "...matched inflation, according to the council's 2024 budget."

### P18. Footnote return arrows
The ↩ character pasted from a chat interface's footnotes.
- AI: "1. KLAS Research (2024). Top Performing RCM Vendors. ↩ ↩2"
- Human: "KLAS Research, Top Performing RCM Vendors 2024."

---

## 4. Tone

### T1. Undue significance, legacy and broader trends
Saying how an ordinary fact represents or contributes to something bigger, even for etymology or population figures.
- AI: "This etymology highlights the enduring legacy of the community's resistance and the transformative power of unity in shaping its identity."
- Human: "The Spanish spelled the name Bacnotan." (Then stop.)

### T2. Claims that the subject shaped discussions or debate
Placing the subject "amid broader debates" or "in public discussions".
- AI: "Her campaign against polygamy also contributed to wider discussions about marriage and women's legal protection."
- Human: "Her articles against polygamy were cited when the 1974 marriage law was drafted." (If that's true. If no specific effect is known, leave the claim out.)

### T3. Undue emphasis on media coverage
Proving importance by listing outlets and describing the kind of outlet ("national and regional media", "trade publications", "featured in").
- AI: "Her insights have also been featured in Wired, Refinery29, and other prominent media outlets."
- Human: "In a 2023 Wired interview she argued that AI tutors should be free."

### T4. Undue emphasis on who "identifies" or "lists" the subject
Stressing that a database, CV or website records a fact, instead of stating the fact.
- AI: "His personal website identifies him as a retired Indian Administrative Service officer."
- Human: "He is a retired IAS officer (1982 batch)."

### T5. Superficial analysis
Interpreting plain facts with commentary nobody sourced: what it reflects, symbolizes, celebrates.
- AI: "Citrus blossom motifs celebrate the area's agricultural roots and its vital citrus industry."
- Human: "The windows have citrus blossom motifs."

### T6. Vague attributions (weasel words)
*Industry reports, observers have cited, experts argue, some critics argue, researchers and conservationists, described in scholarship*.
- AI: "The Haolai River is of interest to researchers and conservationists."
- Human: "A 2019 survey by Inner Mongolia University found two endemic fish species in the river."

### T7. Overgeneralizing sources
One or two sources presented as "several publications" or "scholars"; "such as" in front of a list that is actually complete.
- AI: "Toy industry publications such as The Toy Insider and Mojo Nation have presented it as a STEM platform."
- Human: "The Toy Insider called it a STEM toy."

### T8. Ecosystem and conservation filler
For any species, belaboring ecosystem role and conservation even when nothing is known.
- AI: "There is no specific conservation assessment... However, the general health of the Lake Malawi ecosystem is crucial for the survival of this and other endemic species."
- Human: "Its conservation status has not been assessed."

### T9. Promotional, press-release prose
Advert or travel-guide register even when asked to be neutral. Less common since 2024 unless requested, but it lives on in what gets included (awards, praise).
- AI: "TTDC acts as the gateway to Tamil Nadu's diverse attractions, seamlessly connecting the beginning and end of every traveller's journey."
- Human: "TTDC runs state-owned hotels and tour buses in Tamil Nadu."

### T10. Corporate mission language
Restating a company's goals or "commitment" as fact.
- AI: "CEO Allan Kilavuka emphasized the airline's commitment to sustainability, customer focus, and Africa's prosperity."
- Human: "Kilavuka said the airline would replace its oldest jets by 2028."

### T11. Product-copy description
Every design detail paired with what it "imparts" or "reinforces".
- AI: "A sleek, low tail imparts a sense of refined dynamism, while a mid-body line runs seamlessly, reinforcing the car's cohesive and elegant design."
- Human: "The tail is low and the body line runs straight from the headlights to the taillights."

### T12. Gap-filling disclaimers about missing information (2024–2025)
Pointing out that details aren't documented, then guessing what they "likely" are. Personal gaps become "maintains a low profile".
- AI: "While specific information about the fauna of Studniční hora is limited in the provided search results, the mountain likely supports..."
- Human: leave the fauna out, or find a source.

### T13. Corrective framing disclaimers (mid-2026 on)
"Should be treated as X rather than Y", "does not by itself establish", "should be distinguished from", "should not be confused with". Rare before July 2026.
- AI: "Claims concerning its miraculous suspension should be treated as religious tradition rather than as an archaeological explanation."
- Human: "According to local tradition, the stone hangs in the air."

### T14. "It's important to note" (2023–2024)
Didactic asides and safety reminders to an imagined reader.
- AI: "However, it's important to note that these caucuses operate outside the formal ANC structure and their influence may vary."
- Human: "The caucuses have no formal power."

### T15. "It is crucial to differentiate"
Unrequested disambiguation as an instruction.
- AI: "It is crucial to differentiate the AI research company based in Yerevan from these unrelated organizations to prevent confusion."
- Human: "Not to be confused with Robi Axiata."

### T16. Customer-service register
Sounding like a clerk: "carefully reviewed", apologizing for inconvenience one "may have" caused, "If there are specific issues, please point them out and I will try to resolve them."
- AI: "I apologize for any inconvenience my edits may have caused. If there are specific issues that need to be resolved, please point them out to me."
- Human: "Sorry, I broke the table. Fixed now."

### T17. Canned assurance of compliance
Self-reassuring that the work met the standards: "ensured clarity, neutrality and compliance", "refined tone for better encyclopedic style".
- AI: "Improved clarity, flow, and readability of the plot section; reduced redundancy and refined tone for better encyclopedic style."
- Human: "Shortened the plot summary."

### T18. Procedural "while preserving" statements
Reporting what was not changed or what was avoided, as if following a prompt.
- AI: "Removed promotional language and revised the passage to use a more neutral tone while preserving the original meaning and technical details."
- Human: "Removed 'world-class' and 'cutting-edge'."

### T19. Overemphasis on sources being present and reliable
"Added sourced content", "with independent, reliable, secondary sources", instead of saying what the source says.
- AI: "Expanded the article with new sections, added sourced information, references, and internal links."
- Human: "Added his 2014 and 2019 elections."

### T20. Defensive claims about one's own process
Insisting the work is human, verified or "100% verifiable"; calling doubts "unsubstantiated speculation"; urging critics to "focus on improving content".
- AI: "This text was **NOT generated by AI**. It was written entirely by me, manually edited, fact-checked, and refined over several days."
- Human: "I wrote it from the three newspaper articles linked at the bottom. Which claim looks wrong to you?"

### T21. Requesting critics to say exactly what to improve
Asking reviewers for a to-do list instead of engaging with the specific objection.
- AI: "Could you please clarify exactly what needs to be improved so that I can address all concerns comprehensively?"
- Human: "You said the sources aren't independent. The Hindu piece isn't a press release; does that one count?"

---

## 5. Structure

### R1. "Challenges" section with a fixed formula
"Despite its [praise], [subject] faces several challenges..." then a list, then an upbeat close.
- AI: "Despite its industrial and residential prosperity, Korattur faces challenges typical of urban areas, including..."
- Human: "Korattur floods most monsoons because the lake's outflow channel is blocked."

### R2. "Despite these challenges" upbeat ending
Ending with continued thriving or a vital service.
- AI: "Despite these challenges, Amu TV has managed to continue to provide a vital service to the Afghan population."
- Human: "Amu TV still broadcasts from abroad."

### R3. "Future prospects / Future outlook" speculation
Closing with what upcoming initiatives "could" do.
- AI: "Future investments in technology, such as automated navigation systems, and potential further expansions could enhance the canal's efficiency."
- Human: cut it, or state a real plan: "The authority plans a new reservoir, due in 2030."

### R4. Summary endings ("In summary", "In conclusion", "Overall")
Ending paragraphs or the whole piece by restating what was just said. Mostly older models, still seen.
- AI: "In summary, the educational trajectory for nurse scientists typically involves a progression from a master's degree to a PhD... This structured pathway ensures..."
- Human: end after the last new point.

### R5. A "Conclusion" header in a short piece
A labelled conclusion in a comment, email or post.
- AI: "Conclusion: I'm committed to ensuring that all content meets the standards. Let's work together."
- Human: "Happy to change the wording if you can point to the line."

### R6. "X and Y" section titles, especially "Awards and recognition"
Paired headings like "Awards and recognition", "Challenges and legacy", "Background and context".
- AI: "## Awards and Recognition"
- Human: "## Awards" (or fold the one award into the career paragraph).

### R7. Rigid template sections for personal pages
"Welcome To My Page!", "About Me", "My Interests", "My Contributions", "Let's Connect!", "Fun Facts", often with emoji.
- AI: "✨ About Me / 🏆 My Contributions / 💬 Let's Connect! / Happy Editing! 🚀"
- Human: "I'm a pharmacist in Kochi. I mostly fix drug articles."

### R8. Short messages split into titled sections
A reply or comment broken into headed sections or bold-labelled points.
- AI: "**Conflict of Interest:** ... **Notability:** ... **Promotional Tone:** ..."
- Human: one or two paragraphs answering the actual question.

### R9. Notes to the reviewer or "submission statements"
Text addressed to a reviewer explaining why the piece meets the bar.
- AI: "Reviewer note: This draft is a neutral and well-sourced biography... It meets WP:RS and WP:BLP standards and demonstrates clear notability."
- Human: let the content show it; leave the note out.

### R10. Stating the obvious reason for an edit
"Addressing reviewer feedback", "per your request", where the context already says so.
- AI: "Addressed reviewer feedback by improving sourcing, formatting, and neutrality."
- Human: "Added two newspaper sources."

### R11. Abrupt cut-off
Text that stops mid-sentence because generation hit a limit.
- AI: "Final important tip: The ~~~~ at the very end is Wikipedia markup that automatically"
- Human: finish the sentence or delete it.

---

## 6. Chatbot leftovers

### C1. Openers: "Certainly!", "Of course!", "Great question!"
Chat pleasantries pasted into the piece.
- AI: "Certainly! Here's a polished version of your announcement:"
- Human: (delete; start with the announcement.)

### C2. "You're absolutely right!"
Sycophantic agreement.
- AI: "You're absolutely right! The date was wrong."
- Human: "Yes, it was 2019. Fixed."

### C3. Closers: "I hope this helps", "Let me know if...", "Is there anything else"
Sign-offs from the chat.
- AI: "I hope this helps! Let me know if you'd like any adjustments."
- Human: (delete.)

### C4. Offers: "Would you like...", "more detailed breakdown"
The chatbot offering its next service.
- AI: "Would you like help formatting and submitting this, or do you plan to post it yourself? I can guide you step-by-step."
- Human: (delete.)

### C5. "Here is a / Here's a template"
Framing text from the chat.
- AI: "Here's a template for your user page. You can copy and paste this and customize it further."
- Human: (delete.)

### C6. Meta announcements: "In this section, we will discuss..."
Describing what the text will do instead of doing it.
- AI: "In this section, we will discuss the background information related to the topic of the report."
- Human: start with the background.

### C7. Advice to the user left in the text
Instructions meant for the person who prompted it.
- AI: "If you plan to add this to the 'Animal Cruelty Controversy' section, ensure that the content is presented in a neutral tone."
- Human: (delete.)

### C8. Prewriting and suggestions pasted as content
Brainstorm-style advice ("Including photos of the forge would enrich the article...") left in the final text.
- AI: "By leveraging these visual aids – maps, photographs – the expanded article can provide a richer, more immersive picture."
- Human: add the photo, or don't; don't describe adding it.

### C9. Step-by-step tutor voice
"Let's walk through this cleanly", "Step 1 —", "This is not an error."
- AI: "You are exactly where you should be. Let's walk through this cleanly. 🌿 Step 1 — Click the link..."
- Human: "Click 'Start the page' and paste your text."

### C10. "Delete this section before submission"
Process notes from the chatbot.
- AI: "Delete this section before submission. After pasting the article, convert as many items as possible into inline references."
- Human: (delete.)

### C11. Bracketed placeholders
Mad-Libs blanks never filled: [Your Name], [Year], [Founder Names], [Describe the specific section...].
- AI: "Travomate was founded in [Year] by [Founder Names]."
- Human: "Travomate was founded in 2021 by Lina Haddad." (Or leave the sentence out until you know.)

### C12. Parenthetical placeholders
"(Add your channel URL here)", "(If available)", "(if applicable)".
- AI: "Official Website: (If available)"
- Human: the URL, or nothing.

### C13. Date placeholders
"2025-xx-xx" in date fields.
- AI: "access-date=2025-xx-xx"
- Human: "access-date=2025-11-04"

### C14. URL placeholders
`INSERT_SOURCE_URL_01`, `INSERT_WEBSITE_URL_HERE`, or `https://example.com/source1`.
- AI: "[https://example.com/source1 [1]]"
- Human: the real link, or no claim.

### C15. Several versions offered at once
"Here are several paraphrases: 1. Recommended: ... 2. More formal: ..."
- AI: "Here are several neutral paraphrases: 1. **Recommended:** ... 2. **More formal:** ..."
- Human: one version.

### C16. Knowledge-cutoff statements (2022–2023)
"As of my last knowledge update..."
- AI: "As of my last knowledge update in January 2022, I don't have specific information about the current status."
- Human: "I couldn't find anything on it after 2021."

### C17. Refusals and "as an AI language model"
- AI: "As an AI language model, I can't directly add content to Wikipedia for you, but I can help you draft your bibliography."
- Human: (delete.)

### C18. Leaked chat preamble
The model's reply to the user pasted with the content ("Claude responded: That last sentence is the killer...").
- AI: "Claude responded: That last sentence is the killer — you're speaking their language."
- Human: (delete.)

### C19. Tracking parameters from the chatbot
`utm_source=chatgpt.com`, `utm_source=openai`, `utm_source=copilot.com`, `referrer=grok.com` on links. Proves a chatbot found the link, not that it wrote the text.
- AI: "https://www.theguardian.com/sport/...?utm_source=chatgpt.com"
- Human: "https://www.theguardian.com/sport/..."

### C20. Claims of human effort to downplay AI use
"I used AI only to check promotional terms; the text was reviewed by a professional English teacher."
- AI: "The text has been reworked to refine the tone, improve the writing structure, and ensure full compliance with Wikipedia guidelines."
- Human: say plainly what the tool did, or nothing.

---

## 7. Other: citations, wiki markup and meta signs

These are mostly specific to Wikipedia, but the lesson carries: never invent a source, link, number, name or quote.

### O1. Broken external links
Several dead links that archives never saw: they were probably never real.
- AI: "[1] https://www.mesabidailynews.com/2019/virginia-auditorium-history (404, never archived)"
- Human: a link you opened.

### O2. Invalid ISBNs and unresolvable DOIs
Checksums that fail; DOIs that go nowhere.
- AI: "ISBN 978-0-12-345678-0" (bad checksum)
- Human: the ISBN from the book's copyright page.

### O3. DOIs that resolve to unrelated papers
A real-looking DOI attached to a fictional article.
- AI: "C. L. Fortescue, 'Ohm's Law in alternating current circuits,' Proc. IEEE, 1967. doi:10.1109/PROC.1967.6033" (author dead 30 years; DOI is another paper)
- Human: a citation you checked.

### O4. Book citations without page numbers or links
A general textbook cited for a specific claim, no page.
- AI: "Dorf & Svoboda (2010). Introduction to Electric Circuits. Wiley."
- Human: "Dorf & Svoboda (2010), p. 32."

### O5. Book citations whose pages don't say it
Pages given, but the book doesn't support the claim.
- AI: "Goldwater, The Conscience of a Conservative (1960), p. 12" for a claim about Burke the book never makes.
- Human: cite where the claim actually is.

### O6. Malformed reference reuse
The same footnote stamped after every sentence, with broken syntax.
- AI: "...repetitive practice.<sup>[3]</sup> Cognitive rehabilitation specialists...<sup>[3]</sup>"
- Human: one citation where it supports the claim.

### O7. Declared but unused references
A reference list full of entries the text never cites.
- AI: "Cite error: A list-defined reference named 'statnews' is not used in the content."
- Human: cite what you use, drop the rest.

### O8. Outdated access dates
Access dates a year before the edit.
- AI: "access-date=12 December 2024" in a page created December 2025.
- Human: the date you checked it.

### O9. Non-existent categories and templates
Plausible-sounding categories and infoboxes that don't exist.
- AI: "{{Infobox ancient population}}"
- Human: "{{Infobox archaeological culture}}"

### O10. Dropped colon-letter strings
"[[Category people]]" where "[[Category:Living people]]" was meant; "just WP" instead of a policy shortcut.
- AI: "[[Category people]]"
- Human: "[[Category:Living people]]"

### O11. Whole article wrapped in nowiki tags
Pasted in full from somewhere, likely a chatbot.
- AI: "<nowiki>'''Travomate''' is...</nowiki>"
- Human: the text without wrapping.

### O12. Pre-placed maintenance or "declined" templates
A draft arriving with a content-free "submission declined" box or protection tags.
- AI: "{{AfC submission|d|date=January 2025}}"
- Human: no template; submit normally.

### O13. Misquoted policies and made-up shortcuts
Citing guidelines that don't exist or misstate them.
- AI: "Per WP:SOURCEEQUITY, all regional coverage must be weighed equally."
- Human: quote the actual guideline, or make the argument yourself.

### O14. Transcluding banners when merely mentioning them
Dropping a whole template into a comment because it was named.
- AI: (a full "This article has multiple issues" box in the middle of a talk comment)
- Human: "The article is tagged for notability."

### O15. Hyper-detailed change logs
Edit notes that itemize parameter names and markup.
- AI: "Comprehensive formatting update: Corrected infobox parameters (image_size), integrated the market actors diagram..."
- Human: "Fixed infobox image size."

### O16. Pronounced shift in writing style
A person's style jumps from their usual (typos, casual) to flawless and generic; long-time AI users drift with each model generation.
- AI: a user whose talk comments say "pls fix" submits polished, *pivotal*-filled prose.
- Human: write like you usually write.

### O17. Bulk benign edits (permissions gaming)
Many quick, generic rewrites across unrelated pages to raise an edit count. One-directional sign only.
- AI: 50 copyedits in an hour, each "improving clarity and flow".
- Human: fewer, specific edits.

### O18. Model idiolects and content bias
Each model has its own voice (ChatGPT and Grok lean on broader context and length; Gemini and Claude are more concise). Training data skews Western and thins out for smaller languages, where hallucination rises.
- AI: a long, context-heavy, Western-framed summary of an Azerbaijani village.
- Human: what local sources actually say, at the length they support.

---

## 8. Appendix

### What human text does more often (Wikipedia: "Signs of human writing")
- Simple "is" and "has" phrases: "there is a", "it has a".
- Plain words over stiff ones: wrote, moved, used, tried, died.
- Superlatives and definite claims when true: "one of the best", "the only", "the first".
- Qualifiers and intensifiers: "very", "perhaps", "tends to".
- Occasional wordy bits: "as a result of", "in order to", "the fact that".
- The writer can explain any choice or mistake they made.

### Signs that don't work (Wikipedia: "Ineffective indicators")
Don't "fix" these; they are normal in human writing.
- Perfect grammar.
- Mixing casual and formal registers.
- "Bland" or "robotic" prose in general.
- Fancy or academic words in general (only the specific words in W1–W5 matter).
- Transition words on their own.
- Unsourced content, or correct formatting.

### Detection caveats
- AI detectors beat chance but have real error rates.
- People are often no better than chance; heavy AI users do better.
- Human writing is drifting toward LLM habits, so overlap grows.
