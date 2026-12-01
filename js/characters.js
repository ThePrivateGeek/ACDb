/* ============================================
   ACDb - Characters
   ============================================

   The characters of the Assassin's Creed games, for the Characters tab
   (#characters, js/characters-view.js). Characters are not catalog items:
   an item names the characters it shows in its own "characters" field
   (database.js), by their id here.

   Scope: named characters who appear in person (on screen, speaking or
   playable, in the story or a story DLC) in a main, spin-off or handheld
   game. Isu who appear as projections count, and so do the Isu of the
   Staff's simulations in Odyssey's The Fate of Atlantis, the only place
   they appear (the simulations rule under "games" is about characters
   who are real elsewhere). In: playable characters,
   main antagonists and the targets around them, mentors, recurring
   allies, Isu, modern-day characters and the real historical people the
   player meets. Out: unnamed characters, one-scene named characters with
   no further role, multiplayer personas, characters only mentioned or
   only in database entries, and characters from the mobile, browser and
   VR games (until decided otherwise). Also in (from batch 3): the main
   characters of the novels, comics, manga and the 2016 film, with the
   works they appear in as "stories"; and, at the owner's request, Ezio's
   two children from the short film Embers.

   The list grows in batches:
   - the pilot (2026-10-30): the Ezio saga, the Kenway saga, Desmond Miles
     and two Isu (ids 1-25);
   - batch 2 (2026-10-31): the protagonists of the other games and the key
     figures around them, from Origins to Shadows, the Chronicles and
     Layla Hassan (ids 26-48);
   - batch 3 (2026-10-31): the modern-day team and Hytham, and the heroes
     of the novels, comics, manhua and the 2016 film (ids 49-81);
   - the owner's request (2026-10-31): Lydia Frye and Jack the Ripper from
     Syndicate's First World War memories and its expansion (ids 82-83);
   - batch 4 (2026-10-31): Altaïr's world, from Assassin's Creed and
     Bloodlines (ids 84-88);
   - batch 5 (2026-10-31): the Ezio saga's family, allies and enemies, from
     AC II to Revelations (ids 89-102);
   - batch 6 (2026-10-31): Black Flag's pirates, governors and Assassins
     (ids 103-111);
   - batch 7 (2026-10-31): AC III's Templars and Patriots, and
     Liberation's New Orleans (ids 112-122);
   - batch 8 (2026-10-31): Rogue's Colonial Brotherhood and Unity's Paris
     (ids 123-131);
   - batch 9 (2026-10-31): Mirage's Anbar, Alamut and Baghdad (ids
     132-139);
   - batch 10 (2026-11-01): Syndicate's London, and the Frye and Mir
     families (ids 140-155);
   - 2026-11-01: Unity's Marquis de Sade (id 156);
   - batch 11 (2026-11-01): Abstergo's Alan Rikkin and Victoria Bibeau,
     and seven Isu (ids 157-165);
   - batch 12 (2026-11-01): Origins' Egypt and Rome (ids 166-172);
   - batch 13 (2026-11-01): Odyssey's Greece and Valhalla's Norway and
     England (ids 173-191);
   - batch 14 (2026-11-01): the 2016 film's Sofia Rikkin and Joseph Lynch
     (ids 192-193);
   - batch 15 (2026-11-01): Baptiste, Darim, Duncan Walpole, Jacques de
     Molay, Leonidas, Ojeda, and Tsuyu and Alvaro of the manga Tales of
     Iga (ids 194-201);
   - the owner's request (2026-11-08): Sef Ibn-La'Ahad, Altaïr's younger
     son (id 202), Ignacio Cardona of the comic Uprising (id 203), and a
     Cultist of Kosmos standing for Odyssey's Cult (id 204); Arend
     Schut-Cunningham of the comics Assassins and Uprising (id 205); the
     Black Cross, the Templar title (id 206); Kiyoshi Takakura and
     Giovanni Borgia of the comic Assassins (ids 207-208);
   - the owner's request (2026-11-09): Niccolò and Maffeo Polo (ids
     209-210);
   - the owner's request (2026-11-26): the 2016 film's Abstergo inmates
     Moussa, Lin, Emir and Nathan (ids 211-214);
   - the missing leads (2026-11-26): the 28 characters who lead or carry
     a comic and were not on the list, found by the comics audit below
     (ids 215-242; the notes are under "The missing leads");
   - the owner's request (2026-11-28): Flavia and Marcello Auditore, Ezio
     and Sofia's children, from the short film Embers (ids 243-244);
   - the owner's request (2026-11-29): Caroline and Jennifer Scott,
     Edward Kenway's wife and daughter (ids 245-246);
   - the owner's request (2026-11-29): Natakas and Elpidios, Darius's
     son and Kassandra's son, from Odyssey's Legacy of the First Blade
     (ids 247-248);
   - the owner's request (2026-11-29): Anna, Nadya and Innokenti
     Orelov, Nikolai Orelov's wife, daughter and son, from the comics The
     Fall and The Chain (ids 249-251);
   - the owner's request (2026-12-01): Varin and Rosta, Eivor's
     parents, her cousin Bárid mac Ímair and his son Sichfrith (Wrath of
     the Druids), and Svala, Valka's mother (ids 252-256).
   - the owner's request (2026-12-01): Petruccio Auditore, Charles
     Dorian, Stentor, Tessa Kenway and Mary Lynch, the rest of the strong
     family candidates on AppleSBTW's chart (ids 257-261).
   Still to come: more allies and targets from the games.

   Characters (keys in this order; the list itself is in id order):
     id        permanent number, the next one is the highest + 1. Items
               point at it, so never change or reuse one, even after
               deleting a character
     name      full name as Ubisoft writes it, accents included. The page's
               address is its slug with accents folded:
               #characters/ezio-auditore-da-firenze
     aka       other names visitors know them by (search finds them; shown
               on the card and the page). Optional. Not needed for a name
               already inside the full name ("Ezio")
     group     "assassin", "templar", "isu" or "other" (allies,
               pirates, everyone else): the side they're known for, which
               is where their main story leaves them (Edward Kenway and
               Adéwalé start as pirates, Claudia joins in Brotherhood, Shay
               leaves the Assassins). The Characters tab's faction chips.
               The wiki's infoboxes put some allies (Leonardo, Caterina
               Sforza, Sofia, Washington) under the Assassins; its own
               articles and Wikipedia call them allies, so "other". Precursor orders
               count as their successors (the Hidden Ones as Assassins,
               the Order of the Ancients as Templars) once they're added
     historical  true for a real historical person
     born      birth year as display text: "1459", "c. 1680", "85 BCE",
               the year the games use (Charles Lee 1731, where history
               says 1732 New Style). Left out when not known
     year      places the character in story order: the in-story year the
               player first sees them in a game (negative for BCE), not
               counting a cameo in another character's story (Haytham
               Kenway as a boy at the end of Black Flag). Not the birth
               year, so Desmond Miles sits in Modern Day. The Isu take
               -75000: Valhalla's visions show them in their own age,
               before the catastrophe. Era headings come from READING_ERAS
               (js/reading-orders.js)
     image     the portrait, images/characters/<slug>.webp: official
               Ubisoft art of the character as the games show them (a
               render, a database portrait or promo art, a screenshot only
               as a last resort), cropped to head and shoulders at 3:4 and
               saved as a 300x400 WebP with tools/make-portrait.py. Never
               fan art, cosplay or photos of merchandise. A character of
               the 2016 film uses a still, poster or frame of the film:
               Ubisoft licensed it (the owner's call, 2026-11-26)
               Optional: without one the tab shows the emblem
     games     the games they appear in person, names exactly as in GAMES
               (js/games.js), main, spin-off and handheld games only, in
               release order; a story DLC counts as its game. A remake
               counts when a source confirms the character. Not counted:
               flashbacks, voice only, videos, the Helix menu, paintings,
               corpses, visions of future Assassins, and Isu or Abstergo
               simulations in DLC (Ezio in Valhalla, Desmond's body in
               Black Flag)
     stories   where they appear outside the games, as display text:
               "Comics: Assassins, Uprising", "Novel: Heresy", "Film:
               Assassin's Creed (2016)". Required for a character in no
               game (the card shows it instead of a games count); optional
               for the others (Juhani Otso Berg is in games and comics).
               Search finds it
     family    relatives who are characters too, as {"id", "relation"}:
               what the relative is to this character ("father", "twin
               sister", "great-niece"; the list is FAMILY_RELATIONS in
               tools/validate-catalog.py). Optional. Both sides list each
               other, so every page reads right (Jacob: Ethan Frye
               (father); Ethan: Jacob Frye (son)); the validator checks
               it. The page shows a Family row of links and, when three
               or more of the family are here, a family tree drawn from
               the same links (js/family-tree.js; run
               node tools/test-family-tree.mjs after changing any).
               Spoilers (the owner's call, 2026-11-27): a link a game
               keeps back as a reveal may be added once that game is
               five or more years old (Odyssey and Valhalla now; Mirage
               and Shadows not yet). Descriptions stay spoiler-free
     description  one or two spoiler-free sentences, 300 characters at
               most, written for ACDb (never copied from the wiki): who
               they are when the player meets them, not what happens to
               them. Their side is fine to state, even where a game keeps
               it back for a while (Haytham Kenway, Shay Patrick Cormac):
               the box, the store page and their figures all say it
     aside     a line after the description on the character's own page
               only (not the card, the share text or the search), for the
               rare wink. Optional. A link to another site is written
               [words](https://address) and opens in a new tab. Easter
               eggs (the owner's idea, 2026-11-27), kept to a handful so
               finding one stays a surprise: Dag, Altaïr, Leonardo da
               Vinci, Mario Auditore, Ratonhnhaké:ton and Kassandra

   Items (the "characters" field in database.js): the ids of the
   characters an item shows or tells the story of. Figures, statues and
   busts of them; collector's editions whose statue or figurine is them;
   replicas of their own weapons and gear; art prints and posters of
   them. Not: art books, soundtracks, guides, or items about a whole game.

   Novels and comics (the owner's call, 2026-11-26; before it, main
   characters only): the lead, and every named character on this list
   with a real part in the story: they act or speak in it and the plot
   would change without them. Not: a cameo, a name in passing or a
   flashback glimpse. A collected edition lists the cast of all it collects.

   Order: an item's list is in order of importance to that item, the
   lead first, then the others by their weight in the story (not by id
   or A to Z). The item window shows only the first six of a list longer
   than eight, behind "Show all N" (js/modal.js), so the first six are
   the ones most visitors see.

   The novels were gone through under this rule on 2026-11-26 (the
   comics follow below), from the wiki's plot summaries, Access the Animus'
   chapter summaries and Wikipedia; nobody read the books themselves.
   Calls made then:
   - A lead is whoever tells the story: Élise in the Unity novel, Henry
     Green in Underworld, Hytham in The Golden City.
   - An Isu who speaks to the hero in one scene the ending turns on is
     in, last: Minerva (Renaissance, Fate of the Gods), Jupiter
     (Revelations).
   - Revelations: Altaïr is in (his memories run through the book); the
     people inside those memories (Abbas, Maria Thorpe, the Polos) are
     flashback glimpses and out. Ezio's children Flavia and Marcello are
     in, at the owner's request (2026-11-28; see their note below).
   - Left out as cameos or unconfirmed: John Pitcairn (Forsaken), Pierre
     Bellec (Unity novel), Juhani Otso Berg (Heresy, a projection),
     Ethan Frye (The Magus Conspiracy), Ezio (the Shao Jun
     novels: mentioned only in The Ming Storm, unconfirmed in The Desert
     Threat).
   - The film novelization ends with "Regressions", a short Animus
     story for each of four Abstergo inmates (Subjects Nathan, Moussa,
     Emir and Lin), so after the film's cast it lists the four inmates
     (ids 211-214), then their ancestors: Baptiste, Shao Jun, Yusuf
     Tazim and Duncan Walpole. The owner
     checked the Penguin edition in the catalogue, which has all four
     (2026-11-26; the wiki had Shao Jun as mentioned only).
   - The owner's calls (2026-11-26): the one-scene Isu stay; Randvi
     stays on Geirmund's Saga though she has one line there, and Valka
     (the seer whose prophecy Geirmund recalls) and Hytham, one scene
     each, go on it too; the
     gamebook La Route de la Soie lists Basim, who sends the heroes on
     their quest in one scene, and Hytham, who is beside him in it.
   - Fate of the Gods' Styrbjörn the Strong is a tenth-century Swedish
     prince, not Valhalla's Styrbjorn (id 190).

   The comics were gone through the same way, issue by issue
   (2026-11-26): first the ones that had no characters at all,
   then the series that listed only their lead, then the rest, from the
   wiki's issue pages, Access the Animus' summaries and reviews, and for
   Uprising the scans the read links open. A collected edition's list
   is the union of its issues'. Calls made then:
   - Forgotten Myths is carried by Norse Isu (Baldr, Loki, Odin), none
     of them on this list, so issues 1 and 2 have no characters. Issue
     3 and the collected edition list Basim: he closes the series on
     its last page, shutting the book of myths, the scene its frame
     turns on (the one-scene rule above). The rooftop Assassin on that
     page is Arno to Access the Animus and unnamed to the wiki: left
     out.
   - The Hidden Codex: its leads, the monk Edward and Niels, are not on
     this list, so Hytham comes first, then Eivor, Alfred (one scene,
     but he set the plot going) and Sigurd (a small part in person).
   - Visionaries has no characters: its stories are non-canon, with
     casts of their own. Its "Altaïr" is a robot eagle and then a giant
     robot, and its "Minerva" a pilot, namesakes only. "Powder" (issue
     3) was checked from its preview pages alone.
   - The 2016 Free Comic Book Day issue: Charlotte ("The Chair"), then
     Albert Bolden and the Black Cross ("Great Wall"), tagged as on the
     Templars issues. Galina is not in it.
   - The 2021 Free Comic Book Day issue: Li E, from Dynasty's first
     chapter. Blood Brothers' first chapter only mentions Ivarr and
     Halfdan.
   - Awakening retells Black Flag with changes, so its cast was checked
     against the manga, not the game: no Vane, Rackham, Anne Bonny or
     Haytham. Issues 1 to 6 are volume 1, chapter for issue. Nobody
     sums up volume 2 chapter by chapter, so it lists only those a
     review or Shueisha's blurb puts in a scene (Thatch, Ah Tabai,
     Hornigold, Rogers). Left out as unconfirmed: Mary Read and Torres
     in volume 2, Rogers in issue 3, Adéwalé outside issue 4, and
     Bartholomew Roberts everywhere (on the wiki's cast list, in no
     summary).
   - Forgotten Temple, volumes 1 to 7 (episodes 1 to 51): Edward alone.
     The others on this list are mentions, flashbacks, cameo pictures
     or Animus projections there (Ezio in episode 13, Mary Read in 34).
     Adéwalé has a real scene in episode 93, for a later volume.
   - Dynasty: Li E alone; it has no modern day and no one from the
     games.
   - Blade of Shao Jun: Kiyoshi Takakura is on all four volumes, on one
     short scene in volume 1 and one told by Mari in volume 3. Ezio is
     out: Shao Jun only remembers his words. The modern-day faces in
     its pictures (Lin, Callum Lynch, Galina, Desmond) are glimpses.
   - Conspiracies: Tomo is in volume 2's last scene, as "Dr. Florent
     Carpentier", and the ending turns on him. Bloodstone: Warren Vidic
     has one scene in volume 2 (1964). Eddie Gorm is only mentioned in
     Bloodstone; William Miles, Daniel Cross and Alan Rikkin are on
     the wiki's cast lists but mentioned only.
   - The Fall and The Chain: Warren Vidic is on issues 1 and 3 and The
     Chain (the wiki only). William Miles is a voice on the phone and
     Alan Rikkin the addressee of an email: out.
   - The French albums: volumes 1 to 3 list the modern-day cast with
     Desmond (Lucy throughout; Vidic, Subject 16, Altaïr and Al Mualim
     in volume 1; Shaun and Rebecca from volume 2; Jonathan Hawk from
     volume 3; William Miles for the desert flashback whose riddle
     volume 2 turns on). Volume 4 has Desmond, Shaun and Lucy handing
     over to Hawk, and Alan Rikkin runs Abstergo's side of volumes 4
     to 6 (the wiki only). Left out: Malik (one brief scene in volume
     1), Ezio (Desmond enters his memories on volume 1's last page) and
     Rebecca in volume 4 (in one panel, silent).
   - Brahman: Juhani Otso Berg, for the closing scene where he names
     himself.
   - The 2007 webcomic: Al Mualim is only a voice in its captions: out.
   - Assassins: the ancestor comes before Galina where the issue is
     mostly theirs. Ezio is on issue 12 (he teaches Giovanni and sends
     Hiram on his mission, in a memory). Juno is only mentioned.
   - Templars: Berg is on issue 5 for its closing scene. In issues 6 to
     9 André relives Jan van der Graff, not Albert Bolden, who is only
     mentioned there.
   - Reflections: Berg frames every issue from his study, so he is on
     all four, last; Maria Thorpe is on issue 2.
   - Uprising: Berg has a real part in every issue. Albert Bolden is on
     issues 7 and 8 (the memories Berg relives), André on 1 to 3 and 8,
     Juno on 4 and 9 to 12, and Minerva on 4 for the memory in which
     she argues with Juno. Simon Hathaway is a silent face in issue 2:
     out.
   - The Black Cross's own entry (the owner's call, 2026-11-26) goes
     wherever the masked figure acts, straight after whoever wears it,
     and still names no one: Templars 1 to 5 and volume 1, the 2016 Free
     Comic Book Day issue, Uprising 1, 2, 7 to 10 and 12 and its three
     volumes. Not on Uprising 11 (Berg wears the coat and does nothing
     as the Black Cross) or Templars 6 to 9, whose holders are not on
     this list.
   - Origins (comic): Cleopatra's frame opens every issue, so she is on
     all four; Julius Caesar on issue 1. It has no modern day.
   - Locus: Evie Frye and Henry Green are with Tommy in every issue;
     Abberline is confirmed for issue 2 only; Victoria Bibeau is on
     issue 3, by video call. Jacob Frye is only mentioned.
   - Song of Glory: Sigurd, Styrbjorn and Dag are in all three issues;
     Basim closes issue 3 (the one-scene rule).
   - A Soar of Eagles: Fuladh leads and Roshan is second (the owner's
     call, 2026-11-26: his homeland, his duel, and the blurbs name him
     first). Basim is a closing picture in issue 3: out.
   - Unchanged after checking: Blood Brothers (no Ubba), Tales of Iga
     volumes 1 and 2 (Naoe and Nobunaga come in volume 3), the 2007
     comic, the Valhalla webcomic and the Vinland Saga crossover.
   - Found plainly absent and removed on the owner's word (2026-11-26):
     Tom Stoddard (Assassins 5, all modern day), Bayek (Origins 2; he
     is in no issue, only the recap text), Kiyoshi Takakura (Uprising
     2) and Galina Voronina (Uprising 3, she stays in Berlin).
   - To check again when the comics are to hand (the owner's call,
     2026-11-26: they stay meanwhile). These rest on the wiki alone:
     Warren Vidic on The Fall 1 and 3 and The Chain, Alan Rikkin on the
     French volumes 4 to 6, and Evie Frye and Henry Green on Locus 4.
     William Miles on the French volume 2 is one flashback scene.

   The missing leads (2026-11-26, ids 215-242): the audit above could
   only tag characters on this list, so several comics showed their
   supporting cast but not their lead. The owner chose the 28: 19 leads
   and co-leads and nine key figures (Odin, Maxime Gorm, An Lushan, Kody
   Adams, Violet da Costa, Elijah, Mark Antony, Caesarion, Gull); the
   wider supporting cast waits. Four researchers, one per group, from
   the wiki's mirror, Access the Animus, Wikipedia, publishers' pages
   and reviews; two of them read the scans the read links open (The
   Hidden Codex, Blood Brothers, Song of Glory, Forgotten Myths, and
   Assassins, Templars, Locus and Uprising, mostly as OCR). Their
   reports are kept outside the repo. Where this changes a comics note
   above (Forgotten Myths 1 and 2, The Hidden Codex, Templars 6 to 9,
   the lead-only series), this is the later word. The owner's calls,
   all on 2026-11-26:
   - Names. "Brother Edward" for the monk of The Hidden Codex: the book
     and both publishers say "Edward", Eivor says "Brother Edward" once,
     and it cannot be taken for Edward Kenway. "Niels", with the wiki's
     "Niels Gunnarsson" as aka: the book says only Niels (as for Naoe).
     "Hattori Hanzo" without the macron, as Ubisoft, VIZ and the game's
     dialogue write it (the wiki and Wikipedia: Hanzō). Masato Yagyu:
     Shueisha prints the reading, and "Yanao Seijin" in Titan's volume 1
     blurb is a misreading of the same kanji. Lisa Huang as VIZ has her
     (the wiki's page is Kō Risa; "Lisa Yang" was never printed). Odin,
     as the database and Ubisoft's marketing have him; the Æsir call
     him Havi. Alekseï Gavrani with the diaeresis (Titan's blurb).
     Elijah has no surname in any source.
   - The Norse Isu (Baldr, Loki, Odin) come in under "isu", with
     Valhalla as their game, like the Isu of The Fate of Atlantis. Loki
     and Odin are in the Asgard and Jotunheim arcs, and Odin walks
     through Eivor's visions. Baldr counts for Valhalla on Dawn of
     Ragnarök alone, where he is on screen only as Surtr's unconscious
     captive (the owner's call). Who Odin, Loki and Týr are reborn as
     is Valhalla's reveal: it stays out of names, descriptions and
     Family rows, so Loki has no link to Basim or Aletheia and Odin
     none to Eivor. Mirage is not counted for Loki (a recording at its
     ending, itself the reveal). Loki is Odin's blood brother by oath,
     not kin: no link. Baldr is Odin's son (the database, Ubisoft's
     Dawn of Ragnarök blurb, the comic).
   - Sides. Jan van der Graff is "other": Napoleon's agent for three
     issues, a Templar only from the last (as for Hornigold), and that
     he becomes the next Black Cross stays out. Lisa Huang is an
     Assassin: Shao Jun's descendant, sworn in on the last pages (as
     for Callum Lynch). Maxime Gorm is a Templar: Bloodstone opens with
     him leading an Abstergo raid (Conspiracies states no side). An
     Lushan is a Templar: Tokyopop's blurb gives him "ties to the
     Knights Templar" and the manhua's own card files him under "The
     Order", though he breaks with the Golden Turtles in the story.
     Mark Antony is "other" (the comic never ties him to the Order; a
     tabletop scenario does). Caesarion, Gull, Elijah and Sean Molloy
     are "other" and what they turn out to be stays out: Caesarion's
     ending, Gull's nature (issue 3), Elijah as a Sage, Sean's months
     on the Templars' side. Violet da Costa is a Templar and her second
     loyalty stays out, though Uprising's own character card prints it.
     Fujibayashi Nagato and Hattori Hanzo are Assassins (the Kakushiba
     ikki), as Tsuyu is.
   - Games. Caesarion counts for Origins: a small, silent child beside
     Cleopatra in the closing Rome cutscene (as Arno counts for Rogue),
     so year -44. Violet da Costa: Rogue's modern day and Syndicate's
     cutscenes; Unity has only her files. Nagato and Hanzo: Shadows
     (Nagato from the 1579 training memories, with Naoe's year; Hanzo
     from 1581, and Claws of Awaji). Mark Antony is only named in
     Origins; Hannah Mueller is only talked about in AC III, Jot Soora
     only named in a Rogue file, Elijah only in files.
   - Years and births. No source dates The Hidden Codex ("late 870s" on
     the wiki): 878. None dates Awakening's present day: 2013, when the
     manga ran beside Black Flag. Hanzo c. 1542 (Wikipedia; the wiki's
     copy of the Shadows database says "around the 1545s"). Yan Jiming
     730, from the manhua's own card, like Li E. Kody Adams 1991 (the
     wiki, citing the Essential Guide) and Violet 1988 (the wiki and
     Wikipedia). Left out as uncited: Sean Molloy 2001, Elijah c. 2005,
     Hannah Mueller "1970s", Ulf c. 846, Nagato c. 1538, Lisa 2001.
     Gull's 870 and Noa Kim's 2023 are the wiki's alone. Nagato counts
     as historical though the game's own database doubts he existed.
   - Family. Maxime Gorm is Eddie Gorm's grandson: every source's word,
     used though he relives him. Tomo is not Gavrani's descendant (one
     Titan blurb says "ancestor"; the story has him reliving stored
     data): no link. Hiram Stoddard is the ancestor of Tom Stoddard and
     of Charlotte, who relives him in Assassins 11 to 13. Jan van der
     Graff is the ancestor André relives (the surprise that ends
     Templars 6) and Albert Bolden's too (the wiki says great-
     grandfather, citing no issue). Elijah is Desmond's son, known from
     Syndicate's files before the comic, and so William Miles's
     grandson. Accipiter is Aquilus's cousin and the ancestor Hawk
     relives in volume 3. Nagato is Naoe's father and Tsuyu's husband.
     Caesarion's father is Julius Caesar, as the game and the comic
     have it. The Stensson brothers are listed as brothers (the wiki
     makes both the adopted sons of Sten Blueshield). Noa Kim's other
     ancestors are a late reveal and left out.
   - Tags. A new lead goes first: Brother Edward and Niels on The
     Hidden Codex, Ulf and Björn on Blood Brothers, Baldr and Loki on
     Forgotten Myths (Odin on issue 1 only), Masato on Awakening 2 and
     6 (both almost all present day), Nagato on Tales of Iga volume 1
     (in every chapter; Tsuyu keeps volume 2, with Hanzo second). The
     others keep their lead: Tomo on Bloodstone, Tommy Greyling on
     Locus, Edward Kenway on Forgotten Temple, Desmond on the Accipiter
     album, Li E on Dynasty, Shao Jun on her manga, with the newcomer
     second or by weight. Hiram goes before Giovanni Borgia, being the
     ancestor relived.
   - The Black Cross entry now goes on Templars 6 (Solomon Bolden, not
     on this list, wears the costume against the pirates: last) and 9
     (Jan, masked, straight after him), and on volume 2.
   - Elijah is on Uprising 11 and 12 and volume 3 only: in 1, 4, 8 and
     10 he is on the page but neither speaks nor acts.
   - Sean Molloy is on the three Last Descendants novels too (the
     wiki's chapter summaries; nobody read the books).
   - Not tagged: Noa Kim on Forgotten Temple volume 5, Yan Jiming on
     Dynasty 5 and 6 and either of them on the 2021 Free Comic Book Day
     issue's Dynasty chapter, Hannah Mueller on The Chain, Odin on
     Forgotten Myths 2 and 3, Masato on Awakening 3 and 4, Hiram on
     Assassins 14, Violet on Uprising 3, 5 to 7 and 9.
   - Thin but tagged, under the generous rule: Maxime Gorm on
     Conspiracies 1 (its last page), Caesarion on Origins 2, Masato on
     Awakening 1 and 5, Violet on Templars 5 and Uprising 8 and 11, the
     Stensson brothers on the 2021 Free Comic Book Day issue (the
     sampler itself was not seen).
   - Portraits, picked by Claude for the owner to review; candidates
     are kept with the reports. Game art: Loki (a Valhalla screenshot,
     with the face the game gives him), Odin (Ubisoft's concept art of
     the hooded wanderer; the Dawn of Ragnarök renders show Havi with
     Eivor's face and are avoided), Violet da Costa (her Syndicate
     render), Nagato (Ubisoft's cinematic trailer), Hanzo (a Shadows
     cutscene), Caesarion (the game's child model, 160px, scaled up;
     the comic's hooded youth gives his ending away). Baldr uses
     Forgotten Myths art: his game images are a 55px render and a
     bruised, red-lit captive. Comic, manga and manhua art for the
     rest: panels from the scans (Brother Edward, Niels, the Stensson
     brothers, Elijah from Uprising 4, scaled up), the wiki's panels and
     cut-outs (Gull, straightened; Masato, Noa Kim, Lisa, Kody, Hiram,
     Jan, Mark Antony, Hannah, Accipiter, Jot Soora), the manhua's
     official character art (Yan Jiming, An Lushan), the Bloodstone
     volume 1 cover (Gavrani) and the Essential Guide's illustration
     (Sean Molloy). Maxime Gorm has no usable art: the emblem.

   Disputes: whenever sources disagree (a birth year, a side, a family
   link, whether a game counts), flag it to the owner, who decides. Don't
   settle it yourself, and record the owner's call in these notes.

   Sources: the Assassin's Creed Wiki, read through its Access the Animus
   mirror (Fandom refused automated reading), checked against Wikipedia
   (real people, game plots and casts), Ubisoft and the press. Two
   researchers checked every name, side, birth year, first appearance and
   game on their own (2026-10-30). Both read the same wiki, so a fact
   only the wiki gives has one source. They agreed except on these,
   settled as follows:
   - Births: Sofia 1476 (Revelations' database; the Encyclopedia says
     1473); Cesare 1475 as the games have it (history: 1475 or 1476).
   - First seen: Rodrigo 1476, beside Uberto at Giovanni's execution (one
     researcher had 1478, San Gimignano); Caterina 1481 (the wiki only).
   - Left out until a scene is confirmed: Minerva in Brotherhood and
     Revelations, Juno in Revelations (voice only in The Lost Archive),
     Altaïr in AC III, Haytham in Black Flag Resynced (one wiki page),
     Washington's 1752 Mount Vernon scene in Rogue (the wiki only; Rogue
     itself is in, from the wiki and Wikipedia's character list).
   - Black Flag Resynced: Edward and Blackbeard (Ubisoft, Wikipedia, the
     wiki); Adéwalé from Ubisoft's fan kit art and a press cast list,
     though Freedom Cry was cut. It has no modern day, so no Desmond or
     Juno.
   - Shay is not in Unity: its opening shows an unnamed hooded killer.
   - Altaïr is in AC II: Desmond's vision of Altaïr and Maria in Acre.
   Batch 2 (two more researchers, 2026-10-31), settled as follows:
   - Names: Bayek of Siwa (the wiki's page is "Bayek"); Aya, known later as
     Amunet (the wiki's page), which her statues use; Sigurd Styrbjornsson
     (wiki, Wikipedia; Ubisoft also writes "Styrbjornson"); Basim Ibn
     Ishaq (Ubisoft, Wikipedia; the wiki writes "ibn"); Naoe (Ubisoft; the
     wiki's page is "Fujibayashi Naoe"); Nikolai Orelov (the game's
     "Nikolaï" is a misspelling).
   - Sides: Eivor with the Assassins (she takes the Hidden Ones' blade
     and creed; both researchers). Kassandra, Sigurd and Cleopatra under
     "other": none is sworn in (the wiki's text, against its infobox for
     Cleopatra and Sigurd). Alexios under "other" too: as a player
     character he is a mercenary like Kassandra, and his items show him
     so; the canon story's twist about him is left alone, as is his alias.
     Julius Caesar with the Templars (the Order of the Ancients; both).
   - Births: Kassandra 458 BCE and Alexios 451 BCE (the wiki and Wikipedia;
     the game implies 453 and 446); Shao Jun 1505 (the wiki and the
     Essential Guide; Chronicles: China says 1506). Arbaaz Mir's and
     Nikolai Orelov's are not known.
   - First seen: Kassandra and Alexios 431 BCE, as the story's dates are;
     their childhood scene is undated. Eivor and Sigurd 855, the prologue
     (Wikipedia and one wiki page; another says 856). Arno and Élise 1776,
     the Unity prologue. Yasuke 1581: his 1579 arrival isn't shown.
   - Games: Kassandra is in Valhalla through the free crossover story "A
     Fated Encounter"; Arno is in Rogue as the boy in its last memory.
     Left out with one source only: Roshan in Valhalla's free quest
     "Shared History", Élise as a child in Rogue, Sigurd in Dawn of
     Ragnarök. Shao Jun is not in Chronicles: Russia (only her memories).
   Batch 3 (two more researchers, 2026-10-31), settled as follows:
   - Names from the works, not from the brief: Owen Meyers and Javier
     Mondragón (Monroe is their teacher; the wiki's Javier Ortiz is
     someone else); Numa Al'Khamsin, called El Cakr; Niamh of Argyll (the
     wiki's "Niamh" is a druid in Wrath of the Druids); María; André "Dre"
     Bolden. The Templars comic has two leads, Darius Gift (Ubisoft's
     blurb) and Albert Bolden (the reviews); both are in. Dynasty's lead is
     Li E (Zhang Xiaojing is not in it).
   - Sides: Lucy Stillman and Daniel Cross are Templars, as the end of
     their stories leaves them (the same rule as Haytham). Quila and
     Tommy Greyling are allies, never sworn in. "The Black Cross" is kept
     out of every name: it is the 1927 arc's mystery and, for Otso Berg,
     a later twist. The title has its own entry (id 206, 2026-11-08),
     which names no holder.
   - year for a character in the games is still where a game first shows
     them (Vidic 2012, not Bloodstone's 1964; Berg 2014, Rogue); for the
     others, where their own story first shows them (Callum Lynch as a
     boy in 1986, Tomo as a child in 2000). Hytham is a Hidden One of 872,
     not a modern-day character.
   - Left out with one source only: Hytham as a boy in Mirage, Li E as a
     historical person. Left out as voice only or unconfirmed: Shaun in
     Unity, William Miles in Valhalla's The Last Chapter, Vidic in
     Brotherhood, Berg's faceless multiplayer scenes, Daniel Cross in
     Revelations.
   - Disputed years: Quila 1534 (#8; another source 1536), Pierrette 1851
     (the main story; one source 1848), Simeon Price 1852, Eddie Gorm
     1931. Birth years given by the wiki alone: Charlotte, Owen, Javier,
     Li E; Aguilar's (1455) is uncited, so it is left out.

   Portraits (2026-10-31): two researchers collected official art; every
   candidate they found stays in the session scratchpad for re-picking.
   - Renders on the Assassin's Creed Wiki (credited to Ubisoft, though
     most give no source): Ezio, Altaïr, Desmond (sent by the site owner),
     Leonardo, Rodrigo, Cesare, Lucrezia, Machiavelli, Giovanni, Claudia
     (Brotherhood); Edward, Adéwalé (260px, scaled up), Blackbeard (Black
     Flag); Haytham, Connor, Achilles, Charles Lee (AC III); Shay (Rogue);
     Juno (Brotherhood). Altaïr's and Connor's hoods hide their eyes, as
     in all their official art. The owner preferred these Black Flag
     renders to the fan kit's art for Adéwalé and Blackbeard, whose bright
     sky backgrounds stood out.
   - In-game database portraits: Caterina, Mario (AC II, 256px wide,
     scaled up), Aveline (Liberation Remastered), Washington (AC III,
     240px, scaled up), Sofia (Revelations, 120px, scaled up; the owner's
     choice over a screenshot). A bigger source would improve the scaled
     ones.
   - A screenshot, where no render shows the face: Minerva (AC II's
     Vatican vault, a glowing hologram).
   Batch 2 portraits (two more researchers, 2026-10-31; candidates kept
   in the scratchpad's portraits2 folder):
   - Ubisoft's Shadows fan kit: Naoe, Yasuke (helmeted; the owner's
     choice over a trailer close-up). Ubisoft's Chronicles turnaround
     sheets (one figure cropped): Arbaaz Mir, Nikolai Orelov.
   - Renders and promo art on the Assassin's Creed Wiki: Bayek, Aya,
     Cleopatra, Julius Caesar (Origins); Kassandra, Alexios (Odyssey);
     Eivor (the female Eivor), Sigurd (database render, 260px, scaled up;
     Valhalla); Roshan (Mirage); Arno, Élise (Unity); Jacob,
     Evie, Starrick, Henry Green (Syndicate); Shao Jun (the Chronicles:
     China cover art).
   - Sent by the site owner: Basim (a Mirage render, 240px, scaled up;
     kept as portraits2/basim/owner-supplied.png).
   - A close-up from Shadows' cutscenes: Oda Nobunaga. A screenshot:
     Layla Hassan (Origins; no render of her exists).
   Batch 3 portraits (candidates kept in the scratchpad's portraits3):
   - Renders on the Assassin's Creed Wiki: Lucy, Shaun, Rebecca (AC II and
     Brotherhood looks), William Miles, Warren Vidic (his AC III look),
     Daniel Cross (AC III); Hytham (Discovery Tour: Viking Age); Juhani
     Otso Berg (Syndicate's database image).
   - A Revelations screenshot: Clay Kaczmarek (no render exists).
   - The film's official stills: Aguilar, María; Callum Lynch from a
     cut-out of one (the owner's pick, candidate 3).
   - Comic art (covers, panels, cut-outs): Charlotte, Galina, Quila, Tom
     Stoddard, Albert and André Bolden (Templars), Jonathan Hawk and Numa
     Al'Khamsin (Les Deux Royaumes), Aquilus (the Encyclopedia), Eddie
     Gorm, Tommy Greyling, Li E (Tokyopop's Dynasty vol. 2 cover).
   - No usable art, so the emblem: Darius Gift, Tomo, Simon Hathaway, Owen
     Meyers, Javier Mondragón, Pierrette Arnaud, Simeon Price, Geirmund
     Hel-hide, Niamh of Argyll.
   Batch 4 (two more researchers, 2026-10-31), settled as follows:
   - Al Mualim is an Assassin, the Mentor: both researchers found him
     secretly allied with the Templars, never sworn in (Wikipedia: he
     "betrayed both the Assassins and Templars"). He is historical, the
     games' Rashid ad-Din Sinan, born 1135 as the games have it (history:
     1131 or 1135).
   - Maria Thorpe is "other": she starts as a Templar and leaves them in
     Bloodlines, but only the wiki says she joins the Assassins, and no
     game shows it (the same rule as Quila). Born c. 1160: the wiki says
     1161, Wikipedia's character list 1160. In AC II through Desmond's
     vision of Altaïr and Maria in Acre (the wiki and a player's account;
     Wikipedia doesn't name her).
   - Left out until a scene is confirmed: Abbas Sofian in Assassin's Creed
     (the wiki and an IMDb voice credit, but no one could name the scene).
     Not counted: Al Mualim in AC II and Brotherhood (flashback only) and
     his body in Revelations; Malik and Robert in Revelations (mentioned
     only); Robert in Bloodlines (mentioned only).
   - year: Al Mualim and Abbas 1189, Revelations' "The Mentor's Keeper",
     as for Altaïr. Malik's birth year (1165) is from the wiki and
     Wikipedia's character list; Abbas's (1166) from the wiki, which
     quotes the game's database entry.
   - Left out with one source only: the comic Assassin's Creed 1: Desmond
     (Al Mualim, Malik), Maria in the Revelations novel and the comic
     Reflections.
   Batch 15 (one more researcher, 2026-11-01; the wiki through its
   accesstheanimus mirror, Fandom was down):
   - Tsuyu (Fujibayashi Tsuyu) is Naoe's mother: seen in the base game's
     flashbacks and in person in Claws of Awaji (Xbox Wire names her), so
     she counts for Shadows. Alvaro (Catarribera on the wiki) is only a
     voice and a journal in the game, so he is a manga character; he has
     nothing to do with Abstergo's Alvaro Gramatica. Kept out: why he
     left the Spanish Brotherhood, and Tsuyu's later life.
   - Darim: born 1195 per the wiki, citing The Secret Crusade; his comic
     is Reflections #2, which the wiki and Titan's own blurb for #4 back.
     The mobile games (Recollection, Memories) and Rebellion (Leonidas,
     Ojeda) don't count.
   - Sef (added 2026-11-08; the wiki through its accesstheanimus mirror):
     in person only in The Secret Crusade, so a novel character; the wiki
     has him mentioned only in Revelations and Black Flag. Born 1197 and
     year 1197 from the wiki alone (citing the novel). No official art, so
     the emblem. Desmond descends from him (the wiki alone, citing
     Revelations' Abstergo files; the owner's call, 2026-11-08).
   - Ignacio Cardona (added 2026-11-08; the wiki through its
     accesstheanimus mirror, Access the Animus's issue summaries, Nerdly's
     review of #5): in person in Uprising #5-#8, Charlotte's Animus
     memories, first in Spain in April 1937; only mentioned in #9. An
     anarchist following Durruti, on the Republican side. No source gives
     a birth year, or how far back he is in Charlotte's line ("ancestor"
     in all). The wiki's claim that #9-#12 go on with his memories is
     left out (the summaries show none; the owner's call, 2026-11-08). Portrait: the wiki's cut-out of
     Titan's painted art (credited to Titan Comics).
   - Cultist of Kosmos (added 2026-11-08 at the owner's request, an
     unnamed figure on purpose: one entry for the whole Cult, as Hachette's
     figurine #60 is; the name is the UK edition's): a Templar, the
     owner's call, as Hachette's issue #60 calls the Cult a forerunner of
     the Templars. The wiki has it allied with the Order of the Ancients
     rather than a branch of it, and says the Essential Guide stops short
     of calling it a Templar forerunner; Wikipedia ties it to neither. Met in 431 BCE (Elpenor's job on
     Kephallonia). Odyssey only: Legacy of the First Blade counts as its
     game; Rebellion and Valhalla only mention the Cult. Portrait:
     Ubisoft's render of a male cultist in the bearded, red-marked mask,
     from the wiki.
   - Arend Schut-Cunningham (added 2026-11-08; the wiki through its
     accesstheanimus mirror, Access the Animus's issue summaries, Titan's
     2016 press release, The Xbox Hub's review of Uprising #3): in no
     game. Rogue has him as voice only (its audio logs of the 2014
     Rotterdam job with Harlan), Syndicate's Jack the Ripper and Odyssey
     mention him only. In person in Assassins #14 (2016, the first) and
     Uprising #1-#6, #9, #11 and #12 (the scanned pages add #7 and #10:
     the comics audit of 2026-11-26, above). Arend Schut before he married
     Harlan Cunningham in 2015; Harlan is not a character here, so no
     Family row. No birth year in any source. Portrait: Remko Troost's
     concept art for Ubisoft, from the wiki.
   - The Black Cross (added 2026-11-08 at the owner's request, for
     Hachette's figurine #50; the wiki through its accesstheanimus mirror,
     Access the Animus's Templars summaries, Hachette's #50 cover): a
     Templar rank answering to the Inner Sanctum, held by one person at a
     time from at least the 16th century. One entry for the title, like
     the Cultist of Kosmos, so no holder is named (who wears it is the
     Templars comic's mystery and Uprising's twist). Hachette's #50 is
     the Uprising-era Black Cross, so the item is tagged with this entry
     only. year 1927, where the Templars comic first shows the Black
     Cross; its 1808 issue (#8) is a flashback (the owner's call,
     2026-11-08). In no game: Fields of
     Elysium and Shadows only mention it. Portrait: an Uprising panel of
     the masked modern outfit the figurine shows (Ubisoft/Titan, from the
     wiki).
   - Kiyoshi Takakura (added 2026-11-08; the wiki through its
     accesstheanimus mirror, Access the Animus's Assassins and Uprising
     summaries, Titan's 2016 press release): in no game. Odyssey and its
     DLCs have him as voice only (Layla's radio), Syndicate's Jack the
     Ripper in a database entry, Initiates (web) as art; the Tokyo XXI
     board game doesn't count. In person in Assassins #14 (2016, the
     first) and Uprising #1-#6, #9, #11 and #12 (the wiki's footnotes
     also cite #7, #8 and #10; the summaries and the wiki's own issue
     pages don't show him there: left untagged, the owner's call), and
     in the modern-day story of the manga Blade of Shao Jun, where he is
     not a main character, so its volumes aren't tagged. (The comics
     audit of 2026-11-26, above, went by the scanned pages and the wider
     rule: he is out of Uprising #2, in #7 and #10, and on the Blade of
     Shao Jun volumes.) No birth year in
     any source. Portrait: the owner's pick, Brotherhood of Venice's
     render of him with his katana (the board game's licensed art; the
     comic panels are a profile or bloodied).
   - Giovanni Borgia (added 2026-11-08; the wiki, Wikipedia, GoCollect's
     Titan news): the real Infans Romanus (1498-1548), an Assassin in
     the Titan comic Assassins #11-#13 (1516, ambushing Hiram Stoddard;
     a 1515 flashback in #12; year 1516, the owner's call). His one game, Project Legacy, is a browser
     game, so none counts (GoCollect's "Brotherhood" is Project Legacy, a
     Brotherhood tie-in). Born 1498 (both). Family as the wiki has the
     Assassin's Creed story (the owner's call): Lucrezia's son, raised by
     Cesare as his own, Rodrigo's grandson. History disputes his parents
     (Wikipedia: papal bulls name Cesare, then Alexander VI).
     Portrait: Project Legacy's painted Ubisoft art.
   - Niccolò and Maffeo Polo (added 2026-11-09; two researchers, the wiki
     through Fandom's API and search excerpts as the accesstheanimus
     mirror was down, Wikipedia, the Gamepressure, Ludo.guide and
     SuperCheats walkthroughs, Penguin's excerpt of The Secret Crusade):
     in person in Revelations' Altaïr memory "Passing the Torch" (Sequence
     7, 1257; the wiki's "flashbacks only" label means Altaïr's memories,
     and both are on screen). Assassins: Altaïr inducts them in 1257
     (the wiki, Wikipedia's Revelations article; the game's database says
     "now devoted Assassins"). Born c. 1230 (Revelations' database,
     Wikipedia). The Secret Crusade is Niccolò's journal, told to Maffeo
     at Masyaf, both in person. The Revelations novel has them as minor
     characters (the wiki alone). Recollection and Memories (mobile)
     don't count. Single sources, left out: the date 12 August 1257,
     Maffeo as "Matteo" in the Italian release. Sources disagree on how
     long they stayed at Masyaf (a month in the game, six months in the
     novel). Portraits: their Revelations renders from the wiki, 124px
     wide, scaled up (a sharper Revelations screenshot of Niccolò is in
     the scratchpad's polo-b folder).
   - Moussa, Lin, Emir and Nathan (added 2026-11-26; one researcher, the
     wiki through the accesstheanimus mirror, Wikipedia's article on the
     film, GamesRadar and ScreenRant): the inmates Callum Lynch meets at
     the Abstergo Foundation in Madrid in 2016, each the descendant of a
     game character (Baptiste, Shao Jun, Yusuf Tazim, Duncan Walpole; the
     wiki, Wikipedia and GamesRadar agree). Every source gives one name
     only. Assassins, all four (the wiki; GamesRadar's "members of the
     modern day Brotherhood"), though Baptiste and Walpole turned on the
     Brotherhood. They also lead the "Regressions" stories that end the
     film's novelization (the owner checked the book). Births left out:
     the wiki alone gives Emir c. 1980 and Nathan "1990s", both uncited.
     The descriptions say nothing of how the four end up. Portraits:
     frames of the film from its Blu-ray (fancaps.net; no press still
     shows any of them large enough): Moussa, Lin and Emir in the
     cafeteria, Nathan in the Animus chamber, brightened, as the frame is
     dark. Other candidates are in the scratchpad's stills folder (Emir
     in the garden, with nothing in his hand).
   - Flavia and Marcello Auditore (added 2026-11-28 at the owner's
     request; two researchers, the wiki through its accesstheanimus copy,
     Wikipedia, the Revelations novel's text and the Encyclopedia 2.0 on
     the Internet Archive, a transcript of Embers' French dub, Box Office
     Mojo's credits, The Sixth Axis' review). In no game in person: both
     are only named on the Abstergo chart in Revelations' multiplayer
     files. They are here for the short film Embers and the closing
     chapters of the Revelations novel, which retell it. Names as the
     chart and Wikipedia write them; no source adds "da Firenze". Born
     1513 and 1514 on the novel alone ("producing Flavia in May 1513, and
     Marcello arrived a year later, in October": 1514 is not printed).
     Year 1524, when Embers is set (Wikipedia, the wiki, the
     Encyclopedia's dates for Ezio; the novel's ages point to autumn
     1523, and Ezio's "forty-five years" in the film to 1521). "other":
     no source calls either an Assassin. Flavia has one line in the film
     and in the novel. Marcello never speaks in either; Embers shows him
     only asleep, his face hidden, and the novel has him at the market in
     its last scene (the wiki's "mentioned only" for the novel is wrong).
     So Marcello has no portrait: no official picture shows his face.
     Flavia's is a frame of Embers (Ubisoft's own film) from the wiki,
     230px wide, scaled up. Both are tagged on the Revelations novel
     (the owner's call, 2026-11-28: the book is where they are
     introduced), after Claudia and before Jupiter, though each is a
     cameo in its last chapters by the novels' rule above. Their links
     follow the list's habit
     (grandparents, uncle, aunt and great-uncle Mario, as Lydia Frye
     lists Evie).
     OPEN, for the owner to decide: the wiki has Flavia as Desmond's
     ancestor. It cites the Abstergo chart, which shows both children
     alike at the size we could read, and a Black Flag office
     conversation ("I'm researching Flavia Auditore for the next few
     days. Then I'm onto her son"), which one researcher found, through
     the wiki only. Wikipedia names no child. No link until decided, so
     Desmond's stays on Ezio.
   - Caroline and Jennifer Scott (added 2026-11-29 at the owner's
     request; one researcher, the wiki through its accesstheanimus copy
     (Fandom refused), the games' database entries as it transcribes
     them, Wikipedia's Edward Kenway and Forgotten Temple articles, an IGN
     First interview with Darby McDevitt, reviews of Resynced and
     walkthroughs). Caroline is on screen in Black Flag only in Edward's
     memories of Bristol (about five short flashbacks) and in the
     "Delirium" dream; Resynced keeps the flashbacks and adds three new
     scenes with her (McDevitt; reviews speak of "expanded Caroline
     scenes"). Both games are counted: these are scenes of the game's own
     story, not a glimpse of a character from elsewhere, which is what
     the flashback rule above leaves out (a call made here, for the owner
     to confirm). Born 1691 and died 1720 (both games' databases); year
     1712, the Bristol of the flashbacks, when she marries Edward.
     Jennifer: Black Flag's last two memories (Wikipedia, the wiki,
     ConsolePulse), the same in Resynced; Forsaken, where she is
     Haytham's older half-sister and a lead; the Black Flag novel (the
     wiki only, but it retells the game's ending); Forgotten Temple
     episodes 94-96, as a child in 1725 (the wiki, and Wikipedia's "he
     reunites with Tessa and Jennifer"), past the volumes catalogued so
     far. Born 1713 (Resynced's database, through the wiki only). Name
     as the games' database writes it; the wiki's page is "Jenny
     Kenway", so that is her other name. "other": no source makes either
     an Assassin or a Templar. Left out, single-sourced: Caroline in the
     Awakening manga and in Forgotten Temple episode 57 (a vision),
     Jennifer in person in the Unity novel; the cause of Caroline's death
     (smallpox in Black Flag's database, an illness in Resynced's).
     Portraits: Caroline's is the front view of Ubisoft's Black Flag
     character render (the artist's model sheet, with Ubisoft's notice),
     sharper than the database render; Jennifer's is Resynced's database
     render. Every official picture shows Jennifer as a girl.
   - Natakas and Elpidios (added 2026-11-29 at the owner's request; one
     researcher, the accesstheanimus wiki's transcripts (Fandom refused),
     Ubisoft News, 3 Dec 2018, Kotaku, 15 Jan and 6 Mar 2019, and
     Rebellion's in-game bio of Natakas). Kassandra's story, as everywhere
     here: in an Alexios playthrough Darius's daughter Neema takes
     Natakas's place, and she is not added. Natakas: first seen in
     Episode 1, Hunted ("The Horsemen Cometh", c. 429 BCE in the wiki's
     dating, the year Darius already has), saving the misthios in a
     fight. Elpidios: first seen as a baby in Episode 2, Shadow Heritage
     ("Home"), which the wiki dates only to the 420s BCE; -425 places him
     between Darius and Pythagoras and is no source's year. No birth year
     for either (the wiki's alone). "other": no source puts either in any
     group (Rebellion files Natakas under Others). Games: Odyssey, the
     DLC counting as its game; Natakas is also in Rebellion, not counted.
     No novels or comics. Left out: Natakas's fate, the romance, and
     Kotaku's spelling "Elipidios" (a typo, not another name). Links:
     Elpidios is Kassandra and Natakas's son and Darius's, Pythagoras's
     and Myrrine's grandson; Natakas and Elpidios both lead to Aya, as
     Rebellion's bio says of Natakas's line, so the trees draw the long
     line from Elpidios and Kassandra's and Darius's own links to Aya are
     kept for their Family rows. Portraits: a close-up of Natakas from the
     game (608 px square, the wiki's), and Elpidios as a baby in
     Kassandra's arms, from a Shadow Heritage cutscene (1920x1080): no
     official picture shows him grown up with his face in view (the
     Bloodline montage shows him from behind).
   - Anna, Nadya and Innokenti Orelov (added 2026-11-29 at the owner's
     request; two researchers, the wiki through its accesstheanimus copy
     (Fandom refused), Wikipedia's The Fall, The Chain and character
     list, Ubisoft News on The Chain, Initiates' "Orelov's Story", and
     Access the Animus' Chronicles: Russia review). All three are comic
     characters: Chronicles: Russia only names Anna and Nadya in
     Nikolai's lines and never mentions Innokenti, so no games. Anna
     speaks in The Fall #1 (1888, expecting the child they later lose)
     and is in #2 and #3; in The Chain she is only in the Palmer Raids
     flashback, so she is not tagged there. Nadya is a small child in
     the background of The Fall #3 (not tagged there) and has The Chain's
     closing scene, in Moscow in 2002, when she meets Daniel without
     knowing him: in by the one-scene-the-ending-turns-on rule (as
     Minerva and Jupiter in the novels; the owner's call). Innokenti is
     The Chain's second lead (Ubisoft: "a Russian Assassin ... and his
     son Innokenti"); "Kenya" is what Nikolai calls him (the concept art
     notes). Names: "Orelov" for all three, as the wikis and Ubisoft write
     the family; no official text gives Anna a surname, and nobody uses
     "Orelova" (the owner's call). Births: Innokenti c. 1918, in the
     United States after the family emigrated (the wiki; a newborn at
     the 1919-20 raids); none known for Anna or Nadya (the wiki's
     "c. 1910s" for Nadya is left out). Years: Anna 1888, Nadya 1917
     (The Fall #3), Innokenti 1919 (the raids). "other" for all three:
     Innokenti takes his father's blade "in honour of his father and not
     a symbol of allegiance to the Brotherhood. His path will be his
     own" (the concept art's notes). Links: Innokenti is Daniel Cross's
     grandfather and Nikolai his great-grandfather (Wikipedia's character
     list and The Chain, and the wiki: "the grandson of Innokenti Orelov
     and the great-grandson of Nikolai Orelov"); the parent between is
     never named, so the tree draws a ring. Nadya and Innokenti are full
     siblings only because no source names another mother. Left out:
     Nikolai's father Andrei (named only in a letter, the wiki alone),
     the lost first child and Daniel's parents (never named). Portraits:
     Anna from a panel of The Fall #1 (the wiki's infobox image); Nadya
     as the old woman of The Chain's ending (the owner's call: that is
     her part), from the panel with Daniel; Innokenti from the "Behind
     The Chain" character design spread (the winter design, as he ends
     the story), 240 px wide, scaled up.
   - Eivor's family (added 2026-12-01 at the owner's request; a third
     fan chart, AppleSBTW's "Assassin's Creed Lineages", as a list of
     candidates; four researchers, the wiki through its accesstheanimus
     copy). Varin and Rosta are Eivor's father and mother (GamePressure's
     prologue walkthrough, IMDb's voice credits, the wiki); both speak in
     the prologue feast and are seen again in A Brother's Keeper. Their
     death year: the wiki says 855, Game Rant and Eivor's "nine
     winters" give 856, Rebellion's database 858; the owner chose 855,
     matching Eivor's and Styrbjorn's year. Eivor born 847 (Rebellion's
     database, Game Rant). Bárid is Eivor's cousin through her mother
     (Ubisoft News on Wrath of the Druids: "introduced to Bárid as
     Eivor's cousin"; "You have Aunt Rosta's cheekbones" in Blood
     Bond), not Sigurd's; Rosta is the younger sister of his father
     Ímar (the wiki, citing writer Hugo Sahuquet). Sichfrith is Bárid's
     son in the game, his brother in history (Ubisoft says so); the
     game's version is linked. His seventeenth birthday feast puts his
     birth at c. 862 (the wiki alone, so left out); the real men's births
     aren't known. Both first seen in Blood Bond, c. 879 (the wiki;
     Ubisoft ties the DLC to Flann Sinna's 879). Svala is Valka's mother
     (GamePressure's A Brother's Keeper walkthrough, the wiki); seen at
     the 855 feast but first named and speaking in A Seer's Solace, 872.
     No novels or comics: Varin is in a flashback of Song of Glory #1
     only. Left out: Styrbjorn's father (Sigvaldi on the wiki, Olaf in
     Song of Glory, Harald in the art book), Sigurd's mother and
     Randvi's family (never named), Ímar, Ségdae and Sadhbh (only
     mentioned), Knud (Sigurd's cousin in Song of Glory, thinly sourced),
     Varin as Bárid's uncle by marriage (in-laws stay unlinked). Agreed
     with the owner: the Sages (Eivor as Odin reborn, Sigurd as Týr, Basim
     as Loki) stay out of the Family rows and the trees, though past the
     five-year rule: being reborn as someone is not family. Portraits:
     Bárid from Ubisoft's Wrath of the Druids promo art (3840x2160);
     game screenshots for the others (1920x1080, Svala's 1366x768):
     Varin helmeted in the prologue raid, Rosta at the feast, Sichfrith
     in Blood Bond, Svala in her hut. No official art shows them.
   - Five more from AppleSBTW's chart (added 2026-12-01 at the owner's
     request; five researchers, one each, the wiki through its
     accesstheanimus copy (Fandom refused), Wikipedia, Ubisoft and the
     sources named here; the owner approved every call below).
     Petruccio: "da Firenze" like his family; born 1463 (AC II's
     database, through the wiki only, as for Maria and Federico); first
     seen 28 Dec 1476 ("Petruccio's Secret"). AC II only: in Brotherhood
     he is a corpse. Lineage left out (only the wiki's cast lists him;
     Wikipedia's doesn't), and no "stories" for the Renaissance novel
     (the wiki alone), though he is tagged on it, as Maria and Federico
     are. Portrait: AC II's database picture (256 px, scaled up). The
     Nendoroid Ezio's feather doesn't make it a figure of him.
     Charles Dorian: an Assassin (Wikipedia's Arno article, the wiki);
     on screen and speaking in Rogue's last memory and Unity's opening,
     the same day at Versailles, 1776. No birth year anywhere. Not on
     the Unity novel (Arno only remembers him). Tagged on Arno's Pocket
     Watch: the watch is his, and he gives it to Arno in Unity's opening.
     Kept out: how he dies, and who kills him. Portrait: a Unity frame of
     him handing Arno the watch, cropped to him.
     Stentor: Nikolaos's adopted son by the game's own lines in "A
     Journey into War" ("eventually adopted me into his house"), the
     novel and press pages; first seen on the Megaris beach, 431 BCE. No
     link to Kassandra or Alexios: they were never raised together, and
     "foster brother" would say they were. His birth parents are never
     named (the wiki's "orphaned" is its alone). "The Fallen", his name
     on one optional path, and the Cult letter clue are left out.
     Portrait: a studio render of the game's head model (the wiki's,
     artist unconfirmed).
     Tessa Kenway: maiden name Stephenson-Oakley (Initiates' "The Young
     Eagle", the wiki), not "Oates". In no game (Resynced has a database
     mention only). Year 1725: Forgotten Temple shows her (episode 86, and
     the Singapore reunion of 94-96) before Forsaken's 1735 does. Married
     to Edward (Initiates, Wikipedia's Forgotten Temple article), so he
     has two wives. No descendant links to William and Desmond, as for
     Kaniehtí:io; Noa Kim's line to her is under five years old. Not on
     the Black Flag novel (a mention). Her Forgotten Temple episodes are
     in volumes not catalogued yet. Kept out: the 1735 attack, her death,
     and the pregnancy twist. Portrait: a Forgotten Temple panel (266 px,
     scaled up).
     Mary Lynch: the film credits "Cal's Mother"; the name is Fox and
     Ubisoft's FamilyTreeDNA site (archived Oct 2016), Wikipedia's cast
     list and the wiki. An Assassin (that site's icon; the film's "She
     died so the Creed may live"). Aguilar is her ancestor: the film
     implies it, the wiki says "through the maternal line" (and Batch 14
     below); no official sentence says it outright. Played by Essie
     Davis. No birth year (the wiki's 1956 is uncited); the wiki's
     maiden name "McKye", read off the film's genealogy board, left out.
     Kept out: 1986. Portrait: a film still of her with young Callum,
     cropped to her.
   - Baptiste is filed as a Templar, like Shay: a former Assassin who
     sides with the Templars. Duncan Walpole stays an Assassin: he dies
     before he can defect. No official births for either, nor for Ojeda.
   - Jacques de Molay: born c. 1244 (historians give 1240-1250); only a
     mention in Heresy. Leonidas: Kassandra's grandfather is no spoiler
     (Ubisoft's marketing says so); he is only named in the Odyssey novel.
   Batch 14 (two more researchers, 2026-11-01): Sofia Rikkin and Joseph
   Lynch are in the film and its novelization only (Sofia is only a voice
   on the phone in Heresy, and an email name in Origins). Sofia is a
   Templar: the film puts her inside her father's Order and the
   novelization says so; Joseph is an Assassin from the 1986 opening.
   Births from the wiki, citing official sources: Sofia 1980 (the
   novelization), Joseph 1955 (Fox's featurette "The Creed Mythology").
   Callum's line to Aguilar runs through his mother, so Joseph is linked
   to Callum alone. Kept out: what happened in 1986, the riot, the
   London ceremony and the ending.
   Batch 13 (four more researchers, two per game, 2026-11-01), settled
   as follows:
   - Sides: everyone is "other" but Darius, whom the Assassins honour as
     one of their own (his statue is in Monteriggioni's sanctuary): his
     DLC shows him with a hidden blade against the Order of the Ancients.
     Aspasia, Alfred and Fulke stay "other" with their Orders left out:
     late reveals (as for Ahmet). Dag never joins anything.
   - Kassandra's family: Myrrine is her mother and Nikolaos her
     stepfather (he tells her early, in chapter 2). Alexios stays
     unlinked (the Deimos twist), and so does Pythagoras, whose first
     scene reveals he is her father (both linked since 2026-11-29,
     under the five-year rule: see "Kassandra's family" below). Perikles and Aspasia were partners,
     not married (Wikipedia), and the list has no word for it.
   - Births: the game gives none (Odyssey and Valhalla have no
     database dates). Real ones only: Herodotos c. 484, Sokrates c. 470,
     Perikles c. 495, Aspasia c. 470, Pythagoras c. 570 BCE; Alfred
     c. 849 (Asser). The wiki's Phoibe c. 443 BCE and the sons of
     Ragnar's are left out.
   - Years first seen: the Odyssey cast 431 BCE, as Kassandra (Myrrine
     and Nikolaos are in its Taygetos flashback too); Darius 429 BCE;
     Pythagoras 422 BCE (the wiki). Valhalla: Styrbjorn 855, the feast
     where Eivor joins his family, as Eivor; Randvi, Dag and Valka 872;
     Ivarr and Ubba 873; Alfred and Fulke 874 (the arc order is the
     player's; The Saga Stone is the usual first); Halfdan 876.
   - The sons of Ragnar are listed as brothers: the wiki alone makes
     Halfdan a half-brother.
   - Not counted: Rebellion (mobile) for Myrrine, Sokrates, Darius,
     Randvi and Valka; Project Legacy (browser) for Pythagoras; the
     Discovery Tours. Stories: the Odyssey novel for all but Darius;
     Geirmund's Saga, Blood Brothers, Song of Glory and Sword of the White
     Horse as the researchers found them.
   - Kept out: the Phoenix, Deimos, the Ghost of Kosmos, Artabanus, the
     Grand Maegester and the Instrument, Halfdan's and Svala's Isu
     selves, the romances, and every death.
   Batch 12 (two more researchers, 2026-11-01), settled as follows:
   - Sides: Lucius Septimius is named as one of the Order of the
     Ancients early (Way of the Gabiniani), so he is a Templar. Flavius
     Metellus is "other": his place in the Order is a late reveal (as for
     Ahmet), and so is his Order name. Ptolemy XIII is the Order's
     puppet, not a member; Apollodorus is Cleopatra's man and the Hidden
     Ones' ally, not one of them. Brutus and Cassius are Assassins: Aya
     introduces them as "our Roman brothers" in their first scene.
   - Years first seen: Flavius and Septimius are among the masked men of
     Siwa in 49 BCE, but unknown there, so they take 48 BCE, their first
     open scene (Aya: Blade of the Goddess), with Ptolemy. Brutus and
     Cassius: 47 BCE (the wiki's character pages; its quest page says
     46). Khemu: 49 BCE, the Siwa flashback.
   - Births: Ptolemy c. 62 BCE, Brutus 85 BCE, Cassius c. 86 BCE
     (Wikipedia, the wiki). The real Septimius and Apollodorus have no
     known birth year; the wiki's "c. 90s BCE" for them, Flavius (who is
     fictional) and Khemu's c. 56 BCE are left out.
   - Games: Origins only. Not counted: Apollodorus in Rebellion (mobile),
     the Discovery Tour avatars, Septimius's spirit in a Curse of the
     Pharaohs side quest, and Brutus in Project Legacy (browser). Brutus
     and Cassius are in the Origins comic (Titan, 2018).
   - Family: Khemu is Bayek and Aya's son; Ptolemy is Cleopatra's younger
     brother. Their marriage (history) is left out: the game only calls
     them brother and sister. Brutus and Cassius were brothers-in-law,
     which the game doesn't mention and the list has no word for.
   - Kept out: who the Lion is, Khemu's death, Apollodorus's fate, the
     Battle of the Nile and the Ides of March.
   Batch 11 (two more researchers, 2026-11-01), settled as follows:
   - Alan Rikkin is in one game in person: a short scene in Assassin's
     Creed (2012), hearing Vidic's report (the wiki; Wikipedia: he
     "appeared in the first game"); everywhere else he is in emails and
     mentions. The film and Heresy are his stories. His 1951 birth is the
     wiki's alone ("around 1951"), so it is left out.
   - Victoria Bibeau: an Assassin in Odyssey, Layla's team in 2018, and
     Abstergo's psychiatrist in the books before that (her first
     appearance, Last Descendants, set in 2016, hence the year). Her
     death in The Fate of Atlantis stays out.
   - The Isu take -75000 like Juno and Minerva, and no birth year.
     Jupiter: Revelations (his message to Desmond) and AC III's Grand
     Temple holograms; his Valhalla role as Suttungr is left out, a
     reveal (and the identity is the wiki's alone). Aletheia: Odyssey;
     her Valhalla role, under another name, is a reveal too and left
     out. Aita: AC III's visions and Judgment of Atlantis; his Sages and
     what Juno does for him stay out. Hermes, Persephone, Hades and
     Poseidon: The Fate of Atlantis only (statues, paintings and
     mentions elsewhere). Every episode's ending stays out.
   - Names: Jupiter is also Tinia (Minerva's name for him) and Zeus;
     Persephone is also Kore. Myth names that the games don't use
     (Mercury, Pluto, Neptune, Veritas) are left out; Aita is not Hades.
   - Family: Juno and Aita married (Wikipedia, the wiki). Hades and
     Persephone married (the wiki; the episode's own story). Left out as
     the wiki's alone or myth: Hades, Poseidon and Zeus as brothers,
     Jupiter as Persephone's father, Juno and Minerva as his sisters.
   The Marquis de Sade (two more researchers, 2026-11-01): neither side.
   The wiki's infobox lists "Assassins" among his affiliations, but
   nothing in the game or the database makes him a member; he is a
   self-serving ally. Born 1740 (Wikipedia, Britannica, the database).
   First seen in 1789: a cameo in his Bastille cell as Arno is led past
   (the wiki's transcript of "Imprisoned" alone, matching the real de
   Sade shouting from his window that July); he meets Arno in 1791 and is
   in Dead Kings. Not in Bowden's novel (its character list); no comics.
   His title as the new King of Beggars stays out (a plot turn).
   Batch 10 (four more researchers, 2026-11-01), settled as follows:
   - Scope: two researchers listed everyone in Syndicate and its DLCs; the
     owner chose their six, the eight real people they work with, and
     Ethan Frye and Pyara Kaur. Left for later: the main targets (Ferris,
     Brewster, Elliotson, Millner, Twopenny, Cardigan), the allies (Clara
     O'Dea, Robert Topping, Agnes MacBean, George Westhouse), Churchill,
     the Master Spy, Nellie, Brinley Ellsworth and the modern day.
   - Jayadeep Mir is Henry Green (already here), so he gains the novels'
     name "The Ghost" (the Penguin blurb, Wikipedia; not used in the game)
     and Underworld, not a second entry.
   - Sides: Lucy Thorne is a Templar from her first scene. Pearl Attaway
     is "other" and her Templar side stays out: a twist (as for Ahmet).
     Maxwell Roth is an ally of the Order, never a member. Pyara Kaur is
     an ally (the wiki alone calls her an Assassin).
   - Ethan Frye is in one game in person: the end of Chronicles: India,
     where Arbaaz hands him the Koh-i-Noor (Wikipedia, the wiki). In
     Syndicate he is only mentioned. His birth year is the wiki's alone,
     so it is left out; Pyara's is unknown.
   - Underworld (Wikipedia, the Penguin blurb, readers' reviews): Henry,
     Ethan, Abberline and Evie are its main characters; Arbaaz and Pyara
     are in its flashbacks (the wiki and the owner). Pyara and Arbaaz meet
     in the graphic novel Brahman. Abberline is in Locus (its own blurb).
   - Births from the wiki alone, as the game's database has them: Pearl
     1833, Ned 1840. Ned Wynert is a trans man; his birth name is left
     out.
   - Family: Arbaaz and Pyara married (the wiki; the owner); Henry is
     their son (Syndicate's database). Lydia is Jacob's granddaughter.
   Families (2026-11-01), filled in from the facts settled above: the
   Auditore, the Kenways, the Fryes, the Mirs, the Borgia, the de la
   Serres with Arno (adopted), Aveline and her stepmother, Bayek and Aya,
   Eivor and her foster brother Sigurd, the Pazzi, Suleiman and his uncle
   Ahmet, Qabiha and her son, the Banu Musa, the Boldens, the Disraelis,
   and the ancestors the modern-day characters relive ("ancestor" and
   "descendant": Desmond's six, Callum's Aguilar, Charlotte's Tom
   Stoddard, Daniel Cross's Nikolai Orelov (his great-grandfather
   since 2026-11-29), Jonathan Hawk's Numa).
   Altaïr and Maria, and Ezio and Sofia, are shown as married (the end of
   their stories, widely known from Revelations and Embers). Kassandra and
   Alexios were left unlinked then: that they are siblings is part of
   Odyssey's reveal about Deimos (linked since 2026-11-29, below). Haytham and
   Kaniehtí:io are each linked to their son, not to each other (there is
   no word for "partner" in FAMILY_RELATIONS).
   Desmond's two sides (2026-11-29, the owner's call; one researcher):
   only one official source gives a side, an Abstergo email in Black
   Flag's modern day (Noob's files, "RE: Potential time periods?",
   quoted by Shacknews, 4 Nov 2013, and reported by others then). It
   lists Sample 17's "Patrilineal Line" (the Italian Renaissance, the
   Ottoman Empire, the American Colonies and the War for Independence,
   19th-century New England) and "Matrilineal Line" (the Holy Land in
   the Crusades, 13th-century Egypt, and later eras). It names eras, not
   people, and it is Abstergo pitching products. Darby McDevitt
   reportedly said the same in a 2011 Ubisoft Q&A (Altaïr from the
   mother's side, Ezio from the father's; DSOGaming's write-up only).
   So Ezio and the Kenways are William Miles's ancestors too (his
   "ancestor" links), and his son Desmond's through him; the trees run
   their long lines to William. Altaïr and Sef (his widow and children
   went to Alexandria: Revelations' database) are on the mother's side,
   and Aquilus on neither list; Desmond's mother is never named, so
   their lines still go to Desmond. Which of Ezio's children carries
   the line stays open (see Flavia's note). Nothing official says
   outright that William descends from any of them.
   Evie Frye and Henry Green (2026-11-29, the owner's call): married.
   Syndicate's pressed-flowers memory (unlocked by collecting them all,
   1868) shows Henry proposing and Evie saying yes (the wiki's
   transcript; YouTube uploads titled "Marriage Proposal"). The wedding
   itself is never shown: the wiki says they married and moved to India,
   citing Jack the Ripper's prologue (1888), and Wikipedia's Frye twins
   article lists Henry as Evie's spouse, uncited. No source gives a
   year. In-laws stay unlinked, as for Sofia and the Auditore (the list
   has no word for them), so Henry is linked to Evie alone.
   Kassandra's family, and the lines to Aya and Clay (2026-11-29, the
   owner's calls; three researchers, from a fan chart the owner shared,
   AppleSBTW's "Assassin's Creed Lineages", used as a list of
   candidates, not as a source). Odyssey (2018) and its DLC (2019) are
   past the five-year rule, so the reveals are linked now:
   - Pythagoras is Kassandra's father: his own line in "A Family's
     Legacy" ("I'm your father"), the Our Mythical Childhood survey's
     entry, and Rebellion's in-game bio of Myrrine. Not married to
     Myrrine, so linked to his daughter alone (as Haytham and
     Kaniehtí:io).
   - Alexios: Myrrine's son and Leonidas's grandson (Ubisoft, 11 June
     2018: "a descendant of King Leonidas"; Kotaku; the Rebellion
     bios). His father is disputed. Wikipedia and the wikis make him
     Nikolaos's son and Kassandra's half-brother, quoting no line;
     the game's lines ("He isn't our real father" in "Doing Time";
     Nikolaos's "as if you were truly my own") and Rebellion's Myrrine
     bio (Pythagoras fathered "two children, Kassandra and Alexios")
     point to Pythagoras for both. The owner chose half-siblings, with
     Nikolaos as Alexios's father. Born 451 BCE as before, though
     Rebellion's bio and the wiki's reading of the game say 446.
   - Kassandra and Darius are Aya's ancestors. Darius's son Natakas
     (Kotaku, 15 Jan 2019; Rebellion's bios of Natakas and Darius) and
     Kassandra had a son, Elpidios (Kotaku, twice; Rebellion), and
     Bloodline's closing montage follows his line to a woman leaping
     from the Sphinx, unnamed there. Rebellion names her: Aya is "a
     descendant of Kassandra the misthios", born from Natakas's line.
     Darius's link is inferred from those two facts; no source says it
     in so many words.
   - Ezio is Clay Kaczmarek's ancestor: Revelations' database entry
     "Subject 16" ("we both have Ezio to thank for the gift of
     life"), and Darby McDevitt as reported by GamingBolt (1 June
     2014), through a child of Ezio's outside his marriage (McDevitt's
     "likely", so no child is named). Nothing makes Clay Altaïr's.
   - Left out: Arno as Callum Lynch's ancestor (a vision in the film's
     Animus scene; Ubisoft's only word on it, a 2017 Reddit AMA, says
     "chances are"), and Pyara Kaur as Duleep Singh's niece (she is
     Kharak Singh's daughter per Syndicate's database and Xbox Wire,
     but no source names her and Duleep as family).
   Batch 9 (two more researchers, 2026-10-31), settled as follows; both
   corrected the owner's brief in the same places:
   - Names: Fuladh, as Ubisoft and the game call him; his full name, from
     the novel Daughter of No One, is Fuladh Al Haami (no source has "al-
     Halab"). The caliph's son is Abu 'Abdallah in the game (its database:
     Abu 'Abdallah Muhammad ibn Ja'far), with Al-Mu'tazz, the name he
     later reigns under, as aka: he is not caliph during the story (al-
     Musta'in reigns 862-866). The Banu Musa are three people on screen,
     each with his own scenes, so three entries, as the game names them
     (Abu Jafar Muhammad, Ahmad, Al-Hasan, each "ibn Musa"), all with
     "Banu Musa" as aka. The game's database has one shared entry for
     them. Births: Muhammad c. 780 and Al-Hasan c. 810, from the owner
     (Wikipedia: Muhammad before 803); Ahmad's is unknown.
   - Sides: Fuladh and the Banu Musa are Hidden Ones (Ubisoft: "a Rafiq,
     or Eagle-Master, for the Hidden Ones"). Ali ibn Muhammad is an ally,
     not a member. Abu 'Abdallah is "other". Nehal is "other", and what
     she really is stays out: it is Mirage's central twist. Qabiha is
     "other" and her place in the Order stays out: it is the game's last
     reveal (as for Ahmet).
   - year: 861 (the Anbar prologue) for Nehal and Abu 'Abdallah; 862 for
     everyone met at Alamut or in Baghdad (the wiki's dating; Ubisoft says
     "circa 861"). Qabiha's disguised presence at Anbar is the wiki's
     reading alone, so she is first seen openly in Baghdad.
   - Stories: Fuladh is in person in Daughter of No One (he recruits
     Roshan) and A Soar of Eagles (Dark Horse's and Penguin Random House's
     blurbs). None of the others is in a novel or comic. Roshan, from the
     pilot, now has the same stories line: the novel is her own story and
     the comic is hers and Fuladh's.
   Batch 8 (two more researchers, 2026-10-31), settled as follows:
   - Sides: Liam O'Brien, Hope Jensen and the Chevalier de la Vérendrye
     are Assassins (the Chevalier is one of the Brotherhood Shay leaves,
     not a Templar); Christopher Gist is a Templar from before Shay meets
     him. Pierre Bellec stays an Assassin (he turns on his own leaders,
     not to the Templars). Mirabeau is the Paris Assassins' Mentor, shown
     early. François de la Serre is a Templar, shown at his death in the
     first sequence. Napoleon is "other", an ally. François-Thomas Germain
     is "other" and his Templar side is left out: Unity reveals it in
     stages up to its last act (as for Ahmet and Madeleine).
   - Names: the Chevalier de la Vérendrye as the game and Wikipedia's
     list of the series' historical characters have him (aka his full
     name, Louis-Joseph Gaultier de La Vérendrye, the explorer's fourth
     son); Mirabeau as the cast list has him (aka his full name);
     Napoleon Bonaparte as the game's database has it.
   - Games: none of the nine is in another game in person. Germain and de
     la Serre are only on a notice board in Rogue, Bellec's war years only
     in Unity's database. Napoleon is in Dead Kings and the 1808 ending,
     which count as Unity.
   - year: Germain 1791, when Arno meets him (an unnamed figure at
     Versailles in 1789 is the wiki's reading alone); de la Serre 1776.
   - Births: the games' and Wikipedia's years agree for the real people;
     Liam 1726, Hope 1732, Bellec c. 1740 and de la Serre 1733 from the
     database and Wikipedia's list. Novel roles (Bowden's Unity) rest on
     the wiki alone, so no stories.
   Batch 7 (two more researchers, 2026-10-31), settled as follows:
   - Sides: Kaniehtí:io, Samuel Adams and Lafayette are "other" (the
     wiki's infoboxes say Assassins; its own text, Wikipedia and a cut
     line of Achilles's say allies). Benjamin Church is a Templar, though
     he ends a renegade. Gérald Blanc is an Assassin from the start
     (Wikipedia: "fellow Assassin"). Madeleine de L'Isle is "other" and her
     Templar side and alias are left out: they are Liberation's final
     twist (as for Ahmet).
   - Names: Marquis de Lafayette, as AC III's database and cast list have
     him (aka Gilbert du Motier); Kaniehtí:io with the accent, as the
     database and the cast list write it (aka Ziio, from Forsaken and the
     fans). Her page is #characters/kaniehti-io (the colon becomes a
     hyphen, as for Ratonhnhaké:ton).
   - Games: William Johnson is the only one of AC III's Templars in Rogue;
     Birch is only mentioned in Black Flag and Rogue, Lafayette only in
     Unity's database. Kaniehtí:io and Samuel Adams are in The Tyranny of
     King Washington too, which counts as AC III.
   - Births as the games have them: Johnson 1715 (history: c. 1715);
     Hickey's is unknown, so it is left out. Kaniehtí:io 1731, Birch 1705,
     Agaté c. 1722, Madeleine 1732 and Gérald 1745 from the wiki and
     Wikipedia's list of the series' historical characters.
   - year: Samuel Adams 1770 (Boston's Most Wanted, after the massacre);
     Lafayette 1778 (Monmouth; his Valley Forge scene is optional); Agaté
     1766 (the wiki; he is first on screen in Sequence 2).
   - Stories: Forsaken for Birch only (the wiki and Wikipedia's list); the
     others' Forsaken roles rest on the wiki alone.
   Batch 6 (two more researchers, 2026-10-31), settled as follows:
   - All nine are in Black Flag Resynced: Metacritic's and Game Rant's
     credits, Wikipedia and reviews; Ah Tabai from a Resynced walkthrough
     and its database entry (he is missing from the credit lists). None is
     in person in Freedom Cry, Rogue, AC III or Liberation.
   - Names as the game credits them: Calico Jack Rackham (aka John
     Rackham), Laureano Torres y Ayala (history: Laureano de Torres y
     Ayala, kept as aka).
   - Sides: Mary Read and Ah Tabai are Assassins; Torres and Woodes Rogers
     are Templars, as the game shows them from the Havana meeting on.
     Benjamin Hornigold is "other": he joins the Templars only late in
     the story, so it is left out (as for Ahmet). Bartholomew Roberts is
     "other", a Sage, not a Templar. Anne Bonny never joins the Assassins
     in a main game.
   - Mary Read keeps "James Kidd" as aka: the game's and Hachette's
     figure name her by both.
   - Births as the game's database has them (the wiki alone): Anne Bonny
     1702 and Rackham 1682 (history: unknown and possibly 1673), Ah Tabai
     the 1660s; Hornigold "mid-1680s", kept as the 1680s (history: c.
     1680). Mary Read's is unknown in the game and in history, so it is
     left out. Vane c. 1680 (game: 1680; history: the 1680s).
   - The novel and the manga Awakening are left out of "stories": every
     cast list comes from the wiki alone.
   Batch 5 (two more researchers, 2026-10-31), settled as follows:
   - Names: Maria and Federico Auditore da Firenze, as for Giovanni and
     Claudia; Suleiman and Ahmet as the games' cast lists have them (the
     database says "Prince"), with Süleyman and Şehzade Ahmet as aka. La
     Volpe's given name, Gilberto, is from the novels (and Hachette's
     figure), so it is an aka.
   - Sides: La Volpe, Bartolomeo, Antonio and Paola are Assassins, shown
     as members at Ezio's induction in 1488 (no game shows their own).
     Maria, Federico and Lorenzo are "other": the wiki's Assassin labels
     for them are thinly sourced. Uberto is a Templar, as the game calls
     him. Tarik Barleti is "other", a loyal Janissary. Ahmet is "other" and
     his Templar side is left out: it is Revelations' twist (as for Jack
     the Ripper and Alexios).
   - Births as the games have them: Jacopo de' Pazzi 1421 (history: 1423),
     Bartolomeo 1455 (Wikipedia: c. 1455), Ahmet 1466 (history: c. 1466).
     From the wiki alone (the games' database entries): Maria 1432,
     Federico 1456, Uberto 1416, Antonio 1443, Paola 1438, Yusuf c. 1467,
     Tarik 1470.
   - year: Maria 1459 (Ezio's birth); the Pazzi 1478, the San Gimignano
     meeting (the wiki; Ubisoft's Initiates timeline says 1477, but the
     conspiracy is 1478); Antonio 1481 (the memory; his page says 1480).
     Federico is not in the 1459 birth scene.
   - Not counted: Federico's Brotherhood flashback, Antonio in Nexus VR
     (VR games are out of scope). Stories: Lineage (Wikipedia's cast) for
     Maria, Federico, Lorenzo and Uberto; the novels (wiki only) are left
     out.
   Batch 15 portraits, all from the Assassin's Creed Wiki (the owner
   picked Baptiste's, Jacques', Ojeda's and Tsuyu's): Liberation's
   database render of Baptiste, a Revelations still of Darim, Unity's
   render of Jacques de Molay, the Black Flag render of Duncan, Odyssey's
   bust render of Leonidas, the film's character-poster cut-out of Ojeda,
   Tsuyu's Claws of Awaji database render, and a manga panel of Alvaro,
   the only one there is (313 px wide, a little soft). Baptiste, Jacques
   and Tsuyu are scaled up from small renders.
   Batch 14 portraits, from the film like Callum's: Sofia's official
   character poster (a cut-out), and a still of Joseph at Abstergo.
   Batch 13 portraits, all from the Assassin's Creed Wiki: Ubisoft's
   promo art of Barnabas, Herodotos and Alfred (cropped below the
   lettering) and its render of Ivarr; model renders of Phoibe,
   Pythagoras, Sokrates, Perikles and Aspasia (her own look, not the
   Ghost's); cutscene close-ups of Myrrine, Nikolaos, Darius, Randvi,
   Ubba, Halfdan, Fulke, Dag, Styrbjorn (the prologue) and Valka.
   Batch 12 portraits, all from the Assassin's Creed Wiki: Ubisoft's
   render of Septimius (helmeted, as he always is); in-game close-ups of
   Flavius, Ptolemy XIII, Apollodorus and Khemu; cutscenes of Brutus and
   of Cassius (with Aya and Brutus, cropped to him).
   Batch 11 portraits, all from the Assassin's Creed Wiki: the Fate of
   Atlantis render of Aletheia; studio renders of Hermes's and Victoria
   Bibeau's Odyssey models; AC III's render of Jupiter; cutscene close-ups
   of Aita, Poseidon, Persephone and Hades; Alan Rikkin's only in-game
   look, a profile from Assassin's Creed's Abstergo lab.
   The Marquis de Sade's portrait is the wiki's studio render of his
   Unity model ("Development artwork"), in his white wig.
   Batch 10 portraits, all from the Assassin's Creed Wiki: Syndicate
   renders of Lucy Thorne, Bell, Dickens, Darwin, Marx, Nightingale and
   Queen Victoria; its database portraits of Abberline, Disraeli, Mary
   Anne and Duleep Singh; cutscene close-ups of Pearl Attaway, Maxwell
   Roth and Ned Wynert; Pyara's Chronicles: India model. Ethan Frye has
   no official art (his one scene shows him from behind): the emblem.
   Batch 9 portraits, all from the Assassin's Creed Wiki: Mirage's painted
   codex portraits, the style of Roshan's (the three Banu Musa cropped
   from their shared codex painting). The sharper 3D renders, promo
   posters and screenshots are among the candidates in portraits10.
   Batch 8 portraits, all from the Assassin's Creed Wiki: Rogue renders of
   Liam, Hope, Gist and the Chevalier; Unity screenshots of Germain (his
   silversmith look, not his robe), Bellec, Mirabeau and de la Serre
   (their renders are small); Napoleon from Dead Kings' promo art.
   Batch 7 portraits, all from the Assassin's Creed Wiki: AC III renders
   of Kaniehtí:io, Birch, Johnson, Church and Samuel Adams; AC III
   in-engine close-ups of Hickey, Pitcairn and Lafayette (their renders
   are small); Liberation Remastered database renders of Madeleine,
   Agaté and Gérald, with the white glow around them removed.
   Batch 6 portraits, all from the Assassin's Creed Wiki: the original
   Black Flag renders, to match Edward, Blackbeard and Adéwalé (each also
   has a Resynced render among the candidates in portraits7).
   Batch 5 portraits, all from the Assassin's Creed Wiki: AC II database
   portraits (256 wide, scaled up slightly) for Maria, Federico, Lorenzo,
   Uberto, Francesco, Bartolomeo, Antonio and Paola; La Volpe's
   Brotherhood render; Ahmet's Revelations promo render and Tarik's
   Revelations render. The owner's picks, small renders cropped wider and
   scaled up: Jacopo's AC II render, Yusuf's Revelations render and
   Suleiman's Revelations database render.
   Batch 4 portraits, all from the Assassin's Creed Wiki (the owner's
   picks for three): Al Mualim from Ubisoft's Revelations render sheet
   (an in-game headshot), Robert de Sablé's AC1 render (small, so scaled
   up), Maria Thorpe's Revelations render (her older look), Malik's AC1
   render, and young Abbas from Revelations' 1191 memories (no AC1 image
   of him exists).
   Lydia Frye and Jack the Ripper (candidates in the scratchpad's
   portraits4): Lydia's Syndicate render on the Assassin's Creed Wiki, and
   Jack from the expansion's promotional art.
   Lydia's facts (born 1893, Jacob's granddaughter, 1916, Churchill) agree
   on the wiki and Giant Bomb; Wikipedia gives 1916 and Churchill too.
   Jack the Ripper is "other" and his tie to the Brotherhood is left out:
   it is the expansion's twist. He counts as historical, as the game's
   take on the real, never-identified killer. Born c. 1860: the wiki's
   year, inside the 1853-1863 range the owner gives from police records.
   Rooks "drawn to his side" follows Wikipedia's wording.
*/

const CHARACTERS = [
  {
    "id": 1,
    "name": "Ezio Auditore da Firenze",
    "group": "assassin",
    "historical": false,
    "born": "1459",
    "year": 1459,
    "image": "images/characters/ezio-auditore-da-firenze.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed II: Discovery", "Assassin's Creed Brotherhood", "Assassin's Creed Revelations"],
    "family": [{"id": 11, "relation": "father"}, {"id": 89, "relation": "mother"}, {"id": 90, "relation": "brother"}, {"id": 257, "relation": "brother"}, {"id": 12, "relation": "sister"}, {"id": 10, "relation": "uncle"}, {"id": 13, "relation": "wife"}, {"id": 243, "relation": "daughter"}, {"id": 244, "relation": "son"}, {"id": 52, "relation": "descendant"}, {"id": 3, "relation": "descendant"}, {"id": 54, "relation": "descendant"}],
    "description": "A young Florentine nobleman whose carefree life ends when his family is betrayed. Trained by his uncle Mario, he grows into a master Assassin who will one day lead the Brotherhood in Italy."
  },
  {
    "id": 2,
    "name": "Altaïr Ibn-La'Ahad",
    "group": "assassin",
    "historical": false,
    "born": "1165",
    "year": 1189,
    "image": "images/characters/altair-ibn-laahad.webp",
    "games": ["Assassin's Creed", "Assassin's Creed: Altaïr's Chronicles", "Assassin's Creed II", "Assassin's Creed: Bloodlines", "Assassin's Creed Revelations"],
    "family": [{"id": 87, "relation": "wife"}, {"id": 195, "relation": "son"}, {"id": 202, "relation": "son"}, {"id": 3, "relation": "descendant"}],
    "description": "A gifted but arrogant Assassin of the Levantine Brotherhood during the Third Crusade, stripped of his rank and sent to earn it back by hunting nine men across Damascus, Acre and Jerusalem.",
    "aside": "Cannot swim."
  },
  {
    "id": 3,
    "name": "Desmond Miles",
    "group": "assassin",
    "historical": false,
    "born": "1987",
    "year": 2012,
    "image": "images/characters/desmond-miles.webp",
    "games": ["Assassin's Creed", "Assassin's Creed II", "Assassin's Creed Brotherhood", "Assassin's Creed Revelations", "Assassin's Creed III", "Assassin's Creed Valhalla"],
    "family": [{"id": 52, "relation": "father"}, {"id": 70, "relation": "ancestor"}, {"id": 2, "relation": "ancestor"}, {"id": 1, "relation": "ancestor"}, {"id": 14, "relation": "ancestor"}, {"id": 15, "relation": "ancestor"}, {"id": 16, "relation": "ancestor"}, {"id": 202, "relation": "ancestor"}, {"id": 234, "relation": "son"}],
    "description": "A bartender descended from a long line of Assassins, taken by Abstergo Industries in 2012 and made to relive his ancestors' memories in a machine called the Animus."
  },
  {
    "id": 4,
    "name": "Leonardo da Vinci",
    "group": "other",
    "historical": true,
    "born": "1452",
    "year": 1476,
    "image": "images/characters/leonardo-da-vinci.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "description": "The Renaissance painter, inventor and engineer, here a warm and endlessly curious friend of Ezio who builds his gadgets and deciphers the pages of an ancient codex.",
    "aside": "Don't forget to hug him."
  },
  {
    "id": 5,
    "name": "Rodrigo Borgia",
    "aka": ["Pope Alexander VI"],
    "group": "templar",
    "historical": true,
    "born": "1431",
    "year": 1476,
    "image": "images/characters/rodrigo-borgia.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "family": [{"id": 6, "relation": "son"}, {"id": 7, "relation": "daughter"}, {"id": 208, "relation": "grandson"}],
    "description": "The Spanish cardinal who became Pope Alexander VI, here the Grand Master of the Templar Order in Italy and a patient, ruthless schemer."
  },
  {
    "id": 6,
    "name": "Cesare Borgia",
    "group": "templar",
    "historical": true,
    "born": "1475",
    "year": 1500,
    "image": "images/characters/cesare-borgia.webp",
    "games": ["Assassin's Creed Brotherhood"],
    "family": [{"id": 5, "relation": "father"}, {"id": 7, "relation": "sister"}, {"id": 208, "relation": "nephew"}],
    "description": "Son of Rodrigo Borgia and captain-general of the papal armies, a ruthless commander who means to unite Italy under his own rule."
  },
  {
    "id": 7,
    "name": "Lucrezia Borgia",
    "group": "templar",
    "historical": true,
    "born": "1480",
    "year": 1500,
    "image": "images/characters/lucrezia-borgia.webp",
    "games": ["Assassin's Creed Brotherhood"],
    "family": [{"id": 5, "relation": "father"}, {"id": 6, "relation": "brother"}, {"id": 208, "relation": "son"}],
    "description": "Daughter of Rodrigo Borgia and sister of Cesare, a sharp and dangerous figure at the papal court in Rome."
  },
  {
    "id": 8,
    "name": "Caterina Sforza",
    "group": "other",
    "historical": true,
    "born": "1463",
    "year": 1481,
    "image": "images/characters/caterina-sforza.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "description": "The fearless Countess of Forlì, who defends her city against all comers and becomes one of Ezio's staunchest allies."
  },
  {
    "id": 9,
    "name": "Niccolò Machiavelli",
    "group": "assassin",
    "historical": true,
    "born": "1469",
    "year": 1488,
    "image": "images/characters/niccolo-machiavelli.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "description": "The Florentine diplomat and political thinker, here a cool-headed member of the Assassins who is often at odds with Ezio."
  },
  {
    "id": 10,
    "name": "Mario Auditore",
    "group": "assassin",
    "historical": false,
    "born": "1434",
    "year": 1476,
    "image": "images/characters/mario-auditore.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "family": [{"id": 11, "relation": "brother"}, {"id": 90, "relation": "nephew"}, {"id": 1, "relation": "nephew"}, {"id": 257, "relation": "nephew"}, {"id": 12, "relation": "niece"}, {"id": 243, "relation": "great-niece"}, {"id": 244, "relation": "great-nephew"}],
    "description": "Ezio's uncle, a gruff condottiere who runs the family's villa at Monteriggioni and teaches his nephew how to fight.",
    "aside": "And yes, he says it: \"It's-a me, Mario!\""
  },
  {
    "id": 11,
    "name": "Giovanni Auditore da Firenze",
    "group": "assassin",
    "historical": false,
    "born": "1436",
    "year": 1459,
    "image": "images/characters/giovanni-auditore-da-firenze.webp",
    "games": ["Assassin's Creed II"],
    "family": [{"id": 89, "relation": "wife"}, {"id": 90, "relation": "son"}, {"id": 1, "relation": "son"}, {"id": 257, "relation": "son"}, {"id": 12, "relation": "daughter"}, {"id": 10, "relation": "brother"}, {"id": 243, "relation": "granddaughter"}, {"id": 244, "relation": "grandson"}],
    "description": "Ezio's father, a respected Florentine banker who leads a secret second life in the service of the Assassins."
  },
  {
    "id": 12,
    "name": "Claudia Auditore da Firenze",
    "group": "assassin",
    "historical": false,
    "born": "1461",
    "year": 1476,
    "image": "images/characters/claudia-auditore-da-firenze.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "family": [{"id": 11, "relation": "father"}, {"id": 89, "relation": "mother"}, {"id": 90, "relation": "brother"}, {"id": 1, "relation": "brother"}, {"id": 257, "relation": "brother"}, {"id": 10, "relation": "uncle"}, {"id": 243, "relation": "niece"}, {"id": 244, "relation": "nephew"}],
    "description": "Ezio's younger sister, quick-witted and capable, who keeps the family's affairs in order and refuses to be left on the sidelines."
  },
  {
    "id": 13,
    "name": "Sofia Sartor",
    "group": "other",
    "historical": false,
    "born": "1476",
    "year": 1511,
    "image": "images/characters/sofia-sartor.webp",
    "games": ["Assassin's Creed Revelations"],
    "family": [{"id": 1, "relation": "husband"}, {"id": 243, "relation": "daughter"}, {"id": 244, "relation": "son"}],
    "description": "A Venetian bookseller in Constantinople who helps Ezio track down the keys to the library of Altaïr."
  },
  {
    "id": 14,
    "name": "Edward Kenway",
    "group": "assassin",
    "historical": false,
    "born": "1693",
    "year": 1715,
    "image": "images/characters/edward-kenway.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "family": [{"id": 245, "relation": "wife"}, {"id": 260, "relation": "wife"}, {"id": 246, "relation": "daughter"}, {"id": 15, "relation": "son"}, {"id": 16, "relation": "grandson"}, {"id": 52, "relation": "descendant"}, {"id": 3, "relation": "descendant"}, {"id": 223, "relation": "descendant"}, {"id": 224, "relation": "descendant"}],
    "description": "A Welsh privateer turned pirate captain in the Caribbean, more interested in fortune and fame than in the war between Assassins and Templars he stumbles into."
  },
  {
    "id": 15,
    "name": "Haytham Kenway",
    "group": "templar",
    "historical": false,
    "born": "1725",
    "year": 1754,
    "image": "images/characters/haytham-kenway.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed IV: Black Flag", "Assassin's Creed Rogue"],
    "family": [{"id": 14, "relation": "father"}, {"id": 260, "relation": "mother"}, {"id": 246, "relation": "half-sister"}, {"id": 16, "relation": "son"}, {"id": 52, "relation": "descendant"}, {"id": 3, "relation": "descendant"}],
    "description": "Son of Edward Kenway, raised in London and trained from childhood with the sword. He sails to the American colonies to build the Templar Order there."
  },
  {
    "id": 16,
    "name": "Ratonhnhaké:ton",
    "aka": ["Connor", "Connor Kenway"],
    "group": "assassin",
    "historical": false,
    "born": "1756",
    "year": 1760,
    "image": "images/characters/ratonhnhake-ton.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed III: Liberation"],
    "family": [{"id": 15, "relation": "father"}, {"id": 112, "relation": "mother"}, {"id": 14, "relation": "grandfather"}, {"id": 260, "relation": "grandmother"}, {"id": 246, "relation": "aunt"}, {"id": 52, "relation": "descendant"}, {"id": 3, "relation": "descendant"}],
    "description": "A Kanien'kehá:ka (Mohawk) man who takes the name Connor and joins the Assassins to protect his people during the American Revolution.",
    "aside": "Where is Charles Lee?"
  },
  {
    "id": 17,
    "name": "Shay Patrick Cormac",
    "group": "templar",
    "historical": false,
    "born": "1731",
    "year": 1752,
    "image": "images/characters/shay-patrick-cormac.webp",
    "games": ["Assassin's Creed Rogue"],
    "description": "An Irish-American sailor trained as an Assassin, whose doubts about the Brotherhood set him on a very different path during the Seven Years' War."
  },
  {
    "id": 18,
    "name": "Adéwalé",
    "group": "assassin",
    "historical": false,
    "born": "1692",
    "year": 1715,
    "image": "images/characters/adewale.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Rogue", "Assassin's Creed Black Flag Resynced"],
    "description": "Born into slavery in Trinidad, he escapes to become quartermaster of Edward Kenway's ship, the Jackdaw, and later fights for the freedom of others as an Assassin."
  },
  {
    "id": 19,
    "name": "Aveline de Grandpré",
    "group": "assassin",
    "historical": false,
    "born": "1747",
    "year": 1765,
    "image": "images/characters/aveline-de-grandpre.webp",
    "games": ["Assassin's Creed III: Liberation", "Assassin's Creed IV: Black Flag"],
    "family": [{"id": 120, "relation": "stepmother"}],
    "description": "Daughter of a French merchant and an enslaved woman, raised in New Orleans, who moves between three personas to fight injustice in Louisiana."
  },
  {
    "id": 20,
    "name": "Achilles Davenport",
    "group": "assassin",
    "historical": false,
    "born": "c. 1710",
    "year": 1752,
    "image": "images/characters/achilles-davenport.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed Rogue"],
    "description": "Mentor of the Colonial Assassins in North America, who trains a new generation from his homestead in Massachusetts."
  },
  {
    "id": 21,
    "name": "Edward Thatch",
    "aka": ["Blackbeard", "Edward Teach"],
    "group": "other",
    "historical": true,
    "born": "c. 1680",
    "year": 1715,
    "image": "images/characters/edward-thatch.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "The most feared pirate in the Caribbean, a larger-than-life captain who becomes a friend and mentor to Edward Kenway."
  },
  {
    "id": 22,
    "name": "Charles Lee",
    "group": "templar",
    "historical": true,
    "born": "1731",
    "year": 1754,
    "image": "images/characters/charles-lee.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed Rogue"],
    "description": "A British-born soldier who becomes a general of the Continental Army, and a loyal follower of Haytham Kenway."
  },
  {
    "id": 23,
    "name": "George Washington",
    "group": "other",
    "historical": true,
    "born": "1732",
    "year": 1754,
    "image": "images/characters/george-washington.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed Rogue"],
    "description": "Commander-in-chief of the Continental Army and later the first President of the United States, whom Connor fights alongside during the Revolution."
  },
  {
    "id": 24,
    "name": "Minerva",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/minerva.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed III", "Assassin's Creed Valhalla"],
    "description": "A member of the Isu, the advanced civilisation that ruled the Earth before humanity, who left messages for the Assassins across thousands of years."
  },
  {
    "id": 25,
    "name": "Juno",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/juno.webp",
    "games": ["Assassin's Creed Brotherhood", "Assassin's Creed III", "Assassin's Creed IV: Black Flag", "Assassin's Creed Syndicate", "Assassin's Creed Valhalla"],
    "family": [{"id": 161, "relation": "husband"}],
    "description": "An Isu scientist from the age before the great catastrophe, whose voice reaches Desmond across thousands of years from the vaults her people left behind."
  },
  {
    "id": 26,
    "name": "Bayek of Siwa",
    "group": "assassin",
    "historical": false,
    "born": "c. 85 BCE",
    "year": -49,
    "image": "images/characters/bayek-of-siwa.webp",
    "games": ["Assassin's Creed Origins"],
    "family": [{"id": 27, "relation": "wife"}, {"id": 170, "relation": "son"}],
    "description": "One of the last Medjay, sworn protectors of Egypt's people, who leaves his village of Siwa to hunt down the masked men who tore his family apart."
  },
  {
    "id": 27,
    "name": "Aya",
    "aka": ["Amunet"],
    "group": "assassin",
    "historical": false,
    "born": "c. 85 BCE",
    "year": -48,
    "image": "images/characters/aya.webp",
    "games": ["Assassin's Creed Origins"],
    "family": [{"id": 30, "relation": "ancestor"}, {"id": 182, "relation": "ancestor"}, {"id": 247, "relation": "ancestor"}, {"id": 248, "relation": "ancestor"}, {"id": 26, "relation": "husband"}, {"id": 170, "relation": "son"}],
    "description": "Bayek's wife, a sharp and determined warrior from Alexandria who carries their fight against a secret order from the banks of the Nile to the heart of Rome."
  },
  {
    "id": 28,
    "name": "Cleopatra",
    "group": "other",
    "historical": true,
    "born": "69 BCE",
    "year": -48,
    "image": "images/characters/cleopatra.webp",
    "games": ["Assassin's Creed Origins"],
    "family": [{"id": 168, "relation": "brother"}, {"id": 239, "relation": "son"}],
    "description": "The young queen of Egypt, driven from her throne by her brother Ptolemy XIII, who sees in Bayek and Aya useful allies in winning it back."
  },
  {
    "id": 29,
    "name": "Julius Caesar",
    "group": "templar",
    "historical": true,
    "born": "100 BCE",
    "year": -48,
    "image": "images/characters/julius-caesar.webp",
    "games": ["Assassin's Creed Origins"],
    "family": [{"id": 239, "relation": "son"}],
    "description": "The Roman general whose arrival in Egypt in the middle of a civil war tips the balance of power and draws him into Cleopatra's fight for the throne."
  },
  {
    "id": 30,
    "name": "Kassandra",
    "aka": ["The Eagle Bearer"],
    "group": "other",
    "historical": false,
    "born": "458 BCE",
    "year": -431,
    "image": "images/characters/kassandra.webp",
    "games": ["Assassin's Creed Odyssey", "Assassin's Creed Valhalla"],
    "family": [{"id": 178, "relation": "father"}, {"id": 173, "relation": "mother"}, {"id": 174, "relation": "stepfather"}, {"id": 31, "relation": "half-brother"}, {"id": 198, "relation": "grandfather"}, {"id": 248, "relation": "son"}, {"id": 27, "relation": "descendant"}],
    "description": "A Spartan-born mercenary, or misthios, scraping a living on the island of Kephallonia when the Peloponnesian War and the search for her family pull her across the Greek world.",
    "aside": "Malaká!"
  },
  {
    "id": 31,
    "name": "Alexios",
    "group": "other",
    "historical": false,
    "born": "451 BCE",
    "year": -431,
    "image": "images/characters/alexios.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 174, "relation": "father"}, {"id": 173, "relation": "mother"}, {"id": 30, "relation": "half-sister"}, {"id": 198, "relation": "grandfather"}, {"id": 248, "relation": "nephew"}],
    "description": "A Spartan-born mercenary, or misthios, and the hero of Odyssey for players who choose him instead of Kassandra, caught up in the Peloponnesian War."
  },
  {
    "id": 32,
    "name": "Eivor Varinsdottir",
    "aka": ["Eivor Wolf-Kissed"],
    "group": "assassin",
    "historical": false,
    "born": "847",
    "year": 855,
    "image": "images/characters/eivor-varinsdottir.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 252, "relation": "father"}, {"id": 253, "relation": "mother"}, {"id": 190, "relation": "adoptive father"}, {"id": 33, "relation": "foster brother"}, {"id": 254, "relation": "cousin"}],
    "description": "A fierce Viking raider of the Raven Clan who leaves Norway with her brother Sigurd to carve out a new home for their people in ninth-century England."
  },
  {
    "id": 33,
    "name": "Sigurd Styrbjornsson",
    "group": "other",
    "historical": false,
    "born": "842",
    "year": 855,
    "image": "images/characters/sigurd-styrbjornsson.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 190, "relation": "father"}, {"id": 183, "relation": "wife"}, {"id": 32, "relation": "foster sister"}],
    "description": "Eivor's adoptive brother and the son of a Norwegian jarl, a proud and restless leader who brings his clan across the sea to settle in England."
  },
  {
    "id": 34,
    "name": "Basim Ibn Ishaq",
    "group": "assassin",
    "historical": false,
    "born": "c. 844",
    "year": 861,
    "image": "images/characters/basim-ibn-ishaq.webp",
    "games": ["Assassin's Creed Valhalla", "Assassin's Creed Mirage"],
    "description": "A quick-witted street thief in ninth-century Baghdad, troubled by strange visions, who is taken in by the Hidden Ones and trained in their ways."
  },
  {
    "id": 35,
    "name": "Roshan",
    "group": "assassin",
    "historical": false,
    "born": "c. 802",
    "year": 861,
    "image": "images/characters/roshan.webp",
    "games": ["Assassin's Creed Mirage"],
    "stories": "Novel: Daughter of No One; comic: A Soar of Eagles",
    "description": "A seasoned Master of the Hidden Ones, wry and demanding, who takes the young Basim under her wing and teaches him the Creed."
  },
  {
    "id": 36,
    "name": "Arno Dorian",
    "group": "assassin",
    "historical": false,
    "born": "1768",
    "year": 1776,
    "image": "images/characters/arno-dorian.webp",
    "games": ["Assassin's Creed Rogue", "Assassin's Creed Unity"],
    "family": [{"id": 258, "relation": "father"}, {"id": 130, "relation": "adoptive father"}],
    "description": "A charming young Frenchman raised in a noble household at Versailles, who is drawn into the Assassins' fight amid the chaos of the French Revolution."
  },
  {
    "id": 37,
    "name": "Élise de la Serre",
    "group": "templar",
    "historical": false,
    "born": "1768",
    "year": 1776,
    "image": "images/characters/elise-de-la-serre.webp",
    "games": ["Assassin's Creed Unity"],
    "family": [{"id": 130, "relation": "father"}],
    "description": "Arno's childhood love, the fearless and headstrong daughter of a Templar Grand Master, who meets the Revolution with a sword in her hand."
  },
  {
    "id": 38,
    "name": "Jacob Frye",
    "group": "assassin",
    "historical": false,
    "born": "1847",
    "year": 1868,
    "image": "images/characters/jacob-frye.webp",
    "games": ["Assassin's Creed Syndicate"],
    "family": [{"id": 154, "relation": "father"}, {"id": 39, "relation": "twin sister"}, {"id": 82, "relation": "granddaughter"}],
    "description": "Evie's twin brother, a brash and charming Assassin who arrives in Victorian London set on taking the city back from its gangs one street at a time."
  },
  {
    "id": 39,
    "name": "Evie Frye",
    "group": "assassin",
    "historical": false,
    "born": "1847",
    "year": 1868,
    "image": "images/characters/evie-frye.webp",
    "games": ["Assassin's Creed Syndicate"],
    "family": [{"id": 154, "relation": "father"}, {"id": 38, "relation": "twin brother"}, {"id": 41, "relation": "husband"}, {"id": 82, "relation": "great-niece"}],
    "description": "Jacob's twin sister, a patient and clever Assassin who comes to London in search of a Piece of Eden rather than a fight with the gangs."
  },
  {
    "id": 40,
    "name": "Crawford Starrick",
    "group": "templar",
    "historical": false,
    "born": "1827",
    "year": 1868,
    "image": "images/characters/crawford-starrick.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The Grand Master of the Templars in Britain, a cold industrialist whose factories, banks and gangs hold Victorian London in their grip."
  },
  {
    "id": 41,
    "name": "Henry Green",
    "aka": ["Jayadeep Mir", "The Ghost"],
    "group": "assassin",
    "historical": false,
    "born": "1843",
    "year": 1868,
    "image": "images/characters/henry-green.webp",
    "games": ["Assassin's Creed Syndicate"],
    "stories": "Novel: Underworld; comic: Locus",
    "family": [{"id": 43, "relation": "father"}, {"id": 155, "relation": "mother"}, {"id": 39, "relation": "wife"}],
    "description": "The quiet keeper of the Assassins' bureau in London, an antiques dealer born in India who becomes the Frye twins' closest ally in the city."
  },
  {
    "id": 42,
    "name": "Shao Jun",
    "group": "assassin",
    "historical": false,
    "born": "1505",
    "year": 1526,
    "image": "images/characters/shao-jun.webp",
    "games": ["Assassin's Creed Chronicles: China"],
    "family": [{"id": 212, "relation": "descendant"}, {"id": 225, "relation": "descendant"}],
    "description": "The last Assassin of the Chinese Brotherhood, trained in Italy by Ezio Auditore, who returns to Ming China to bring down those who destroyed her order."
  },
  {
    "id": 43,
    "name": "Arbaaz Mir",
    "group": "assassin",
    "historical": false,
    "year": 1841,
    "image": "images/characters/arbaaz-mir.webp",
    "games": ["Assassin's Creed Chronicles: India"],
    "stories": "Graphic novel: Brahman; novel: Underworld",
    "family": [{"id": 155, "relation": "wife"}, {"id": 41, "relation": "son"}],
    "description": "An Assassin of the Indian Brotherhood in the Sikh Empire of the 1840s, caught between two empires as he guards a precious relic."
  },
  {
    "id": 44,
    "name": "Nikolai Orelov",
    "group": "assassin",
    "historical": false,
    "year": 1918,
    "image": "images/characters/nikolai-orelov.webp",
    "games": ["Assassin's Creed Chronicles: Russia"],
    "family": [{"id": 249, "relation": "wife"}, {"id": 250, "relation": "daughter"}, {"id": 251, "relation": "son"}, {"id": 67, "relation": "great-grandson"}],
    "description": "A weary Russian Assassin in 1918, as revolution sweeps the country, who takes on one last mission before he hopes to start a new life with his family."
  },
  {
    "id": 45,
    "name": "Naoe",
    "aka": ["Fujibayashi Naoe"],
    "group": "assassin",
    "historical": false,
    "born": "c. 1564",
    "year": 1579,
    "image": "images/characters/naoe.webp",
    "games": ["Assassin's Creed Shadows"],
    "family": [{"id": 228, "relation": "father"}, {"id": 200, "relation": "mother"}],
    "description": "A young shinobi of Iga, the daughter of Fujibayashi Nagato, trained in stealth and the blade as war closes in on her home province."
  },
  {
    "id": 46,
    "name": "Yasuke",
    "aka": ["Diogo"],
    "group": "assassin",
    "historical": true,
    "born": "c. 1555",
    "year": 1581,
    "image": "images/characters/yasuke.webp",
    "games": ["Assassin's Creed Shadows"],
    "description": "An African warrior who comes to Japan and enters the service of the warlord Oda Nobunaga, becoming a samurai in the Sengoku period."
  },
  {
    "id": 47,
    "name": "Oda Nobunaga",
    "group": "other",
    "historical": true,
    "born": "1534",
    "year": 1581,
    "image": "images/characters/oda-nobunaga.webp",
    "games": ["Assassin's Creed Shadows"],
    "description": "The ambitious and ruthless warlord bent on uniting Japan under his rule, the most feared man of the Sengoku period."
  },
  {
    "id": 48,
    "name": "Layla Hassan",
    "group": "assassin",
    "historical": false,
    "born": "1984",
    "year": 2017,
    "image": "images/characters/layla-hassan.webp",
    "games": ["Assassin's Creed Origins", "Assassin's Creed Odyssey", "Assassin's Creed Valhalla"],
    "description": "A brilliant and impatient Abstergo engineer who builds her own portable Animus to explore the memories of people the company has overlooked."
  },
  {
    "id": 49,
    "name": "Lucy Stillman",
    "group": "templar",
    "historical": false,
    "born": "1988",
    "year": 2012,
    "image": "images/characters/lucy-stillman.webp",
    "games": ["Assassin's Creed", "Assassin's Creed II", "Assassin's Creed Brotherhood", "Assassin's Creed Revelations"],
    "description": "A brilliant scientist working inside Abstergo Industries, and the first friendly face Desmond Miles meets in the Animus lab."
  },
  {
    "id": 50,
    "name": "Shaun Hastings",
    "group": "assassin",
    "historical": false,
    "born": "1985",
    "year": 2012,
    "image": "images/characters/shaun-hastings.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood", "Assassin's Creed Revelations", "Assassin's Creed III", "Assassin's Creed IV: Black Flag", "Assassin's Creed Syndicate", "Assassin's Creed Valhalla"],
    "description": "The modern-day Assassins' sharp-tongued British historian, who fills in the history behind every memory with very dry wit."
  },
  {
    "id": 51,
    "name": "Rebecca Crane",
    "group": "assassin",
    "historical": false,
    "born": "1984",
    "year": 2012,
    "image": "images/characters/rebecca-crane.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood", "Assassin's Creed Revelations", "Assassin's Creed III", "Assassin's Creed IV: Black Flag", "Assassin's Creed Syndicate", "Assassin's Creed Valhalla"],
    "stories": "Novel: Last Descendants: Tomb of the Khan",
    "description": "The modern-day Assassins' cheerful technical wizard, who built and looks after their own Animus, which she calls Baby."
  },
  {
    "id": 52,
    "name": "William Miles",
    "group": "assassin",
    "historical": false,
    "born": "1948",
    "year": 2012,
    "image": "images/characters/william-miles.webp",
    "games": ["Assassin's Creed Revelations", "Assassin's Creed III", "Assassin's Creed Origins"],
    "family": [{"id": 1, "relation": "ancestor"}, {"id": 14, "relation": "ancestor"}, {"id": 15, "relation": "ancestor"}, {"id": 16, "relation": "ancestor"}, {"id": 3, "relation": "son"}, {"id": 234, "relation": "grandson"}],
    "description": "Desmond's father and a leader of the modern-day Assassins, a stern and demanding man who puts the Brotherhood first."
  },
  {
    "id": 53,
    "name": "Warren Vidic",
    "group": "templar",
    "historical": false,
    "born": "1940s",
    "year": 2012,
    "image": "images/characters/warren-vidic.webp",
    "games": ["Assassin's Creed", "Assassin's Creed II", "Assassin's Creed Revelations", "Assassin's Creed III"],
    "stories": "Comics: The Fall, The Chain; graphic novel: Bloodstone",
    "description": "A cold and calculating scientist at Abstergo Industries who runs the Animus project and holds Desmond Miles captive to search his memories."
  },
  {
    "id": 54,
    "name": "Clay Kaczmarek",
    "aka": ["Subject 16"],
    "group": "assassin",
    "historical": false,
    "born": "1982",
    "year": 2012,
    "image": "images/characters/clay-kaczmarek.webp",
    "games": ["Assassin's Creed Revelations"],
    "family": [{"id": 1, "relation": "ancestor"}],
    "description": "Abstergo's test subject before Desmond, known only as Subject 16, who leaves cryptic messages and puzzles hidden inside the Animus."
  },
  {
    "id": 55,
    "name": "Juhani Otso Berg",
    "aka": ["Otso Berg"],
    "group": "templar",
    "historical": false,
    "born": "1985",
    "year": 2014,
    "image": "images/characters/juhani-otso-berg.webp",
    "games": ["Assassin's Creed Rogue", "Assassin's Creed Syndicate", "Assassin's Creed Chronicles: Russia", "Assassin's Creed Odyssey"],
    "stories": "Comics: Templars, Uprising, Reflections; graphic novel: Brahman",
    "description": "A Finnish former special forces officer who leads Abstergo's Sigma Team, hunting Assassins and Pieces of Eden for the Templars."
  },
  {
    "id": 56,
    "name": "Hytham",
    "group": "assassin",
    "historical": false,
    "born": "850s",
    "year": 872,
    "image": "images/characters/hytham.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Novels: The Golden City, Geirmund's Saga, Sword of the White Horse; graphic novel: The Hidden Codex",
    "description": "A young and earnest Hidden One who comes to England with Basim and keeps the Brotherhood's bureau in the Raven Clan's settlement."
  },
  {
    "id": 57,
    "name": "Callum Lynch",
    "aka": ["Cal Lynch"],
    "group": "assassin",
    "historical": false,
    "born": "1979",
    "year": 1986,
    "image": "images/characters/callum-lynch.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 193, "relation": "father"}, {"id": 261, "relation": "mother"}, {"id": 58, "relation": "ancestor"}],
    "description": "A death-row prisoner who is taken by Abstergo and made to relive the memories of his ancestor Aguilar in the Animus."
  },
  {
    "id": 58,
    "name": "Aguilar de Nerha",
    "group": "assassin",
    "historical": false,
    "year": 1492,
    "image": "images/characters/aguilar-de-nerha.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 57, "relation": "descendant"}, {"id": 261, "relation": "descendant"}],
    "description": "An Assassin in fifteenth-century Andalusia, sworn to keep the Apple of Eden out of the hands of the Spanish Inquisition."
  },
  {
    "id": 59,
    "name": "María",
    "group": "assassin",
    "historical": false,
    "year": 1492,
    "image": "images/characters/maria.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "description": "Aguilar's fellow Assassin and partner in fifteenth-century Spain, a fearless fighter in the Brotherhood's war against the Inquisition."
  },
  {
    "id": 60,
    "name": "Charlotte de la Cruz",
    "group": "assassin",
    "historical": false,
    "born": "1992",
    "year": 2015,
    "image": "images/characters/charlotte-de-la-cruz.webp",
    "games": [],
    "stories": "Comics: Assassins, Uprising",
    "family": [{"id": 62, "relation": "ancestor"}, {"id": 203, "relation": "ancestor"}, {"id": 231, "relation": "ancestor"}],
    "description": "An overqualified office worker in San Diego whose obsession with conspiracy theories leads her straight into the Assassins' secret war."
  },
  {
    "id": 61,
    "name": "Galina Voronina",
    "group": "assassin",
    "historical": false,
    "born": "1983",
    "year": 2015,
    "image": "images/characters/galina-voronina.webp",
    "games": ["Assassin's Creed Syndicate"],
    "stories": "Comics: Assassins, Uprising",
    "description": "A tough, uncompromising Russian Assassin who leads the modern-day cell that takes Charlotte de la Cruz under its wing."
  },
  {
    "id": 62,
    "name": "Tom Stoddard",
    "aka": ["Thomas Stoddard"],
    "group": "assassin",
    "historical": false,
    "year": 1692,
    "image": "images/characters/tom-stoddard.webp",
    "games": [],
    "stories": "Comics: Assassins",
    "family": [{"id": 231, "relation": "ancestor"}, {"id": 60, "relation": "descendant"}],
    "description": "A seasoned Assassin in 1692 Salem, an ancestor of Charlotte de la Cruz, caught up in the witch trials as hysteria grips the town."
  },
  {
    "id": 63,
    "name": "Quila",
    "group": "other",
    "historical": false,
    "year": 1534,
    "image": "images/characters/quila.webp",
    "games": [],
    "stories": "Comics: Assassins",
    "description": "An Inca courier in the last days of the Inca Empire, racing across the Andes as the Spanish conquest closes in."
  },
  {
    "id": 64,
    "name": "Darius Gift",
    "group": "templar",
    "historical": false,
    "year": 1927,
    "games": [],
    "stories": "Comics: Templars",
    "description": "A young and privileged Templar of the British Rite, sent to 1920s Shanghai on his first assignment for the Order."
  },
  {
    "id": 65,
    "name": "Albert Bolden",
    "aka": ["Albie Bolden"],
    "group": "templar",
    "historical": false,
    "born": "1893",
    "year": 1927,
    "image": "images/characters/albert-bolden.webp",
    "games": [],
    "stories": "Comics: Templars, Uprising",
    "family": [{"id": 66, "relation": "son"}, {"id": 232, "relation": "ancestor"}],
    "description": "A jazz trumpeter from Baltimore and a Templar in 1920s Shanghai, caught up in a struggle to root out corruption within the Order."
  },
  {
    "id": 66,
    "name": "André Bolden",
    "aka": ["Dre Bolden"],
    "group": "templar",
    "historical": false,
    "born": "1944",
    "year": 2016,
    "image": "images/characters/andre-bolden.webp",
    "games": [],
    "stories": "Comics: Templars, Uprising",
    "family": [{"id": 65, "relation": "father"}, {"id": 232, "relation": "ancestor"}],
    "description": "Albert Bolden's son, an older man in 2016 whose family memories suddenly become of great interest to Abstergo."
  },
  {
    "id": 67,
    "name": "Daniel Cross",
    "group": "templar",
    "historical": false,
    "born": "1974",
    "year": 2012,
    "image": "images/characters/daniel-cross.webp",
    "games": ["Assassin's Creed III"],
    "stories": "Comics: The Fall, The Chain",
    "family": [{"id": 251, "relation": "grandfather"}, {"id": 250, "relation": "great-aunt"}, {"id": 44, "relation": "great-grandfather"}, {"id": 249, "relation": "great-grandmother"}],
    "description": "A troubled drifter plagued by visions of his ancestor Nikolai Orelov, who is drawn into the war between the Assassins and the Templars."
  },
  {
    "id": 68,
    "name": "Jonathan Hawk",
    "group": "assassin",
    "historical": false,
    "year": 2012,
    "image": "images/characters/jonathan-hawk.webp",
    "games": [],
    "stories": "Graphic novels: Accipiter, Hawk, El Cakr, Leila",
    "family": [{"id": 69, "relation": "ancestor"}, {"id": 241, "relation": "ancestor"}],
    "description": "A London Assassin and a friend of Desmond Miles, sent to find a powerful ancient sceptre through the memories of his ancestor."
  },
  {
    "id": 69,
    "name": "Numa Al'Khamsin",
    "aka": ["El Cakr"],
    "group": "assassin",
    "historical": false,
    "year": 1340,
    "image": "images/characters/numa-alkhamsin.webp",
    "games": [],
    "stories": "Graphic novels: Hawk, El Cakr, Leila",
    "family": [{"id": 68, "relation": "descendant"}],
    "description": "An elite Assassin of the Egyptian Brotherhood in the fourteenth century, known as El Cakr, the Hawk, who guards a powerful ancient sceptre."
  },
  {
    "id": 70,
    "name": "Aquilus",
    "group": "assassin",
    "historical": false,
    "year": 259,
    "image": "images/characters/aquilus.webp",
    "games": [],
    "stories": "Graphic novels: Desmond, Aquilus, Accipiter (the Ankh of Isis trilogy)",
    "family": [{"id": 241, "relation": "cousin"}, {"id": 3, "relation": "descendant"}],
    "description": "An Assassin of the third-century Roman Empire, one of Desmond Miles' ancestors, whose memories hold the secret of an ancient artefact."
  },
  {
    "id": 71,
    "name": "Eddie Gorm",
    "group": "assassin",
    "historical": false,
    "year": 1931,
    "image": "images/characters/eddie-gorm.webp",
    "games": [],
    "stories": "Comics: Conspiracies",
    "family": [{"id": 237, "relation": "grandson"}],
    "description": "The boss of London's East End docks, a small-time racketeer drawn into the Assassins' war during the Second World War."
  },
  {
    "id": 72,
    "name": "Tomo",
    "aka": ["Tomo Sakagawa"],
    "group": "assassin",
    "historical": false,
    "year": 2000,
    "games": [],
    "stories": "Graphic novel: Bloodstone; comics: Conspiracies",
    "description": "One of the youngest members of the Japanese Brotherhood, more scientist than fighter, who uncovers a conspiracy reaching back to the Vietnam War."
  },
  {
    "id": 73,
    "name": "Tommy Greyling",
    "aka": ["Thomas Greyling"],
    "group": "other",
    "historical": false,
    "year": 1863,
    "image": "images/characters/tommy-greyling.webp",
    "games": [],
    "stories": "Novel: Last Descendants; comic: Locus",
    "family": [{"id": 235, "relation": "descendant"}],
    "description": "A New York police officer in the 1863 draft riots who later becomes a Pinkerton detective on the trail of a killer in Victorian London."
  },
  {
    "id": 74,
    "name": "Li E",
    "group": "assassin",
    "historical": false,
    "born": "730",
    "year": 751,
    "image": "images/characters/li-e.webp",
    "games": [],
    "stories": "Manhua: Dynasty",
    "description": "A young man of eighth-century China who joins the Hidden Ones as the An Lushan Rebellion tears the Tang empire apart."
  },
  {
    "id": 75,
    "name": "Simon Hathaway",
    "group": "templar",
    "historical": false,
    "born": "1980s",
    "year": 2016,
    "games": [],
    "stories": "Novel: Heresy; comic: Uprising",
    "description": "A Templar historian at Abstergo who relives the memories of a companion of Joan of Arc to learn the secrets of a Sword of Eden."
  },
  {
    "id": 76,
    "name": "Owen Meyers",
    "group": "assassin",
    "historical": false,
    "born": "2001",
    "year": 2016,
    "games": [],
    "stories": "Novels: Last Descendants trilogy",
    "description": "A teenager desperate to clear his late father's name, who is recruited to explore the memories of his ancestors in the Animus."
  },
  {
    "id": 77,
    "name": "Javier Mondragón",
    "group": "assassin",
    "historical": false,
    "born": "2000",
    "year": 2016,
    "games": [],
    "stories": "Novels: Last Descendants trilogy",
    "description": "Owen's best friend, who follows him into the Animus and into the hidden war between the Assassins and the Templars."
  },
  {
    "id": 78,
    "name": "Pierrette Arnaud",
    "group": "assassin",
    "historical": false,
    "born": "c. 1833",
    "year": 1851,
    "games": [],
    "stories": "Novels: The Engine of History (The Magus Conspiracy, The Resurrection Plot)",
    "description": "A trapeze acrobat in mid-nineteenth-century Europe who is swept into the Assassins' fight to protect Ada Lovelace's Engine of History."
  },
  {
    "id": 79,
    "name": "Simeon Price",
    "group": "assassin",
    "historical": false,
    "born": "c. 1825",
    "year": 1852,
    "games": [],
    "stories": "Novels: The Engine of History (The Magus Conspiracy, The Resurrection Plot)",
    "description": "A seasoned British Assassin who, with Pierrette Arnaud, races to protect Ada Lovelace's Engine of History from a Templar-allied magician."
  },
  {
    "id": 80,
    "name": "Geirmund Hel-hide",
    "group": "other",
    "historical": true,
    "born": "c. 850",
    "year": 870,
    "games": [],
    "stories": "Novel: Geirmund's Saga",
    "description": "A Norse warrior from Rogaland in the Great Heathen Army's invasion of England, whose saga runs alongside Eivor's."
  },
  {
    "id": 81,
    "name": "Niamh of Argyll",
    "group": "assassin",
    "historical": false,
    "year": 878,
    "games": [],
    "stories": "Novel: Sword of the White Horse",
    "description": "A blind Norse-Gaelic woman at the court of King Alfred of Wessex, drawn into the Hidden Ones' fight to protect a sacred artefact."
  },
  {
    "id": 82,
    "name": "Lydia Frye",
    "group": "assassin",
    "historical": false,
    "born": "1893",
    "year": 1916,
    "image": "images/characters/lydia-frye.webp",
    "games": ["Assassin's Creed Syndicate"],
    "family": [{"id": 38, "relation": "grandfather"}, {"id": 39, "relation": "great-aunt"}],
    "description": "Jacob Frye's granddaughter, a British Assassin in London during the First World War, who works with Winston Churchill to root out enemy spies in Syndicate's 1916 memories."
  },
  {
    "id": 83,
    "name": "Jack the Ripper",
    "group": "other",
    "historical": true,
    "born": "c. 1860",
    "year": 1888,
    "image": "images/characters/jack-the-ripper.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The infamous Whitechapel killer of 1888, who draws members of the Rooks gang to his side and brings Evie Frye back to London in Syndicate's Jack the Ripper expansion."
  },
  {
    "id": 84,
    "name": "Al Mualim",
    "aka": ["Rashid ad-Din Sinan"],
    "group": "assassin",
    "historical": true,
    "born": "1135",
    "year": 1189,
    "image": "images/characters/al-mualim.webp",
    "games": ["Assassin's Creed", "Assassin's Creed: Altaïr's Chronicles", "Assassin's Creed Revelations"],
    "stories": "Novel: The Secret Crusade",
    "description": "The Mentor of the Assassins at Masyaf, a stern and revered old man who raised Altaïr in the Brotherhood and sends him out to hunt nine men across the Holy Land."
  },
  {
    "id": 85,
    "name": "Robert de Sablé",
    "group": "templar",
    "historical": true,
    "born": "c. 1150",
    "year": 1191,
    "image": "images/characters/robert-de-sable.webp",
    "games": ["Assassin's Creed"],
    "stories": "Novel: The Secret Crusade",
    "description": "The Grand Master of the Knights Templar during the Third Crusade, a ruthless knight who also rides in King Richard's army and the Assassins' most dangerous enemy in the Holy Land."
  },
  {
    "id": 86,
    "name": "Malik Al-Sayf",
    "group": "assassin",
    "historical": false,
    "born": "1165",
    "year": 1191,
    "image": "images/characters/malik-al-sayf.webp",
    "games": ["Assassin's Creed"],
    "stories": "Novel: The Secret Crusade",
    "description": "A proud and capable Assassin who goes into Solomon's Temple with Altaïr and his younger brother Kadar, and who later keeps the Brotherhood's bureau in Jerusalem."
  },
  {
    "id": 87,
    "name": "Maria Thorpe",
    "group": "other",
    "historical": false,
    "born": "c. 1160",
    "year": 1191,
    "image": "images/characters/maria-thorpe.webp",
    "games": ["Assassin's Creed", "Assassin's Creed II", "Assassin's Creed: Bloodlines", "Assassin's Creed Revelations"],
    "stories": "Novel: The Secret Crusade; comic: Reflections",
    "family": [{"id": 2, "relation": "husband"}, {"id": 195, "relation": "son"}, {"id": 202, "relation": "son"}],
    "description": "An English Templar in Robert de Sablé's service, sharp-tongued and handy with a sword, who crosses paths with Altaïr in Jerusalem during the Third Crusade."
  },
  {
    "id": 88,
    "name": "Abbas Sofian",
    "group": "assassin",
    "historical": false,
    "born": "1166",
    "year": 1189,
    "image": "images/characters/abbas-sofian.webp",
    "games": ["Assassin's Creed Revelations"],
    "stories": "Novel: The Secret Crusade",
    "description": "Altaïr's childhood friend at Masyaf, raised in the Brotherhood alongside him, whose friendship is soured by an old grievance over the fate of his father."
  },
  {
    "id": 89,
    "name": "Maria Auditore da Firenze",
    "group": "other",
    "historical": false,
    "born": "1432",
    "year": 1459,
    "image": "images/characters/maria-auditore-da-firenze.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "stories": "Short film: Assassin's Creed: Lineage",
    "family": [{"id": 11, "relation": "husband"}, {"id": 90, "relation": "son"}, {"id": 1, "relation": "son"}, {"id": 257, "relation": "son"}, {"id": 12, "relation": "daughter"}, {"id": 243, "relation": "granddaughter"}, {"id": 244, "relation": "grandson"}],
    "description": "Ezio's mother, a gracious Florentine noblewoman and patron of artists, and the warm heart of the Auditore household."
  },
  {
    "id": 90,
    "name": "Federico Auditore da Firenze",
    "group": "other",
    "historical": false,
    "born": "1456",
    "year": 1476,
    "image": "images/characters/federico-auditore-da-firenze.webp",
    "games": ["Assassin's Creed II"],
    "stories": "Short film: Assassin's Creed: Lineage",
    "family": [{"id": 11, "relation": "father"}, {"id": 89, "relation": "mother"}, {"id": 1, "relation": "brother"}, {"id": 257, "relation": "brother"}, {"id": 12, "relation": "sister"}, {"id": 10, "relation": "uncle"}, {"id": 243, "relation": "niece"}, {"id": 244, "relation": "nephew"}],
    "description": "Ezio's carefree older brother, quick with a joke and a fist, who leads him on races across the rooftops of Florence."
  },
  {
    "id": 91,
    "name": "Lorenzo de' Medici",
    "aka": ["Lorenzo il Magnifico"],
    "group": "other",
    "historical": true,
    "born": "1449",
    "year": 1476,
    "image": "images/characters/lorenzo-de-medici.webp",
    "games": ["Assassin's Creed II"],
    "stories": "Short film: Assassin's Creed: Lineage",
    "description": "The ruler of Florence in all but name, a great patron of artists and thinkers and a close friend of Ezio's father, Giovanni."
  },
  {
    "id": 92,
    "name": "Uberto Alberti",
    "group": "templar",
    "historical": false,
    "born": "1416",
    "year": 1476,
    "image": "images/characters/uberto-alberti.webp",
    "games": ["Assassin's Creed II"],
    "stories": "Short film: Assassin's Creed: Lineage",
    "description": "The Gonfaloniere of Florence, the city's chief magistrate, and a trusted friend of the Auditore family."
  },
  {
    "id": 93,
    "name": "Jacopo de' Pazzi",
    "group": "templar",
    "historical": true,
    "born": "1421",
    "year": 1478,
    "image": "images/characters/jacopo-de-pazzi.webp",
    "games": ["Assassin's Creed II"],
    "family": [{"id": 94, "relation": "nephew"}],
    "description": "The ageing head of the powerful Pazzi banking family, the Medici's great rivals for control of Florence."
  },
  {
    "id": 94,
    "name": "Francesco de' Pazzi",
    "group": "templar",
    "historical": true,
    "born": "1444",
    "year": 1478,
    "image": "images/characters/francesco-de-pazzi.webp",
    "games": ["Assassin's Creed II"],
    "family": [{"id": 93, "relation": "uncle"}],
    "description": "Jacopo's hot-headed nephew and Vieri's father, a Pazzi banker who burns with resentment of the Medici."
  },
  {
    "id": 95,
    "name": "La Volpe",
    "aka": ["Gilberto", "The Fox"],
    "group": "assassin",
    "historical": false,
    "year": 1478,
    "image": "images/characters/la-volpe.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "description": "Florence's elusive master thief, known as the Fox, who leads the city's guild of thieves and seems to hear of everything that happens in its streets."
  },
  {
    "id": 96,
    "name": "Bartolomeo d'Alviano",
    "group": "assassin",
    "historical": true,
    "born": "1455",
    "year": 1486,
    "image": "images/characters/bartolomeo-dalviano.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed Brotherhood"],
    "description": "A boisterous condottiere, a mercenary captain with a booming laugh who takes on the Templars with his men and his beloved sword, Bianca."
  },
  {
    "id": 97,
    "name": "Antonio de Magianis",
    "group": "assassin",
    "historical": false,
    "born": "1443",
    "year": 1481,
    "image": "images/characters/antonio-de-magianis.webp",
    "games": ["Assassin's Creed II", "Assassin's Creed II: Discovery"],
    "description": "The leader of the thieves' guild in Venice, a sharp-tongued schemer with no love for the nobles who rule the city."
  },
  {
    "id": 98,
    "name": "Paola",
    "group": "assassin",
    "historical": false,
    "born": "1438",
    "year": 1476,
    "image": "images/characters/paola.webp",
    "games": ["Assassin's Creed II"],
    "description": "The poised madam of Florence's most elegant courtesan house, who teaches a hunted young Ezio the art of vanishing into a crowd."
  },
  {
    "id": 99,
    "name": "Yusuf Tazim",
    "group": "assassin",
    "historical": false,
    "born": "c. 1467",
    "year": 1511,
    "image": "images/characters/yusuf-tazim.webp",
    "games": ["Assassin's Creed Revelations"],
    "family": [{"id": 213, "relation": "descendant"}],
    "description": "The cheerful, quick-witted leader of the Assassins in Constantinople, who welcomes Ezio to the city and shows him its rooftops."
  },
  {
    "id": 100,
    "name": "Suleiman",
    "aka": ["Prince Suleiman", "Süleyman", "Suleiman the Magnificent"],
    "group": "other",
    "historical": true,
    "born": "1494",
    "year": 1511,
    "image": "images/characters/suleiman.webp",
    "games": ["Assassin's Creed Revelations"],
    "family": [{"id": 101, "relation": "uncle"}],
    "description": "The Sultan's seventeen-year-old grandson, a curious and thoughtful young prince eager to learn everything Constantinople can teach him."
  },
  {
    "id": 101,
    "name": "Ahmet",
    "aka": ["Prince Ahmet", "Şehzade Ahmet"],
    "group": "other",
    "historical": true,
    "born": "1466",
    "year": 1511,
    "image": "images/characters/ahmet.webp",
    "games": ["Assassin's Creed Revelations"],
    "family": [{"id": 100, "relation": "nephew"}],
    "description": "The Sultan's eldest son and favoured heir, Suleiman's uncle, a polished and persuasive prince with his eye on the Ottoman throne."
  },
  {
    "id": 102,
    "name": "Tarik Barleti",
    "group": "other",
    "historical": false,
    "born": "1470",
    "year": 1511,
    "image": "images/characters/tarik-barleti.webp",
    "games": ["Assassin's Creed Revelations"],
    "description": "The proud, blunt captain of the Janissaries, the Sultan's elite guard, who has little patience for foreigners like Ezio."
  },
  {
    "id": 103,
    "name": "Mary Read",
    "aka": ["James Kidd"],
    "group": "assassin",
    "historical": true,
    "year": 1715,
    "image": "images/characters/mary-read.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "A sharp-witted young pirate in Nassau who sails under the name James Kidd, and who wants to know where Edward got his Assassin's robes."
  },
  {
    "id": 104,
    "name": "Anne Bonny",
    "group": "other",
    "historical": true,
    "born": "1702",
    "year": 1718,
    "image": "images/characters/anne-bonny.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "A quick-tongued barmaid at the Old Avery tavern in Nassau, more than a match for the pirates who drink there."
  },
  {
    "id": 105,
    "name": "Bartholomew Roberts",
    "aka": ["Black Bart", "The Sage"],
    "group": "other",
    "historical": true,
    "born": "1682",
    "year": 1715,
    "image": "images/characters/bartholomew-roberts.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "A mysterious captive in Havana, known as the Sage, sought by powerful men for what he is said to know."
  },
  {
    "id": 106,
    "name": "Benjamin Hornigold",
    "group": "other",
    "historical": true,
    "born": "1680s",
    "year": 1715,
    "image": "images/characters/benjamin-hornigold.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "A veteran pirate captain and Blackbeard's partner, one of the founders of the pirate haven at Nassau, who teaches Edward how to run a ship."
  },
  {
    "id": 107,
    "name": "Charles Vane",
    "group": "other",
    "historical": true,
    "born": "c. 1680",
    "year": 1717,
    "image": "images/characters/charles-vane.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "A hot-headed, violent pirate captain who answers to no one, sailing into Nassau with his quartermaster Jack Rackham."
  },
  {
    "id": 108,
    "name": "Calico Jack Rackham",
    "aka": ["John Rackham"],
    "group": "other",
    "historical": true,
    "born": "1682",
    "year": 1717,
    "image": "images/characters/calico-jack-rackham.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "Charles Vane's flamboyant, easy-going quartermaster, a charming opportunist with a fondness for drink."
  },
  {
    "id": 109,
    "name": "Laureano Torres y Ayala",
    "aka": ["Laureano de Torres y Ayala", "Governor Torres"],
    "group": "templar",
    "historical": true,
    "born": "1645",
    "year": 1715,
    "image": "images/characters/laureano-torres-y-ayala.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "The Spanish Governor of Havana, a polished and courteous statesman and the Grand Master of the Templars in the West Indies."
  },
  {
    "id": 110,
    "name": "Woodes Rogers",
    "group": "templar",
    "historical": true,
    "born": "1679",
    "year": 1715,
    "image": "images/characters/woodes-rogers.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "An English privateer and former navy captain among the Templars in Havana, who later comes to the Bahamas as its governor."
  },
  {
    "id": 111,
    "name": "Ah Tabai",
    "group": "assassin",
    "historical": false,
    "born": "1660s",
    "year": 1716,
    "image": "images/characters/ah-tabai.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "description": "The calm, stern Mentor of the Assassins in the West Indies, who leads the Brotherhood from its hidden home at Tulum."
  },
  {
    "id": 112,
    "name": "Kaniehtí:io",
    "aka": ["Ziio"],
    "group": "other",
    "historical": false,
    "born": "1731",
    "year": 1754,
    "image": "images/characters/kaniehti-io.webp",
    "games": ["Assassin's Creed III"],
    "family": [{"id": 16, "relation": "son"}],
    "description": "A Kanien'kehá:ka (Mohawk) woman fighting to protect her people's land, who crosses paths with Haytham Kenway in 1754."
  },
  {
    "id": 113,
    "name": "Reginald Birch",
    "group": "templar",
    "historical": false,
    "born": "1705",
    "year": 1754,
    "image": "images/characters/reginald-birch.webp",
    "games": ["Assassin's Creed III"],
    "stories": "Novel: Forsaken",
    "description": "A wealthy London merchant and an old friend of the Kenway family, who has watched over Haytham since he was a boy."
  },
  {
    "id": 114,
    "name": "Thomas Hickey",
    "group": "templar",
    "historical": true,
    "year": 1754,
    "image": "images/characters/thomas-hickey.webp",
    "games": ["Assassin's Creed III"],
    "description": "A crude, cocky soldier who works as William Johnson's hired muscle, more interested in coin than in any cause."
  },
  {
    "id": 115,
    "name": "John Pitcairn",
    "group": "templar",
    "historical": true,
    "born": "1722",
    "year": 1754,
    "image": "images/characters/john-pitcairn.webp",
    "games": ["Assassin's Creed III"],
    "description": "A young British marine officer serving under General Braddock in 1754, a soldier with a strong sense of duty."
  },
  {
    "id": 116,
    "name": "William Johnson",
    "group": "templar",
    "historical": true,
    "born": "1715",
    "year": 1754,
    "image": "images/characters/william-johnson.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed Rogue"],
    "description": "A British trader and official with close ties to the Mohawk, whose hard-won research has been stolen by thieves in Boston."
  },
  {
    "id": 117,
    "name": "Benjamin Church",
    "group": "templar",
    "historical": true,
    "born": "1734",
    "year": 1754,
    "image": "images/characters/benjamin-church.webp",
    "games": ["Assassin's Creed III"],
    "description": "A Boston physician and surgeon, held for ransom by slavers when Haytham first comes looking for him."
  },
  {
    "id": 118,
    "name": "Samuel Adams",
    "aka": ["Sam Adams"],
    "group": "other",
    "historical": true,
    "born": "1722",
    "year": 1770,
    "image": "images/characters/samuel-adams.webp",
    "games": ["Assassin's Creed III"],
    "description": "A Boston political organiser and Patriot leader of the Sons of Liberty, who lends Connor a hand when the city turns against him."
  },
  {
    "id": 119,
    "name": "Marquis de Lafayette",
    "aka": ["Gilbert du Motier"],
    "group": "other",
    "historical": true,
    "born": "1757",
    "year": 1778,
    "image": "images/characters/marquis-de-lafayette.webp",
    "games": ["Assassin's Creed III"],
    "description": "A young French aristocrat and idealist serving as a major general in Washington's Continental Army."
  },
  {
    "id": 120,
    "name": "Madeleine de L'Isle",
    "group": "other",
    "historical": false,
    "born": "1732",
    "year": 1765,
    "image": "images/characters/madeleine-de-lisle.webp",
    "games": ["Assassin's Creed III: Liberation"],
    "family": [{"id": 19, "relation": "stepdaughter"}],
    "description": "Aveline's elegant, well-connected stepmother, the wife of the wealthy New Orleans merchant Philippe de Grandpré."
  },
  {
    "id": 121,
    "name": "Agaté",
    "group": "assassin",
    "historical": false,
    "born": "c. 1722",
    "year": 1766,
    "image": "images/characters/agate.webp",
    "games": ["Assassin's Creed III: Liberation"],
    "description": "A reclusive former slave who lives deep in the bayou, the Mentor of the Assassins in Louisiana and the man who trained Aveline."
  },
  {
    "id": 122,
    "name": "Gérald Blanc",
    "group": "assassin",
    "historical": false,
    "born": "1745",
    "year": 1765,
    "image": "images/characters/gerald-blanc.webp",
    "games": ["Assassin's Creed III: Liberation"],
    "description": "Aveline's childhood friend and her father's clerk, who keeps a quiet network of informants across New Orleans."
  },
  {
    "id": 123,
    "name": "Liam O'Brien",
    "group": "assassin",
    "historical": false,
    "born": "1726",
    "year": 1752,
    "image": "images/characters/liam-obrien.webp",
    "games": ["Assassin's Creed Rogue"],
    "description": "Shay's oldest friend and a senior Assassin of the Colonial Brotherhood, Achilles Davenport's first recruit and right hand."
  },
  {
    "id": 124,
    "name": "Hope Jensen",
    "group": "assassin",
    "historical": false,
    "born": "1732",
    "year": 1752,
    "image": "images/characters/hope-jensen.webp",
    "games": ["Assassin's Creed Rogue"],
    "description": "A Colonial Assassin who runs New York's criminal gangs as the Brotherhood's eyes and ears, and who teaches Shay the art of stealth."
  },
  {
    "id": 125,
    "name": "Christopher Gist",
    "group": "templar",
    "historical": true,
    "born": "1706",
    "year": 1756,
    "image": "images/characters/christopher-gist.webp",
    "games": ["Assassin's Creed Rogue"],
    "description": "A frontiersman and surveyor whom Shay saves from the gallows in New York, and who becomes first mate of his ship, the Morrigan."
  },
  {
    "id": 126,
    "name": "Chevalier de la Vérendrye",
    "aka": ["Louis-Joseph Gaultier de La Vérendrye"],
    "group": "assassin",
    "historical": true,
    "born": "1717",
    "year": 1752,
    "image": "images/characters/chevalier-de-la-verendrye.webp",
    "games": ["Assassin's Creed Rogue"],
    "description": "A proud French-Canadian nobleman, explorer and sea captain of the Colonial Brotherhood, who has little time for Shay."
  },
  {
    "id": 127,
    "name": "François-Thomas Germain",
    "group": "other",
    "historical": true,
    "born": "1726",
    "year": 1791,
    "image": "images/characters/francois-thomas-germain.webp",
    "games": ["Assassin's Creed Unity"],
    "description": "A celebrated royal silversmith of Paris, who says he was forced to make the pin used in a murder that Arno is investigating."
  },
  {
    "id": 128,
    "name": "Pierre Bellec",
    "group": "assassin",
    "historical": false,
    "born": "c. 1740",
    "year": 1789,
    "image": "images/characters/pierre-bellec.webp",
    "games": ["Assassin's Creed Unity"],
    "description": "A gruff veteran Assassin and old soldier of the Seven Years' War, who shares a cell with Arno in the Bastille and teaches him to fight."
  },
  {
    "id": 129,
    "name": "Mirabeau",
    "aka": ["Honoré Gabriel Riqueti, comte de Mirabeau"],
    "group": "assassin",
    "historical": true,
    "born": "1749",
    "year": 1789,
    "image": "images/characters/mirabeau.webp",
    "games": ["Assassin's Creed Unity"],
    "description": "The great orator of the National Assembly and a leading voice of the Revolution, who is secretly the Mentor of the Paris Assassins."
  },
  {
    "id": 130,
    "name": "François de la Serre",
    "group": "templar",
    "historical": false,
    "born": "1733",
    "year": 1776,
    "image": "images/characters/francois-de-la-serre.webp",
    "games": ["Assassin's Creed Unity"],
    "family": [{"id": 37, "relation": "daughter"}, {"id": 36, "relation": "adopted son"}],
    "description": "A nobleman of Versailles and Élise's father, who takes the orphaned young Arno into his family."
  },
  {
    "id": 131,
    "name": "Napoleon Bonaparte",
    "aka": ["Napoleon I"],
    "group": "other",
    "historical": true,
    "born": "1769",
    "year": 1792,
    "image": "images/characters/napoleon-bonaparte.webp",
    "games": ["Assassin's Creed Unity"],
    "description": "A young and ambitious Corsican artillery officer of the French Army, met searching the Tuileries for a prize of his own."
  },
  {
    "id": 132,
    "name": "Nehal",
    "group": "other",
    "historical": false,
    "year": 861,
    "image": "images/characters/nehal.webp",
    "games": ["Assassin's Creed Mirage"],
    "description": "Basim's closest friend in Anbar, a fellow street thief who trusts no one but herself and has little faith in the Hidden Ones."
  },
  {
    "id": 133,
    "name": "Fuladh",
    "aka": ["Fuladh Al Haami"],
    "group": "assassin",
    "historical": false,
    "year": 862,
    "image": "images/characters/fuladh.webp",
    "games": ["Assassin's Creed Mirage"],
    "stories": "Novel: Daughter of No One; comic: A Soar of Eagles",
    "description": "The Hidden Ones' calm, dry-humoured Eagle-Master at Alamut, who introduces Basim to his eagle, Enkidu, and helps Roshan guide him."
  },
  {
    "id": 134,
    "name": "Abu Jafar Muhammad ibn Musa",
    "aka": ["Muhammad ibn Musa", "Banu Musa"],
    "group": "assassin",
    "historical": true,
    "born": "c. 780",
    "year": 862,
    "image": "images/characters/abu-jafar-muhammad-ibn-musa.webp",
    "games": ["Assassin's Creed Mirage"],
    "family": [{"id": 135, "relation": "brother"}, {"id": 136, "relation": "brother"}],
    "description": "One of the three Banu Musa brothers, scholars of Baghdad's House of Wisdom, who crafts and upgrades the Hidden Ones' tools for Basim."
  },
  {
    "id": 135,
    "name": "Ahmad ibn Musa",
    "aka": ["Banu Musa"],
    "group": "assassin",
    "historical": true,
    "year": 862,
    "image": "images/characters/ahmad-ibn-musa.webp",
    "games": ["Assassin's Creed Mirage"],
    "family": [{"id": 134, "relation": "brother"}, {"id": 136, "relation": "brother"}],
    "description": "One of the three Banu Musa brothers of Baghdad's House of Wisdom, an inventor with a gift for ingenious machines who works with the Hidden Ones."
  },
  {
    "id": 136,
    "name": "Al-Hasan ibn Musa",
    "aka": ["Banu Musa"],
    "group": "assassin",
    "historical": true,
    "born": "c. 810",
    "year": 862,
    "image": "images/characters/al-hasan-ibn-musa.webp",
    "games": ["Assassin's Creed Mirage"],
    "family": [{"id": 134, "relation": "brother"}, {"id": 135, "relation": "brother"}],
    "description": "One of the three Banu Musa brothers, a scholar and engineer of the House of Wisdom who keeps a workshop for the Hidden Ones at Alamut."
  },
  {
    "id": 137,
    "name": "Qabiha",
    "group": "other",
    "historical": true,
    "year": 862,
    "image": "images/characters/qabiha.webp",
    "games": ["Assassin's Creed Mirage"],
    "family": [{"id": 138, "relation": "son"}],
    "description": "The mother of the murdered caliph's young son, who runs the harem in Baghdad and wields quiet influence at the Abbasid court."
  },
  {
    "id": 138,
    "name": "Abu 'Abdallah",
    "aka": ["Al-Mu'tazz", "Abu 'Abdallah Muhammad ibn Ja'far"],
    "group": "other",
    "historical": true,
    "born": "c. 847",
    "year": 861,
    "image": "images/characters/abu-abdallah.webp",
    "games": ["Assassin's Creed Mirage"],
    "family": [{"id": 137, "relation": "mother"}],
    "description": "The young son of Caliph al-Mutawakkil and Qabiha, an Abbasid prince who will one day rule as Caliph al-Mu'tazz."
  },
  {
    "id": 139,
    "name": "Ali ibn Muhammad",
    "aka": ["Sahib al-Zanj"],
    "group": "other",
    "historical": true,
    "year": 862,
    "image": "images/characters/ali-ibn-muhammad.webp",
    "games": ["Assassin's Creed Mirage"],
    "description": "The fiery leader of the Zanj, enslaved workers rising against their masters, and a useful but uneasy ally of the Hidden Ones in Baghdad."
  },
  {
    "id": 140,
    "name": "Lucy Thorne",
    "group": "templar",
    "historical": false,
    "born": "1837",
    "year": 1868,
    "image": "images/characters/lucy-thorne.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "Crawford Starrick's cold, sharp-minded lieutenant, a scholar of the occult hunting for a Piece of Eden hidden somewhere in London."
  },
  {
    "id": 141,
    "name": "Pearl Attaway",
    "group": "other",
    "historical": false,
    "born": "1833",
    "year": 1868,
    "image": "images/characters/pearl-attaway.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The shrewd owner of Attaway Transport, whose omnibuses are locked in a ruthless war for London's roads, and who hires Jacob to help her win it."
  },
  {
    "id": 142,
    "name": "Maxwell Roth",
    "group": "other",
    "historical": false,
    "year": 1868,
    "image": "images/characters/maxwell-roth.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The flamboyant leader of the Blighters, a lover of theatre and chaos who invites Jacob to the Alhambra music hall with an offer."
  },
  {
    "id": 143,
    "name": "Alexander Graham Bell",
    "group": "other",
    "historical": true,
    "born": "1847",
    "year": 1868,
    "image": "images/characters/alexander-graham-bell.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "A young Scottish inventor and friend of Henry Green, who builds the Frye twins' gadgets while he dreams of sending voices down a wire."
  },
  {
    "id": 144,
    "name": "Frederick Abberline",
    "group": "other",
    "historical": true,
    "born": "1843",
    "year": 1868,
    "image": "images/characters/frederick-abberline.webp",
    "games": ["Assassin's Creed Syndicate"],
    "stories": "Novel: Underworld; comic: Locus",
    "description": "A Whitechapel police sergeant who quietly trades favours with the Frye twins against London's gangs, and who returns as an inspector in 1888."
  },
  {
    "id": 145,
    "name": "Ned Wynert",
    "group": "other",
    "historical": false,
    "born": "1840",
    "year": 1868,
    "image": "images/characters/ned-wynert.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "An American businessman with a cargo and smuggling operation on the Thames, who hires the twins to raid shipments and trains."
  },
  {
    "id": 146,
    "name": "Charles Dickens",
    "group": "other",
    "historical": true,
    "born": "1812",
    "year": 1868,
    "image": "images/characters/charles-dickens.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The celebrated novelist and a member of the Ghost Club, who asks the twins to look into London's strangest ghost stories."
  },
  {
    "id": 147,
    "name": "Charles Darwin",
    "group": "other",
    "historical": true,
    "born": "1809",
    "year": 1868,
    "image": "images/characters/charles-darwin.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The famous naturalist, elderly but as curious as ever, who turns detective to expose a dangerous patent medicine."
  },
  {
    "id": 148,
    "name": "Karl Marx",
    "group": "other",
    "historical": true,
    "born": "1818",
    "year": 1868,
    "image": "images/characters/karl-marx.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The exiled German philosopher, organising London's workers, who asks the twins to protect his meetings without bloodshed."
  },
  {
    "id": 149,
    "name": "Florence Nightingale",
    "group": "other",
    "historical": true,
    "born": "1820",
    "year": 1868,
    "image": "images/characters/florence-nightingale.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The famous nurse of the Crimean War, now fighting the poisoned medicines that are flooding London's hospitals."
  },
  {
    "id": 150,
    "name": "Benjamin Disraeli",
    "group": "other",
    "historical": true,
    "born": "1804",
    "year": 1868,
    "image": "images/characters/benjamin-disraeli.webp",
    "games": ["Assassin's Creed Syndicate"],
    "family": [{"id": 151, "relation": "wife"}],
    "description": "The newly appointed Prime Minister, a sharp and witty statesman whom someone in London wants dead."
  },
  {
    "id": 151,
    "name": "Mary Anne Disraeli",
    "group": "other",
    "historical": true,
    "born": "1792",
    "year": 1868,
    "image": "images/characters/mary-anne-disraeli.webp",
    "games": ["Assassin's Creed Syndicate"],
    "family": [{"id": 150, "relation": "husband"}],
    "description": "Disraeli's lively, sharp-tongued wife, who insists on joining Jacob in the hunt for the plotters against her husband."
  },
  {
    "id": 152,
    "name": "Queen Victoria",
    "group": "other",
    "historical": true,
    "born": "1819",
    "year": 1868,
    "image": "images/characters/queen-victoria.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The Queen of the United Kingdom, monarch of an empire at the height of its power, who comes to rely on the Frye twins."
  },
  {
    "id": 153,
    "name": "Duleep Singh",
    "aka": ["Dalip Singh"],
    "group": "other",
    "historical": true,
    "born": "1838",
    "year": 1868,
    "image": "images/characters/duleep-singh.webp",
    "games": ["Assassin's Creed Syndicate"],
    "description": "The last Maharaja of the Sikh Empire, living in exile in England as a friend of the Queen, who quietly helps the Assassins."
  },
  {
    "id": 154,
    "name": "Ethan Frye",
    "group": "assassin",
    "historical": false,
    "year": 1841,
    "games": ["Assassin's Creed Chronicles: India"],
    "stories": "Novel: Underworld",
    "family": [{"id": 38, "relation": "son"}, {"id": 39, "relation": "daughter"}],
    "description": "A Master Assassin of the British Brotherhood and the father of Jacob and Evie Frye, to whom Arbaaz Mir entrusts a famous diamond."
  },
  {
    "id": 155,
    "name": "Pyara Kaur",
    "aka": ["Princess Pyara Kaur"],
    "group": "other",
    "historical": false,
    "year": 1841,
    "image": "images/characters/pyara-kaur.webp",
    "games": ["Assassin's Creed Chronicles: India"],
    "stories": "Graphic novel: Brahman; novel: Underworld",
    "family": [{"id": 43, "relation": "husband"}, {"id": 41, "relation": "son"}],
    "description": "A Sikh princess, granddaughter of Maharaja Ranjit Singh, and the woman the Assassin Arbaaz Mir has sworn to protect."
  },
  {
    "id": 156,
    "name": "Marquis de Sade",
    "aka": ["Donatien Alphonse François de Sade"],
    "group": "other",
    "historical": true,
    "born": "1740",
    "year": 1789,
    "image": "images/characters/marquis-de-sade.webp",
    "games": ["Assassin's Creed Unity"],
    "description": "The notorious libertine writer and aristocrat, a fellow prisoner of Arno's in the Bastille, who later becomes his mocking, self-serving ally, trading information for favours."
  },
  {
    "id": 157,
    "name": "Alan Rikkin",
    "group": "templar",
    "historical": false,
    "year": 2012,
    "image": "images/characters/alan-rikkin.webp",
    "games": ["Assassin's Creed"],
    "stories": "Film: Assassin's Creed (2016); novel: Heresy; graphic novels: Hawk, El Cakr, Leila",
    "family": [{"id": 192, "relation": "daughter"}],
    "description": "The chief executive of Abstergo Industries, who keeps a close eye on its Animus research, from Desmond Miles's sessions to Callum Lynch's in the 2016 film."
  },
  {
    "id": 158,
    "name": "Victoria Bibeau",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/victoria-bibeau.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novels: Last Descendants trilogy, Heresy; comic: Locus",
    "description": "A psychiatrist and expert on the Bleeding Effect, once of Abstergo, who later joins Layla Hassan's Assassin team to watch over her health in the Animus."
  },
  {
    "id": 159,
    "name": "Jupiter",
    "aka": ["Tinia", "Zeus"],
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/jupiter.webp",
    "games": ["Assassin's Creed Revelations", "Assassin's Creed III"],
    "description": "A leader of the Isu, the First Civilization, whose message reaches Desmond across thousands of years with word of the hidden temples his people left behind."
  },
  {
    "id": 160,
    "name": "Aletheia",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/aletheia.webp",
    "games": ["Assassin's Creed Odyssey"],
    "description": "An Isu whose mind lives on in the Staff of Hermes, guiding the Staff's keeper, Kassandra, toward the secrets of Atlantis."
  },
  {
    "id": 161,
    "name": "Aita",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/aita.webp",
    "games": ["Assassin's Creed III", "Assassin's Creed Odyssey"],
    "family": [{"id": 25, "relation": "wife"}],
    "description": "An Isu scientist and Juno's husband, glimpsed in visions of the First Civilization's last days."
  },
  {
    "id": 162,
    "name": "Hermes Trismegistus",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/hermes-trismegistus.webp",
    "games": ["Assassin's Creed Odyssey"],
    "description": "The Isu craftsman who gave the Staff of Hermes its name, and who offers to teach Kassandra its powers in the fields of Elysium."
  },
  {
    "id": 163,
    "name": "Poseidon",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/poseidon.webp",
    "games": ["Assassin's Creed Odyssey"],
    "description": "The Isu king of Atlantis, who makes Kassandra a judge, a dikastes, of his city."
  },
  {
    "id": 164,
    "name": "Persephone",
    "aka": ["Kore"],
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/persephone.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 165, "relation": "husband"}],
    "description": "The Isu queen of Elysium, a seemingly perfect paradise that she rules with an iron fist."
  },
  {
    "id": 165,
    "name": "Hades",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/hades.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 164, "relation": "wife"}],
    "description": "The Isu lord of the Underworld, who sets Kassandra to work restoring order in his realm."
  },
  {
    "id": 166,
    "name": "Flavius Metellus",
    "group": "other",
    "historical": false,
    "year": -48,
    "image": "images/characters/flavius-metellus.webp",
    "games": ["Assassin's Creed Origins"],
    "description": "A Roman officer and Julius Caesar's trusted lieutenant, who arrives with him in Alexandria in the middle of Egypt's civil war."
  },
  {
    "id": 167,
    "name": "Lucius Septimius",
    "group": "templar",
    "historical": true,
    "year": -48,
    "image": "images/characters/lucius-septimius.webp",
    "games": ["Assassin's Creed Origins"],
    "description": "A Roman commander of the Gabiniani, the garrison that serves Egypt's boy-king, and a member of the secret order that Bayek is hunting."
  },
  {
    "id": 168,
    "name": "Ptolemy XIII",
    "aka": ["Ptolemy XIII Theos Philopator"],
    "group": "other",
    "historical": true,
    "born": "c. 62 BCE",
    "year": -48,
    "image": "images/characters/ptolemy-xiii.webp",
    "games": ["Assassin's Creed Origins"],
    "family": [{"id": 28, "relation": "sister"}],
    "description": "Egypt's young pharaoh, at war with his exiled sister Cleopatra for the throne and guided by his scheming court advisers."
  },
  {
    "id": 169,
    "name": "Apollodorus",
    "aka": ["Apollodorus the Sicilian"],
    "group": "other",
    "historical": true,
    "year": -48,
    "image": "images/characters/apollodorus.webp",
    "games": ["Assassin's Creed Origins"],
    "description": "Cleopatra's devoted Sicilian spymaster, who runs her network of agents in Alexandria and brings Bayek into her service."
  },
  {
    "id": 170,
    "name": "Khemu",
    "group": "other",
    "historical": false,
    "year": -49,
    "image": "images/characters/khemu.webp",
    "games": ["Assassin's Creed Origins"],
    "family": [{"id": 26, "relation": "father"}, {"id": 27, "relation": "mother"}],
    "description": "Bayek and Aya's young son in Siwa, whom Bayek is teaching the ways of the Medjay."
  },
  {
    "id": 171,
    "name": "Brutus",
    "aka": ["Marcus Junius Brutus"],
    "group": "assassin",
    "historical": true,
    "born": "85 BCE",
    "year": -47,
    "image": "images/characters/brutus.webp",
    "games": ["Assassin's Creed Origins"],
    "stories": "Comic: Origins",
    "description": "A Roman senator wary of Julius Caesar's growing power, whom Aya counts among her Roman brothers."
  },
  {
    "id": 172,
    "name": "Cassius",
    "aka": ["Gaius Cassius Longinus"],
    "group": "assassin",
    "historical": true,
    "born": "c. 86 BCE",
    "year": -47,
    "image": "images/characters/cassius.webp",
    "games": ["Assassin's Creed Origins"],
    "stories": "Comic: Origins",
    "description": "A Roman senator and general who comes to Alexandria with Brutus as one of Aya's Roman allies."
  },
  {
    "id": 173,
    "name": "Myrrine",
    "group": "other",
    "historical": false,
    "year": -431,
    "image": "images/characters/myrrine.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "family": [{"id": 198, "relation": "father"}, {"id": 174, "relation": "husband"}, {"id": 30, "relation": "daughter"}, {"id": 31, "relation": "son"}, {"id": 248, "relation": "grandson"}],
    "description": "A Spartan noblewoman, daughter of King Leonidas and Kassandra's mother, lost to her since a family tragedy on Mount Taygetos."
  },
  {
    "id": 174,
    "name": "Nikolaos",
    "aka": ["The Wolf of Sparta"],
    "group": "other",
    "historical": false,
    "year": -431,
    "image": "images/characters/nikolaos.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "family": [{"id": 173, "relation": "wife"}, {"id": 31, "relation": "son"}, {"id": 30, "relation": "stepdaughter"}, {"id": 259, "relation": "adopted son"}],
    "description": "A feared Spartan general known as the Wolf of Sparta, the man who raised Kassandra, and the target of her first great contract."
  },
  {
    "id": 175,
    "name": "Barnabas",
    "group": "other",
    "historical": false,
    "year": -431,
    "image": "images/characters/barnabas.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "A good-natured, one-eyed and very superstitious sea captain, who gives Kassandra his ship, the Adrestia, and its crew."
  },
  {
    "id": 176,
    "name": "Herodotos",
    "aka": ["Herodotus"],
    "group": "other",
    "historical": true,
    "born": "c. 484 BCE",
    "year": -431,
    "image": "images/characters/herodotos.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "The travelling historian and storyteller, the Father of History, who befriends Kassandra at Delphi and chronicles her journey."
  },
  {
    "id": 177,
    "name": "Phoibe",
    "group": "other",
    "historical": false,
    "year": -431,
    "image": "images/characters/phoibe.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "A lively orphan girl on Kephallonia, who looks up to Kassandra as a big sister and dreams of adventures of her own."
  },
  {
    "id": 178,
    "name": "Pythagoras",
    "group": "other",
    "historical": true,
    "born": "c. 570 BCE",
    "year": -422,
    "image": "images/characters/pythagoras.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "family": [{"id": 30, "relation": "daughter"}, {"id": 248, "relation": "grandson"}],
    "description": "The legendary philosopher and mathematician of Samos, long believed dead, whose path crosses Kassandra's late in her journey."
  },
  {
    "id": 179,
    "name": "Sokrates",
    "aka": ["Socrates"],
    "group": "other",
    "historical": true,
    "born": "c. 470 BCE",
    "year": -431,
    "image": "images/characters/sokrates.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "Athens' barefoot philosopher, who loves to answer every question with another and to tangle Kassandra in moral dilemmas."
  },
  {
    "id": 180,
    "name": "Perikles",
    "aka": ["Pericles"],
    "group": "other",
    "historical": true,
    "born": "c. 495 BCE",
    "year": -431,
    "image": "images/characters/perikles.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "The statesman who leads Athens into its war with Sparta, and hosts the city's most famous symposium."
  },
  {
    "id": 181,
    "name": "Aspasia",
    "group": "other",
    "historical": true,
    "born": "c. 470 BCE",
    "year": -431,
    "image": "images/characters/aspasia.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "Perikles' sharp and influential companion, at the heart of Athens' circle of thinkers and politicians, who helps Kassandra search for her mother."
  },
  {
    "id": 182,
    "name": "Darius",
    "group": "assassin",
    "historical": false,
    "year": -429,
    "image": "images/characters/darius.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 247, "relation": "son"}, {"id": 248, "relation": "grandson"}, {"id": 27, "relation": "descendant"}],
    "description": "A Persian renegade in hiding, the legendary killer of King Xerxes and the first known wielder of a hidden blade, hunted by a shadowy order."
  },
  {
    "id": 183,
    "name": "Randvi",
    "group": "other",
    "historical": false,
    "year": 872,
    "image": "images/characters/randvi.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Novel: Geirmund's Saga",
    "family": [{"id": 33, "relation": "husband"}],
    "description": "Sigurd's wife and the Raven Clan's shrewd counsellor, who keeps the clan's affairs and its map of alliances in order."
  },
  {
    "id": 184,
    "name": "Ivarr",
    "aka": ["Ivarr the Boneless", "Ivar the Boneless"],
    "group": "other",
    "historical": true,
    "year": 873,
    "image": "images/characters/ivarr.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Graphic novel: Blood Brothers",
    "family": [{"id": 185, "relation": "brother"}, {"id": 186, "relation": "brother"}],
    "description": "The wild and unpredictable son of Ragnar Lothbrok, who welcomes the Raven Clan into the Danish fight for Mercia."
  },
  {
    "id": 185,
    "name": "Ubba",
    "aka": ["Ubba Ragnarsson"],
    "group": "other",
    "historical": true,
    "year": 873,
    "image": "images/characters/ubba.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 184, "relation": "brother"}, {"id": 186, "relation": "brother"}],
    "description": "The steadiest of Ragnar Lothbrok's sons, a Danish commander in England who dreams of a lasting peace between Danes and Saxons."
  },
  {
    "id": 186,
    "name": "Halfdan",
    "aka": ["Halfdan Ragnarsson"],
    "group": "other",
    "historical": true,
    "year": 876,
    "image": "images/characters/halfdan.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Novel: Geirmund's Saga; graphic novel: Blood Brothers",
    "family": [{"id": 184, "relation": "brother"}, {"id": 185, "relation": "brother"}],
    "description": "The eldest of Ragnar Lothbrok's sons, a seasoned war-leader who calls on Eivor to help him hold Northumbria."
  },
  {
    "id": 187,
    "name": "Alfred the Great",
    "aka": ["Aelfred", "King Alfred"],
    "group": "other",
    "historical": true,
    "born": "c. 849",
    "year": 874,
    "image": "images/characters/alfred-the-great.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Novel: Geirmund's Saga; graphic novels: Blood Brothers, The Hidden Codex",
    "description": "The proud and pious King of Wessex, the last Saxon king standing against the Danish invasion of England."
  },
  {
    "id": 188,
    "name": "Fulke",
    "group": "other",
    "historical": false,
    "year": 874,
    "image": "images/characters/fulke.webp",
    "games": ["Assassin's Creed Valhalla"],
    "description": "A Frankish scholar of holy relics, imprisoned for heresy at St Albanes, whose strange beliefs fascinate Sigurd."
  },
  {
    "id": 189,
    "name": "Dag",
    "group": "other",
    "historical": false,
    "year": 872,
    "image": "images/characters/dag.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Comic: Song of Glory",
    "description": "A gruff veteran of the Raven Clan and Sigurd's old friend, who fights at Eivor's side but keeps a wary eye on her.",
    "aside": "[Also, Fuck Dag](https://www.reddit.com/r/fuckdag/)."
  },
  {
    "id": 190,
    "name": "Styrbjorn",
    "aka": ["King Styrbjorn"],
    "group": "other",
    "historical": false,
    "year": 855,
    "image": "images/characters/styrbjorn.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Comic: Song of Glory; novel: Geirmund's Saga",
    "family": [{"id": 33, "relation": "son"}, {"id": 32, "relation": "adopted daughter"}],
    "description": "The ageing king of the Raven Clan, who took the orphaned Eivor into his family and raised her alongside his son Sigurd."
  },
  {
    "id": 191,
    "name": "Valka",
    "group": "other",
    "historical": false,
    "year": 872,
    "image": "images/characters/valka.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Novel: Sword of the White Horse",
    "family": [{"id": 256, "relation": "mother"}],
    "description": "The Raven Clan's seer, whose potions and rituals help Eivor make sense of her troubling dreams."
  },
  {
    "id": 192,
    "name": "Sofia Rikkin",
    "aka": ["Sophia Rikkin"],
    "group": "templar",
    "historical": false,
    "born": "1980",
    "year": 2016,
    "image": "images/characters/sofia-rikkin.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 157, "relation": "father"}],
    "description": "Abstergo's lead scientist in Madrid and Alan Rikkin's daughter, who puts Callum Lynch in the Animus in the hope of curing humanity of violence."
  },
  {
    "id": 193,
    "name": "Joseph Lynch",
    "group": "assassin",
    "historical": false,
    "born": "1955",
    "year": 1986,
    "image": "images/characters/joseph-lynch.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 261, "relation": "wife"}, {"id": 57, "relation": "son"}],
    "description": "Callum Lynch's father, an Irish-born Assassin of the modern Brotherhood whom his son has not seen since he was a boy."
  },
  {
    "id": 194,
    "name": "Baptiste",
    "group": "templar",
    "historical": false,
    "year": 1765,
    "image": "images/characters/baptiste.webp",
    "games": ["Assassin's Creed III: Liberation"],
    "family": [{"id": 211, "relation": "descendant"}],
    "description": "A former Assassin of Saint-Domingue turned voodoo cult leader in the bayou, who has thrown in his lot with the Templars and stands in Aveline's way."
  },
  {
    "id": 195,
    "name": "Darim Ibn-La'Ahad",
    "group": "assassin",
    "historical": false,
    "born": "1195",
    "year": 1227,
    "image": "images/characters/darim-ibn-laahad.webp",
    "games": ["Assassin's Creed Revelations"],
    "stories": "Novel: The Secret Crusade; comic: Reflections",
    "family": [{"id": 2, "relation": "father"}, {"id": 87, "relation": "mother"}, {"id": 202, "relation": "brother"}],
    "description": "Altaïr and Maria's elder son, a skilled archer who grows up in Masyaf and follows his father on his travels far beyond the Levant."
  },
  {
    "id": 196,
    "name": "Duncan Walpole",
    "group": "assassin",
    "historical": false,
    "year": 1715,
    "image": "images/characters/duncan-walpole.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "stories": "Novel: Black Flag; manga: Awakening",
    "family": [{"id": 214, "relation": "descendant"}],
    "description": "An Assassin deserting the Brotherhood with secrets to sell to the Templars, whose fateful duel with Edward Kenway sets the young pirate on a new course."
  },
  {
    "id": 197,
    "name": "Jacques de Molay",
    "group": "templar",
    "historical": true,
    "born": "c. 1244",
    "year": 1307,
    "image": "images/characters/jacques-de-molay.webp",
    "games": ["Assassin's Creed Unity"],
    "description": "The last Grand Master of the Knights Templar, guardian of the Order's deepest secrets as the King of France moves against it in 1307."
  },
  {
    "id": 198,
    "name": "Leonidas",
    "aka": ["Leonidas I", "King Leonidas"],
    "group": "other",
    "historical": true,
    "born": "c. 540 BCE",
    "year": -480,
    "image": "images/characters/leonidas.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 173, "relation": "daughter"}, {"id": 30, "relation": "granddaughter"}, {"id": 31, "relation": "grandson"}, {"id": 248, "relation": "great-grandson"}],
    "description": "The Spartan king who holds the pass at Thermopylae against the Persian army, wielding the spear his descendants will one day carry. Kassandra's grandfather."
  },
  {
    "id": 199,
    "name": "Ojeda",
    "group": "templar",
    "historical": false,
    "year": 1492,
    "image": "images/characters/ojeda.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "description": "Torquemada's towering enforcer in the Spanish Inquisition, who hunts Aguilar and María through the streets of Granada."
  },
  {
    "id": 200,
    "name": "Tsuyu",
    "aka": ["Fujibayashi Tsuyu"],
    "group": "assassin",
    "historical": false,
    "year": 1561,
    "image": "images/characters/tsuyu.webp",
    "games": ["Assassin's Creed Shadows"],
    "stories": "Manga: Tales of Iga",
    "family": [{"id": 228, "relation": "husband"}, {"id": 45, "relation": "daughter"}],
    "description": "A young woman of Iga taken under the wing of the Spanish Assassin Alvaro, who trains as a shinobi and fights beside him against the Templars. Naoe's mother."
  },
  {
    "id": 201,
    "name": "Alvaro",
    "aka": ["Alvaro Catarribera"],
    "group": "assassin",
    "historical": false,
    "year": 1561,
    "image": "images/characters/alvaro.webp",
    "games": [],
    "stories": "Manga: Tales of Iga",
    "description": "A Spanish Assassin far from home, who comes to Iga with his apprentice Tsuyu to seek the help of its legendary shinobi against the Templars."
  },
  {
    "id": 202,
    "name": "Sef Ibn-La'Ahad",
    "group": "assassin",
    "historical": false,
    "born": "1197",
    "year": 1197,
    "games": [],
    "stories": "Novel: The Secret Crusade",
    "family": [{"id": 2, "relation": "father"}, {"id": 87, "relation": "mother"}, {"id": 195, "relation": "brother"}, {"id": 3, "relation": "descendant"}],
    "description": "Altaïr and Maria's younger son, raised in the Assassin tradition at Masyaf alongside his elder brother Darim."
  },
  {
    "id": 203,
    "name": "Ignacio Cardona",
    "group": "assassin",
    "historical": false,
    "year": 1937,
    "image": "images/characters/ignacio-cardona.webp",
    "games": [],
    "stories": "Comic: Uprising",
    "family": [{"id": 60, "relation": "descendant"}],
    "description": "An anarchist Assassin of the Spanish Brotherhood fighting for the Republic in the Civil War, whose memories of 1937 Barcelona his descendant Charlotte de la Cruz relives in the Animus."
  },
  {
    "id": 204,
    "name": "Cultist of Kosmos",
    "aka": ["Cult of Kosmos"],
    "group": "templar",
    "historical": false,
    "year": -431,
    "image": "images/characters/cultist-of-kosmos.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "description": "A masked member of the Cult of Kosmos, the secret society steering the Peloponnesian War from the shadows, its members hidden among Greece's statesmen, generals and priests. Stands here for the whole Cult."
  },
  {
    "id": 205,
    "name": "Arend Schut-Cunningham",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/arend-schut-cunningham.webp",
    "games": [],
    "stories": "Comics: Assassins, Uprising",
    "description": "A former mixed martial arts champion from Amsterdam turned Assassin, the muscle of the modern Brotherhood who fights beside Galina Voronina's cell. Husband of his old mentor, the Assassin Harlan Cunningham."
  },
  {
    "id": 206,
    "name": "The Black Cross",
    "group": "templar",
    "historical": false,
    "year": 1927,
    "image": "images/characters/the-black-cross.webp",
    "games": [],
    "stories": "Comics: Templars, Uprising",
    "description": "The Templar Order's secret enforcer, a masked agent answering only to the Inner Sanctum, sent to root out corruption and traitors within the Order. A title passed down the centuries; this entry stands for all who carry it."
  },
  {
    "id": 207,
    "name": "Kiyoshi Takakura",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/kiyoshi-takakura.webp",
    "games": [],
    "stories": "Comics: Assassins, Uprising; manga: Blade of Shao Jun",
    "description": "A former Osaka yakuza turned Assassin, a pilot and fighter of the modern Brotherhood who works hand in hand with Arend Schut-Cunningham alongside Galina Voronina's cell."
  },
  {
    "id": 208,
    "name": "Giovanni Borgia",
    "aka": ["Infans Romanus"],
    "group": "assassin",
    "historical": true,
    "born": "1498",
    "year": 1516,
    "image": "images/characters/giovanni-borgia.webp",
    "games": [],
    "stories": "Comics: Assassins",
    "family": [{"id": 7, "relation": "mother"}, {"id": 6, "relation": "uncle"}, {"id": 5, "relation": "grandfather"}],
    "description": "Born into the House of Borgia in Rome, the boy history calls the Infans Romanus, now grown into an Assassin of the Italian Brotherhood in the years after Ezio."
  },
  {
    "id": 209,
    "name": "Niccolò Polo",
    "group": "assassin",
    "historical": true,
    "born": "c. 1230",
    "year": 1257,
    "image": "images/characters/niccolo-polo.webp",
    "games": ["Assassin's Creed Revelations"],
    "stories": "Novel: The Secret Crusade",
    "family": [{"id": 210, "relation": "brother"}],
    "description": "A Venetian merchant who comes to Masyaf with his brother Maffeo as the aged Altaïr's guest, and the man Altaïr chooses to hear his life story and keep his Codex."
  },
  {
    "id": 210,
    "name": "Maffeo Polo",
    "group": "assassin",
    "historical": true,
    "born": "c. 1230",
    "year": 1257,
    "image": "images/characters/maffeo-polo.webp",
    "games": ["Assassin's Creed Revelations"],
    "stories": "Novel: The Secret Crusade",
    "family": [{"id": 209, "relation": "brother"}],
    "description": "A Venetian merchant who travels east with his brother Niccolò and stays at Masyaf as Altaïr's guest, restless to be back on the road while his brother listens to the old Mentor's tales."
  },
  {
    "id": 211,
    "name": "Moussa",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/moussa.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 194, "relation": "ancestor"}],
    "description": "The wry unofficial leader of the Assassin descendants held at the Abstergo Foundation in Madrid, who sizes up Callum Lynch when he arrives. In the Animus he relives Baptiste, the voodoo poisoner of Saint-Domingue."
  },
  {
    "id": 212,
    "name": "Lin",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/lin.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 42, "relation": "ancestor"}],
    "description": "A watchful inmate of the Abstergo Foundation in Madrid, held for the memories of her ancestor Shao Jun, the last Assassin of the Chinese Brotherhood."
  },
  {
    "id": 213,
    "name": "Emir",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/emir.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 99, "relation": "ancestor"}],
    "description": "A quiet inmate of the Abstergo Foundation in Madrid, descended from Yusuf Tazim of Constantinople, who warns Callum Lynch to guard what his ancestor knew about the Apple."
  },
  {
    "id": 214,
    "name": "Nathan",
    "group": "assassin",
    "historical": false,
    "year": 2016,
    "image": "images/characters/nathan.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 196, "relation": "ancestor"}],
    "description": "A young Londoner held at the Abstergo Foundation in Madrid, descended from the turncoat Duncan Walpole, and the inmate who trusts Callum Lynch the least."
  },
  {
    "id": 215,
    "name": "Brother Edward",
    "group": "other",
    "historical": false,
    "year": 878,
    "image": "images/characters/brother-edward.webp",
    "games": [],
    "stories": "Graphic novel: The Hidden Codex; webcomic: Assassin's Creed Valhalla",
    "description": "A young copyist monk of Readingum Abbey, the best in the region, carried off by Eivor in a raid and put to work in Ravensthorpe, where strange writings set him looking for his missing brother."
  },
  {
    "id": 216,
    "name": "Niels",
    "aka": ["Niels Gunnarsson"],
    "group": "other",
    "historical": false,
    "year": 878,
    "image": "images/characters/niels.webp",
    "games": [],
    "stories": "Graphic novel: The Hidden Codex",
    "description": "A young hunter of the Raven Clan in Ravensthorpe, as undisciplined as he is gifted, who dreams of leaving his father's farm to see the world. Hytham sends him to Lunden with the monk Edward."
  },
  {
    "id": 217,
    "name": "Ulf Stensson",
    "group": "other",
    "historical": false,
    "year": 866,
    "image": "images/characters/ulf-stensson.webp",
    "games": [],
    "stories": "Graphic novel: Blood Brothers",
    "family": [{"id": 218, "relation": "brother"}],
    "description": "The elder of two Norse brothers raised by the jarl Sten Blueshield, a calm archer who lets his arrows answer his brother's boasting. In 866 he sails for England to join the sons of Ragnar."
  },
  {
    "id": 218,
    "name": "Björn Stensson",
    "group": "other",
    "historical": false,
    "year": 866,
    "image": "images/characters/bjorn-stensson.webp",
    "games": [],
    "stories": "Graphic novel: Blood Brothers",
    "family": [{"id": 217, "relation": "brother"}],
    "description": "The younger of two Norse brothers raised by the jarl Sten Blueshield: a loud, boastful axeman forever trying to outdo his brother. In 866 he sails for England to join the sons of Ragnar."
  },
  {
    "id": 219,
    "name": "Gull",
    "group": "other",
    "historical": false,
    "year": 870,
    "image": "images/characters/gull.webp",
    "games": [],
    "stories": "Comic: Song of Glory",
    "description": "A tattooed thrall of Kjotve the Cruel who speaks in riddles, her head full of stories of the gods. Eivor carries her off as a gift for King Styrbjorn, and she promises a treasure in return."
  },
  {
    "id": 220,
    "name": "Baldr",
    "aka": ["Baldur"],
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/baldr.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Comic: Forgotten Myths",
    "family": [{"id": 222, "relation": "father"}],
    "description": "The best loved of the Æsir, Odin's son: bright, hopeful and all but impossible to wound, with a gift for glimpsing the future. In Forgotten Myths he sets out to make peace between the fire giants and the dwarves."
  },
  {
    "id": 221,
    "name": "Loki",
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/loki.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Comic: Forgotten Myths",
    "description": "The cleverest of the Æsir and the least trusted: a shape-shifter of jötun blood whom Odin made his blood brother and counsellor. In Forgotten Myths he agrees to guide young Baldr on his quest."
  },
  {
    "id": 222,
    "name": "Odin",
    "aka": ["Havi", "All-Father"],
    "group": "isu",
    "historical": false,
    "year": -75000,
    "image": "images/characters/odin.webp",
    "games": ["Assassin's Creed Valhalla"],
    "stories": "Comic: Forgotten Myths",
    "family": [{"id": 220, "relation": "son"}],
    "description": "The All-Father, leader of the Æsir of Asgard, known to his own as Havi: a one-eyed seeker of knowledge who will do anything to escape the doom foretold for him. He walks through Eivor's visions as a cloaked wanderer."
  },
  {
    "id": 223,
    "name": "Masato Yagyu",
    "group": "other",
    "historical": false,
    "year": 2013,
    "image": "images/characters/masato-yagyu.webp",
    "games": [],
    "stories": "Manga: Awakening",
    "family": [{"id": 14, "relation": "ancestor"}],
    "description": "A 17-year-old Japanese schoolboy invited by Abstergo to test what he is told is a new video game. The machine is the Animus, and the pirate life it shows him is that of his ancestor Edward Kenway."
  },
  {
    "id": 224,
    "name": "Noa Kim",
    "group": "other",
    "historical": false,
    "year": 2023,
    "image": "images/characters/noa-kim.webp",
    "games": [],
    "stories": "Webtoon: Forgotten Temple",
    "family": [{"id": 14, "relation": "ancestor"}],
    "description": "A Korean-American student who wins a trip to Macau after a genetic ancestry test, only to be abducted by Abstergo and made to relive the memories of his ancestor Edward Kenway in the Animus."
  },
  {
    "id": 225,
    "name": "Lisa Huang",
    "aka": ["Kō Risa"],
    "group": "assassin",
    "historical": false,
    "year": 2019,
    "image": "images/characters/lisa-huang.webp",
    "games": [],
    "stories": "Manga: Blade of Shao Jun",
    "family": [{"id": 42, "relation": "ancestor"}],
    "description": "A quick-tempered teenager from Yokohama sent for therapy at an Abstergo clinic, where Dr. Kagami has her relive the memories of her ancestor Shao Jun, the last Assassin of Ming China."
  },
  {
    "id": 226,
    "name": "Yan Jiming",
    "group": "other",
    "historical": true,
    "born": "730",
    "year": 754,
    "image": "images/characters/yan-jiming.webp",
    "games": [],
    "stories": "Manhua: Dynasty",
    "description": "The good-natured son of Yan Gaoqing, governor of Changshan, who helps Li E out of a tight spot in Chang'an and later stands with him and the Tang loyalists against An Lushan's rebellion."
  },
  {
    "id": 227,
    "name": "An Lushan",
    "group": "templar",
    "historical": true,
    "born": "c. 703",
    "year": 754,
    "image": "images/characters/an-lushan.webp",
    "games": [],
    "stories": "Manhua: Dynasty",
    "description": "The feared frontier general of Tang China, a favourite of Emperor Xuanzong and bitter rival of Chancellor Yang Guozhong, whose ambitions within the secretive Golden Turtles lead him to turn his armies on the throne."
  },
  {
    "id": 228,
    "name": "Fujibayashi Nagato",
    "aka": ["Fujibayashi Masayasu"],
    "group": "assassin",
    "historical": true,
    "year": 1579,
    "image": "images/characters/fujibayashi-nagato.webp",
    "games": ["Assassin's Creed Shadows"],
    "stories": "Manga: Tales of Iga",
    "family": [{"id": 200, "relation": "wife"}, {"id": 45, "relation": "daughter"}],
    "description": "A shinobi master of Iga and the father of Naoe, whom he trains in stealth and the blade as war closes in. The manga Tales of Iga shows him as the young farmer Masayasu, set on becoming a shinobi."
  },
  {
    "id": 229,
    "name": "Hattori Hanzo",
    "aka": ["Oni Hanzo"],
    "group": "assassin",
    "historical": true,
    "born": "c. 1542",
    "year": 1581,
    "image": "images/characters/hattori-hanzo.webp",
    "games": ["Assassin's Creed Shadows"],
    "stories": "Manga: Tales of Iga",
    "description": "The famed shinobi and samurai in the service of Tokugawa Ieyasu, known as Oni Hanzo, who returns to Iga with a warning as Nobunaga's army closes in. Tales of Iga shows him as Momochi Sandayu's proud young apprentice."
  },
  {
    "id": 230,
    "name": "Kody Adams",
    "group": "assassin",
    "historical": false,
    "born": "1991",
    "year": 2015,
    "image": "images/characters/kody-adams.webp",
    "games": [],
    "stories": "Comic: Assassins",
    "description": "The technician of Charlotte de la Cruz's Assassin cell: a hacker and engineer who built the team's home-made Animus, which he calls Red Rider, and who talks Charlotte through her first missions."
  },
  {
    "id": 231,
    "name": "Hiram Stoddard",
    "aka": ["Bloody Hiram"],
    "group": "assassin",
    "historical": false,
    "year": 1516,
    "image": "images/characters/hiram-stoddard.webp",
    "games": [],
    "stories": "Comic: Assassins",
    "family": [{"id": 62, "relation": "descendant"}, {"id": 60, "relation": "descendant"}],
    "description": "An English Assassin of the Italian Brotherhood, trained by Ezio Auditore alongside his rival Giovanni Borgia. The Brotherhood remembers him as \"Bloody Hiram\"; Charlotte de la Cruz relives his memories of 1515 and 1516 in the Animus."
  },
  {
    "id": 232,
    "name": "Jan van der Graff",
    "group": "other",
    "historical": false,
    "year": 1805,
    "image": "images/characters/jan-van-der-graff.webp",
    "games": [],
    "stories": "Comic: Templars",
    "family": [{"id": 65, "relation": "descendant"}, {"id": 66, "relation": "descendant"}],
    "description": "A talkative Flemish agent of Napoleon, bound for Tripoli in 1805 in the guise of a cloth merchant with an eye on the Sultan's treasure. On the voyage he strikes a bargain with Solomon Bolden, a Templar with business of his own in the palace."
  },
  {
    "id": 233,
    "name": "Violet da Costa",
    "group": "templar",
    "historical": false,
    "born": "1988",
    "year": 2014,
    "image": "images/characters/violet-da-costa.webp",
    "games": ["Assassin's Creed Rogue", "Assassin's Creed Syndicate"],
    "stories": "Comics: Templars, Uprising",
    "description": "An Abstergo security specialist and Templar, the sharp-tongued tactical voice in Otso Berg's ear on Sigma Team. From Montreal to London she works at his side in the hunt for Assassins and Pieces of Eden."
  },
  {
    "id": 234,
    "name": "Elijah",
    "group": "other",
    "historical": false,
    "year": 2017,
    "image": "images/characters/elijah.webp",
    "games": [],
    "stories": "Comic: Uprising",
    "family": [{"id": 3, "relation": "father"}, {"id": 52, "relation": "grandfather"}],
    "description": "The young son Desmond Miles never knew he had. In 2017 the boy is in the keeping of the Instruments of the First Will, the cult that worships Juno, who parade him before their followers."
  },
  {
    "id": 235,
    "name": "Sean Molloy",
    "group": "other",
    "historical": false,
    "year": 2016,
    "image": "images/characters/sean-molloy.webp",
    "games": [],
    "stories": "Novels: Last Descendants trilogy; comic: Locus",
    "family": [{"id": 73, "relation": "ancestor"}],
    "description": "A teenager who has used a wheelchair since a car accident and finds in the Animus a way to walk again. One of six young people recruited to trace a Piece of Eden through their ancestors, he relives the memories of Tommy Greyling."
  },
  {
    "id": 236,
    "name": "Alekseï Gavrani",
    "group": "assassin",
    "historical": false,
    "year": 1957,
    "image": "images/characters/aleksei-gavrani.webp",
    "games": [],
    "stories": "Graphic novel: Bloodstone",
    "description": "A former Soviet hitman turned CIA operative and Assassin, sent to Vietnam in the early 1960s with a secret unit of the Brotherhood. Tomo relives his memories in Bloodstone."
  },
  {
    "id": 237,
    "name": "Maxime Gorm",
    "group": "templar",
    "historical": false,
    "year": 2017,
    "games": [],
    "stories": "Graphic novel: Bloodstone; comics: Conspiracies",
    "family": [{"id": 71, "relation": "grandfather"}],
    "description": "Eddie Gorm's grandson, an amnesiac held in a Madrid cellar in 2017 and made to relive his grandfather's wartime memories in an Animus. In Bloodstone he is the man Tomo has been hunting since childhood."
  },
  {
    "id": 238,
    "name": "Mark Antony",
    "aka": ["Marcus Antonius"],
    "group": "other",
    "historical": true,
    "born": "83 BCE",
    "year": -44,
    "image": "images/characters/mark-antony.webp",
    "games": [],
    "stories": "Comic: Origins",
    "description": "Julius Caesar's loyal general and friend, a shrewd Roman politician who knows Aya through Cleopatra. After the Ides of March he turns the anger of Rome's crowds on the men who killed Caesar."
  },
  {
    "id": 239,
    "name": "Caesarion",
    "aka": ["Ptolemy XV Caesar"],
    "group": "other",
    "historical": true,
    "born": "47 BCE",
    "year": -44,
    "image": "images/characters/caesarion.webp",
    "games": ["Assassin's Creed Origins"],
    "stories": "Comic: Origins",
    "family": [{"id": 28, "relation": "mother"}, {"id": 29, "relation": "father"}],
    "description": "The son of Cleopatra and Julius Caesar: a small child at his mother's side in Rome in 44 BCE and, by 30 BCE, a youth learning to fight as Octavian's army closes on Alexandria."
  },
  {
    "id": 240,
    "name": "Hannah Mueller",
    "group": "assassin",
    "historical": false,
    "year": 1998,
    "image": "images/characters/hannah-mueller.webp",
    "games": [],
    "stories": "Comic: The Fall",
    "description": "An Assassin born into the Brotherhood, a computer technician at a camp near Philadelphia who has never killed anyone. In 1998 she pulls a raving Daniel Cross out of trouble and becomes his closest friend among the Assassins."
  },
  {
    "id": 241,
    "name": "Accipiter",
    "group": "assassin",
    "historical": false,
    "year": 259,
    "image": "images/characters/accipiter.webp",
    "games": [],
    "stories": "Graphic novels: Aquilus, Accipiter (the Ankh of Isis trilogy)",
    "family": [{"id": 70, "relation": "cousin"}, {"id": 68, "relation": "descendant"}],
    "description": "A general of the Alemanni in 259 and a member of the Liberalis Circulum, the Assassins of the Roman world, who carries an ancient artefact, the Ankh, to his cousin Aquilus in Gaul. His descendant Jonathan Hawk relives his memories."
  },
  {
    "id": 242,
    "name": "Jot Soora",
    "group": "other",
    "historical": false,
    "year": 2013,
    "image": "images/characters/jot-soora.webp",
    "games": [],
    "stories": "Graphic novel: Brahman",
    "description": "A gifted programmer at MysoreTech in Bangalore in 2013, engaged to the film star Monima Das, who finds that the virtual-reality headset he is building for Abstergo lets its wearer relive an ancestor's memories."
  },
  {
    "id": 243,
    "name": "Flavia Auditore",
    "group": "other",
    "historical": false,
    "born": "1513",
    "year": 1524,
    "image": "images/characters/flavia-auditore.webp",
    "games": [],
    "stories": "Short film: Assassin's Creed: Embers; novel: Revelations",
    "family": [{"id": 1, "relation": "father"}, {"id": 13, "relation": "mother"}, {"id": 244, "relation": "brother"}, {"id": 11, "relation": "grandfather"}, {"id": 89, "relation": "grandmother"}, {"id": 90, "relation": "uncle"}, {"id": 257, "relation": "uncle"}, {"id": 12, "relation": "aunt"}, {"id": 10, "relation": "great-uncle"}],
    "description": "Ezio and Sofia's daughter, born after her father left the Brotherhood. A playful girl who hides from him among the barrels of the family's villa in Tuscany, and who takes at once to the hooded stranger who comes looking for him."
  },
  {
    "id": 244,
    "name": "Marcello Auditore",
    "group": "other",
    "historical": false,
    "born": "1514",
    "year": 1524,
    "games": [],
    "stories": "Short film: Assassin's Creed: Embers; novel: Revelations",
    "family": [{"id": 1, "relation": "father"}, {"id": 13, "relation": "mother"}, {"id": 243, "relation": "sister"}, {"id": 11, "relation": "grandfather"}, {"id": 89, "relation": "grandmother"}, {"id": 90, "relation": "uncle"}, {"id": 257, "relation": "uncle"}, {"id": 12, "relation": "aunt"}, {"id": 10, "relation": "great-uncle"}],
    "description": "Ezio and Sofia's son, a year younger than his sister Flavia, growing up at the family's villa in Tuscany. Embers shows him only asleep; the Revelations novel has him at his sister's side."
  },
  {
    "id": 245,
    "name": "Caroline Scott",
    "group": "other",
    "historical": false,
    "born": "1691",
    "year": 1712,
    "image": "images/characters/caroline-scott.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "stories": "Novel: Black Flag",
    "family": [{"id": 14, "relation": "husband"}, {"id": 246, "relation": "daughter"}],
    "description": "A Bristol merchant's daughter who marries the young Edward Kenway against her father's wishes. He sails for the West Indies to make a fortune worthy of her, and Black Flag shows her in his memories of home."
  },
  {
    "id": 246,
    "name": "Jennifer Scott",
    "aka": ["Jenny Kenway"],
    "group": "other",
    "historical": false,
    "born": "1713",
    "year": 1722,
    "image": "images/characters/jennifer-scott.webp",
    "games": ["Assassin's Creed IV: Black Flag", "Assassin's Creed Black Flag Resynced"],
    "stories": "Novels: Forsaken, Black Flag; webtoon: Forgotten Temple",
    "family": [{"id": 14, "relation": "father"}, {"id": 245, "relation": "mother"}, {"id": 260, "relation": "stepmother"}, {"id": 15, "relation": "half-brother"}, {"id": 16, "relation": "nephew"}],
    "description": "Edward Kenway and Caroline Scott's daughter, born in Bristol after her father had gone to sea and raised under her mother's name. She meets him for the first time as a girl, at the end of his pirate years, and is Haytham Kenway's older half-sister."
  },
  {
    "id": 247,
    "name": "Natakas",
    "group": "other",
    "historical": false,
    "year": -429,
    "image": "images/characters/natakas.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 182, "relation": "father"}, {"id": 248, "relation": "son"}, {"id": 27, "relation": "descendant"}],
    "description": "Darius's son, a gentle young Persian on the run with his father from the Order of the Ancients. He steps in to save the misthios in a fight when they first meet, and would rather protect others than go looking for battle."
  },
  {
    "id": 248,
    "name": "Elpidios",
    "group": "other",
    "historical": false,
    "year": -425,
    "image": "images/characters/elpidios.webp",
    "games": ["Assassin's Creed Odyssey"],
    "family": [{"id": 247, "relation": "father"}, {"id": 30, "relation": "mother"}, {"id": 182, "relation": "grandfather"}, {"id": 178, "relation": "grandfather"}, {"id": 173, "relation": "grandmother"}, {"id": 31, "relation": "uncle"}, {"id": 198, "relation": "great-grandfather"}, {"id": 27, "relation": "descendant"}],
    "description": "The infant son of Kassandra and Natakas, and Darius's grandson, born while the family lives quietly in Achaia. His name means \"hope\"."
  },
  {
    "id": 249,
    "name": "Anna Orelov",
    "group": "other",
    "historical": false,
    "year": 1888,
    "image": "images/characters/anna-orelov.webp",
    "games": [],
    "stories": "Comics: The Fall",
    "family": [{"id": 44, "relation": "husband"}, {"id": 250, "relation": "daughter"}, {"id": 251, "relation": "son"}, {"id": 67, "relation": "great-grandson"}],
    "description": "Nikolai Orelov's wife, who keeps their home in Imperial Russia while he carries out the Assassins' work he never chose for himself. Thirty years on, she sails with him and their daughter for a new life in America."
  },
  {
    "id": 250,
    "name": "Nadya Orelov",
    "group": "other",
    "historical": false,
    "year": 1917,
    "image": "images/characters/nadya-orelov.webp",
    "games": [],
    "stories": "Comics: The Fall, The Chain",
    "family": [{"id": 44, "relation": "father"}, {"id": 249, "relation": "mother"}, {"id": 251, "relation": "brother"}, {"id": 67, "relation": "great-nephew"}],
    "description": "Nikolai and Anna Orelov's daughter, a little girl when the family leaves revolutionary Russia for America, and an old woman in Moscow by the last pages of The Chain."
  },
  {
    "id": 251,
    "name": "Innokenti Orelov",
    "aka": ["Kenya"],
    "group": "other",
    "historical": false,
    "born": "c. 1918",
    "year": 1919,
    "image": "images/characters/innokenti-orelov.webp",
    "games": [],
    "stories": "Comic: The Chain",
    "family": [{"id": 44, "relation": "father"}, {"id": 249, "relation": "mother"}, {"id": 250, "relation": "sister"}, {"id": 67, "relation": "grandson"}],
    "description": "Nikolai Orelov's son, born in America after the family leaves Russia. Raised by his father in a remote cabin in the woods, he is trained hard for the day the Assassins come looking for them."
  },
  {
    "id": 252,
    "name": "Varin",
    "group": "other",
    "historical": false,
    "year": 855,
    "image": "images/characters/varin.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 253, "relation": "wife"}, {"id": 32, "relation": "daughter"}],
    "description": "Eivor's father, the chieftain of a small Norse clan, who holds a feast in their village of Heillboer as his people pledge themselves to King Styrbjorn."
  },
  {
    "id": 253,
    "name": "Rosta",
    "group": "other",
    "historical": false,
    "year": 855,
    "image": "images/characters/rosta.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 252, "relation": "husband"}, {"id": 32, "relation": "daughter"}, {"id": 254, "relation": "nephew"}, {"id": 255, "relation": "great-nephew"}],
    "description": "Eivor's mother and Varin's wife, a mail-clad shieldmaiden who taught her daughter to stack cairns as a test of mind and wit."
  },
  {
    "id": 254,
    "name": "Bárid mac Ímair",
    "group": "other",
    "historical": true,
    "year": 879,
    "image": "images/characters/barid-mac-imair.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 32, "relation": "cousin"}, {"id": 253, "relation": "aunt"}, {"id": 255, "relation": "son"}],
    "description": "Eivor's cousin, a Norseman who now rules as King of Dublin. He invites her to Ireland, where his hold on the throne is less secure than he would like."
  },
  {
    "id": 255,
    "name": "Sichfrith",
    "group": "other",
    "historical": true,
    "year": 879,
    "image": "images/characters/sichfrith.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 254, "relation": "father"}, {"id": 253, "relation": "great-aunt"}],
    "description": "Bárid's restless teenage son, met at his seventeenth birthday feast in Dublin: proud of his Norse blood, boastful, and eager to prove himself against Eivor."
  },
  {
    "id": 256,
    "name": "Svala",
    "group": "other",
    "historical": false,
    "year": 872,
    "image": "images/characters/svala.webp",
    "games": ["Assassin's Creed Valhalla"],
    "family": [{"id": 191, "relation": "daughter"}],
    "description": "The Raven Clan's old seer and Valka's mother, cared for by her daughter in their hut near Fornburg. Lost in her visions, she is said to speak with spirits."
  },
  {
    "id": 257,
    "name": "Petruccio Auditore da Firenze",
    "group": "other",
    "historical": false,
    "born": "1463",
    "year": 1476,
    "image": "images/characters/petruccio-auditore-da-firenze.webp",
    "games": ["Assassin's Creed II"],
    "family": [{"id": 11, "relation": "father"}, {"id": 89, "relation": "mother"}, {"id": 90, "relation": "brother"}, {"id": 1, "relation": "brother"}, {"id": 12, "relation": "sister"}, {"id": 10, "relation": "uncle"}, {"id": 243, "relation": "niece"}, {"id": 244, "relation": "nephew"}],
    "description": "Ezio's youngest brother, a sickly boy who ought to be in bed, yet slips out of the family palazzo to ask Ezio to fetch the eagle feathers he has spotted on the rooftops of Florence, and won't say what they are for."
  },
  {
    "id": 258,
    "name": "Charles Dorian",
    "group": "assassin",
    "historical": false,
    "year": 1776,
    "image": "images/characters/charles-dorian.webp",
    "games": ["Assassin's Creed Rogue", "Assassin's Creed Unity"],
    "family": [{"id": 36, "relation": "son"}],
    "description": "Arno's father, a French Assassin raising his son alone, who brings the boy along to the Palace of Versailles in 1776 and leaves him waiting with his pocket watch while he goes about the Brotherhood's business."
  },
  {
    "id": 259,
    "name": "Stentor",
    "group": "other",
    "historical": false,
    "year": -431,
    "image": "images/characters/stentor.webp",
    "games": ["Assassin's Creed Odyssey"],
    "stories": "Novel: Odyssey",
    "family": [{"id": 174, "relation": "adoptive father"}],
    "description": "A Spartan officer and the adopted son of Nikolaos, the Wolf of Sparta, fighting at his side in Megaris. Fiercely loyal to the man who raised him, he has little patience for mercenaries."
  },
  {
    "id": 260,
    "name": "Tessa Kenway",
    "aka": ["Tessa Stephenson-Oakley"],
    "group": "other",
    "historical": false,
    "year": 1725,
    "image": "images/characters/tessa-kenway.webp",
    "games": [],
    "stories": "Novel: Forsaken; webtoon: Forgotten Temple",
    "family": [{"id": 14, "relation": "husband"}, {"id": 15, "relation": "son"}, {"id": 246, "relation": "stepdaughter"}, {"id": 16, "relation": "grandson"}],
    "description": "A landowner's daughter who marries the retired pirate Edward Kenway in London, against her family's wishes. Spirited and quick with a pistol, she is Haytham Kenway's mother and a loving stepmother to Edward's daughter Jennifer."
  },
  {
    "id": 261,
    "name": "Mary Lynch",
    "group": "assassin",
    "historical": false,
    "year": 1986,
    "image": "images/characters/mary-lynch.webp",
    "games": [],
    "stories": "Film: Assassin's Creed (2016)",
    "family": [{"id": 193, "relation": "husband"}, {"id": 57, "relation": "son"}, {"id": 58, "relation": "ancestor"}],
    "description": "Callum Lynch's mother and Joseph Lynch's wife, an Assassin of the modern Brotherhood who is raising her young son when the film opens in 1986."
  }
]
