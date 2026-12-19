# In-Tuned screenshots

This page shows every screen of In-Tuned as it was when it was retired in December 2026:
112 pictures in ten groups. Each picture has a caption that says what is on screen, so the
page also reads completely without the pictures.

## About these pictures

- All pictures were taken on 2026-12-18. The four pictures in [Live site](#live-site) come
  from intunedreflection.com shortly before it was taken offline, using plain page loads only
  (nothing was typed or sent). All other pictures come from the same code running on a local
  computer with a throw-away database.
- Every person and every text is fictional. Emma Dawson (emma.dawson@example.com) is the main
  user and Marcus Bryan (marcus.bryan@example.com) is the second user. The admin account is
  called admin. No real user data appears anywhere.
- Desktop pictures use a 1440 by 900 window. Phone pictures use a 390 by 844 screen at double
  density and are shown here at phone size. A few pictures are taller than the window so a
  whole page or a whole dialog fits; their captions say so.
- Unless a caption says otherwise, a picture uses the dark theme, the English interface, a
  United States English browser and New York time, and nobody is signed in.
- The admin page greets the original developer by first name. When the pictures were taken,
  the browser replaced that greeting with "Welcome, Admin". Nothing else was changed.
- The last three admin pictures come from the original single-file server (`server.py`), not
  from the app that was deployed. Their headings start with "Original server".
- Some pictures show problems in the app as it was deployed. Their captions start the
  explanation with "Known issue". The README lists them all under Known issues.
- Five pairs of pictures show identical screens. Both are kept so every group is complete, and
  each caption names its twin.
- The scripts that took these pictures, and how to run them again, are described in
  [tools/screenshots/README.md](../tools/screenshots/README.md).

## Contents

- [Live site](#live-site): 4 pictures
- [Analyzer](#analyzer): 28 pictures
- [Safety](#safety): 10 pictures
- [Journal](#journal): 14 pictures
- [Accounts](#accounts): 15 pictures
- [Settings](#settings): 7 pictures
- [Languages](#languages): 6 pictures
- [Feedback](#feedback): 6 pictures
- [Site states](#site-states): 7 pictures
- [Admin](#admin): 15 pictures
- [Messages without a picture](#messages-without-a-picture): small states described in text only

## Live site

The production site on 2026-12-18, shortly before it was taken offline.

### Live home page (desktop)

![Live In tuned home page in the dark theme with an empty analyzer](screenshots/00-live-01-home-desktop.png)

The home page as a visitor saw it. The header has the In tuned logo, a help button (a question
mark), a settings gear and a Log in button. Below the heading "Emotion detector" and the line
"A simple space to notice what you are feeling across seven core emotions." are an empty Text
box with an example sentence as placeholder and the note "250 word maximum", the ANALYZE button
with a thinking-face emoji, the Core mixture bars for the seven emotions all at 0.0%, the
Analysis scores all at 0.000, and Results with Dominant and Current emotion both N/A. The
footer reads "© 2025 In tuned. All rights reserved." Same picture as "Empty analyzer" in the
Analyzer group.

### Live home page, light theme (desktop)

![Live In tuned home page in the light theme](screenshots/00-live-02-home-desktop-light.png)

The same live page with the browser set to prefer a light appearance: a pale blue background,
white panels and dark text, with the same empty analyzer. Visitors who are not signed in always
follow the light or dark setting of their device.

### Live home page (phone)

<img src="screenshots/00-live-03-home-mobile.png" alt="Live In tuned home page on a phone, laid out in one column" width="390">

The live home page on a phone. Everything stacks in one column: the header with the logo, help,
gear and Log in; the heading and the line under it; the Text box with ANALYZE and the
thinking-face emoji; then the Core mixture bars. The Analysis and Results panels follow further
down the page. Same picture as "Home page" (phone) in the Analyzer group.

### Live admin sign-in (desktop)

![Live admin sign-in card with empty Username and Password fields](screenshots/00-live-04-admin-login.png)

The live /admin page. The header reads "In tuned" and "Administrative site". A card titled
"Administrative access" says "Sign in with the administrative credentials to manage
maintenance, lexicons, and notices." and has empty Username and Password fields and a LOGIN
button. Nothing was typed on the live site. Same picture as "Admin sign-in" in the Admin group.

## Analyzer

A visitor who is not signed in, analyzing texts. The detector's word counts, scores and labels
are quoted as the page showed them.

### Empty analyzer (desktop)

![Empty analyzer on the home page of the local run](screenshots/01-analyzer-01-home.png)

The home page from the local run, identical to the live one: an empty Text box with "250 word
maximum", every emotion at 0.0% and 0.000, Dominant and Current emotion N/A, and a
thinking-face emoji. Same picture as "Live home page" (desktop).

### Text typed, not analyzed yet (desktop)

![Analyzer with a sentence about finishing a thesis typed in](screenshots/01-analyzer-02-typing.png)

The text "I finally finished the first draft of my thesis today and I feel so proud and
relieved. Celebrating with tacos tonight!" is typed in. The counter under the box reads
21/250 words. Nothing has been analyzed yet, so the results are still empty.

### A joyful result (desktop)

![Analysis of the thesis text with Joy at 75.5 percent and the label Very happy](screenshots/01-analyzer-03-result-joy.png)

After pressing ANALYZE. Core mixture: Joy 75.5%, Surprise 13.1%, Passion 6.6%, Sadness 4.8%,
the other three 0.0%. Analysis scores: Joy 7.216 and Sadness 0.524, all others 0.000. Results:
Dominant Joy, Current emotion Very happy. Next to ANALYZE are a Help button (for feedback), a
grinning emoji and the status "Analysis complete".

### Mixed feelings (desktop)

![Analysis of a text about moving with Sadness 54.3 percent, Joy 36.3 percent and the label Bittersweet, sad but hopeful](screenshots/01-analyzer-04-result-mixed.png)

The text "Moving to a new city next week. I am excited about the fresh start but sad to leave
my friends behind." (21 words). Core mixture: Sadness 54.3%, Joy 36.3%, Passion 9.4%. Scores:
Sadness 3.024, Joy 2.019, Passion 0.697. Dominant Sadness. Current emotion "Bittersweet, sad but
hopeful", one of the combined labels used when two emotions are close. The emoji is a smiling
face with a tear. Same picture as "Help button after a result" in the Feedback group.

### Anger (desktop)

![Anger result at 100 percent with the label Very angry](screenshots/01-analyzer-05-emotion-anger.png)

The text "I am furious. My neighbor blasted music until 3 AM again and laughed when I asked him
to stop." (19 words). Anger 100.0% with a score of 7.920. Dominant Anger, Current emotion Very
angry, and an angry-face emoji.

### Disgust (desktop)

![Disgust result at 100 percent with the label Disgusted](screenshots/01-analyzer-06-emotion-disgust.png)

The text "Someone left rotten leftovers in the office fridge again and the smell was
disgusting. Gross." (15 words). Disgust 100.0% with a score of 11.380. Dominant Disgust,
Current emotion Disgusted, and a nauseated-face emoji.

### Fear (desktop)

![Fear result at 100 percent with the label Anxious](screenshots/01-analyzer-07-emotion-fear.png)

The text "My job interview is tomorrow morning and I keep rehearsing my answers. I am nervous
and a little scared I will freeze." (22 words). Fear 100.0% with a score of 4.392. Dominant
Fear, Current emotion Anxious, and a fearful-face emoji.

### Joy (desktop)

![Joy result at 100 percent with the label Happy](screenshots/01-analyzer-08-emotion-joy.png)

The text "I am grateful and excited to begin something new today." (10 words), the example
sentence from the placeholder. Joy 100.0% with a score of 4.400. Dominant Joy, Current emotion
Happy, and a grinning emoji.

### Sadness (desktop)

![Sadness result at 100 percent with the label Very sad and heavy](screenshots/01-analyzer-09-emotion-sadness.png)

The text "I feel so sad and lonely tonight. I miss my grandmother and her kitchen full of
laughter." (17 words). Sadness 100.0% with a score of 8.383. Dominant Sadness, Current emotion
Very sad and heavy, and a crying-face emoji.

### Passion (desktop)

![Passion result at 100 percent with the label Loving](screenshots/01-analyzer-10-emotion-passion.png)

The text "I love painting at sunrise. Every brushstroke feels alive and I am so passionate
about starting the next canvas." (19 words). Passion 100.0% with a score of 5.160. Dominant
Passion, Current emotion Loving, and a heart-eyes emoji.

### Surprise (desktop)

![Surprise result with Surprise at 63.3 percent and the label Stunned](screenshots/01-analyzer-11-emotion-surprise.png)

The text "Wow, I did not expect that at all! My brother showed up at my door after five years
abroad. I am completely stunned." (23 words). Core mixture: Surprise 63.3%, Passion 35.6%,
Joy 1.1%. Scores: Surprise 14.256, Joy 0.242, Passion 0.080. Dominant Surprise, Current emotion
Stunned, and an astonished-face emoji.

### Mild fear (desktop)

![Fear result with the mild label Worried](screenshots/01-analyzer-12-intensity-low.png)

The text "I am a bit worried about the exam next week." (10 words). Fear 100.0% with a score of
2.622, so the Current emotion is Worried, the second of the five fear labels.

### Strong fear (desktop)

![Fear result with the strongest label Panicked](screenshots/01-analyzer-13-intensity-high.png)

The text "I am terrified and panicking. My heart is racing and I am so scared something
terrible will happen." (18 words). Fear 100.0% with a score of 14.214, so the Current emotion is
Panicked, the strongest fear label.

### Plain sentence (desktop)

![Joy result for a plain sentence with the label Happy](screenshots/01-analyzer-14-emphasis-plain.png)

The text "I cannot believe we actually won the championship. Best day ever." (11 words). Joy
100.0% with a score of 3.323 and the Current emotion Happy. Compare with the next picture.

### Same sentence with capitals and exclamation marks (desktop)

![Joy result for the same sentence in capitals with the label Very happy](screenshots/01-analyzer-15-emphasis-caps.png)

The same words written as "I CANNOT BELIEVE we actually won the championship!!! Best day
EVER!!!" (11 words). The emphasis doubles the joy score to 6.612 and the Current emotion becomes
Very happy.

### Spanish text, English interface (desktop)

![Joy result for a Spanish sentence about a new baby with the label Happy](screenshots/01-analyzer-16-input-spanish.png)

The Spanish text "Hoy me siento muy feliz porque mi hermana tuvo a su bebé. ¡Por fin soy tía!"
("Today I feel very happy because my sister had her baby. I am finally an aunt!"), 16 words.
Joy 100.0% with a score of 4.678, Dominant Joy, Current emotion Happy. The labels stay in English
because the interface is English.

### Portuguese text, English interface (desktop)

![Analysis of a Portuguese sentence with Joy at 64.7 percent and the label Happy](screenshots/01-analyzer-17-input-portuguese.png)

The Portuguese text "Estou com muita saudade da minha família, mas muito feliz por começar um
emprego novo em Lisboa." ("I miss my family a lot, but I am very happy to start a new job in
Lisbon."), 17 words. Core mixture: Joy 64.7%, Sadness 18.4%, Passion 16.9%. Scores: Joy 7.401,
Passion 2.457, Sadness 1.678. Dominant Joy, Current emotion Happy.

### Neutral text (desktop)

![Neutral result with no bars and the label neutral](screenshots/01-analyzer-18-neutral.png)

The text "The table is next to the window." (7 words). There are no bars and every score is
0.000. Dominant and Current emotion both read "neutral", with a neutral-face emoji.

### Empty text box (desktop)

![Analyzer with a red outline around the empty text box and the message Please enter some text](screenshots/01-analyzer-19-empty-error.png)

ANALYZE pressed with nothing typed. The Text box gets a red outline and the status line shows
"Please enter some text." in red.

### Word limit reached (desktop)

![Text box filled to the 250 word limit](screenshots/01-analyzer-20-word-limit.png)

The box filled with the sentence "Today I walked by the river and felt calm again." repeated
until the counter reads 250/250 words. Further words could not be typed.

### No internet connection (desktop)

![Analyzer showing the message No internet connection](screenshots/01-analyzer-21-offline.png)

The browser's network was switched off with an empty text box; nothing was typed or pressed.
The page noticed at once: the status line shows "No internet connection. Please check your
network." in red, and the results stay empty.

### Very short text (desktop)

![Result for the text 12345 showing Surprise and Stunned with empty bars](screenshots/01-analyzer-22-low-signal-quirk.png)

The text "12345" (1 word). The status says "Analysis complete", there are no bars and every
score is 0.000, yet Dominant reads Surprise and Current emotion reads Stunned, with a
neutral-face emoji. Known issue: the app has a message for texts that are too short to read
("Too little text to understand how you feel. Try adding a bit more detail."), but it is
replaced at once by "Analysis complete", so it never shows.

### About dialog (desktop)

![About In tuned dialog with a description and a Done button](screenshots/01-analyzer-23-about.png)

The dialog opened with the help button. Titled "About In tuned", it explains that In tuned is a
reflection tool: you write up to 250 words and it highlights a blend of seven core emotions
(anger, disgust, fear, joy, sadness, passion and surprise). It says the goal is self-awareness
and reflection only, and that it is not therapy or a substitute for professional mental health
care or medical advice. A Done button closes it.

### Light theme result (desktop)

![Joyful result in the light theme](screenshots/01-analyzer-24-light-theme.png)

The joyful thesis result with the browser preferring a light appearance: white panels on pale
blue, with the same values as "A joyful result": Joy 75.5%, Surprise 13.1%, Passion 6.6%,
Sadness 4.8%, Dominant Joy, Current emotion Very happy.

### Home page (phone)

<img src="screenshots/01-analyzer-25-mobile-home.png" alt="In tuned home page on a phone with an empty analyzer" width="390">

The local home page on a phone, in one column: header, heading, the empty Text box, ANALYZE
with the thinking-face emoji, then the Core mixture bars. Same picture as "Live home page"
(phone).

### Result on a phone, whole page (phone)

<img src="screenshots/01-analyzer-26-mobile-result.png" alt="Whole phone page with the joyful thesis result stacked in one column" width="390">

The whole page on a phone after analyzing the thesis text, taller than the screen so everything
fits. From top to bottom: the Text box (21/250 words), ANALYZE with the Help button and the
grinning emoji, "Analysis complete", the Core mixture (Joy 75.5%, Surprise 13.1%, Passion 6.6%,
Sadness 4.8%), the Analysis scores, and Results with Dominant Joy and Current emotion Very happy.

### Result on a phone, light theme, whole page (phone)

<img src="screenshots/01-analyzer-27-mobile-light.png" alt="Whole phone page with the joyful thesis result in the light theme" width="390">

The same whole phone page and the same values as the previous picture, in the light theme.

### Result when signed in (desktop)

![Joyful result while signed in as Emma, with a plus button and a question mark button next to Analyze](screenshots/01-analyzer-28-signed-in-result.png)

The thesis result while signed in as Emma. The header shows only an "Emma" account button; the
help and gear buttons are gone. Next to ANALYZE are a round blue "+" button (save to the
journal) and a round "?" button (feedback) instead of the Help button. The values are the same
as in "A joyful result".

## Safety

Every crisis picture uses the same three-word Portuguese test phrase from the repository's own
tests, "não aguento mais" ("I can't take it anymore"). The analysis behind the dialog is Anger
53.5% and Sadness 46.5% (scores 2.300 and 2.000), with Dominant Anger and Current emotion "Hurt
and angry" or its translation. The phone numbers in the dialog depend on the browser's language
and region.

### Crisis dialog, United States (desktop)

![Crisis dialog titled Wait! You are priceless and important, with buttons for 988 and 911](screenshots/02-safety-01-crisis-us.png)

The dialog that opens over the result when the text contains self-harm language, with a United
States English browser. It shows a warning icon, the title "Wait! You are priceless and
important.", the message "If you or your loved ones are having any thoughts of self harm or
suicide, help is always available to you. This world needs you in it." and the note "If you feel
that you might be in danger, please contact a trusted crisis hotline or your local emergency
services right away." Three buttons follow: "Contact suicide hotline" with the number 988, a red
"Contact emergency services" with 911, and Close. The two contact buttons are phone links.
Behind the dialog: Dominant Anger, Current emotion Hurt and angry.

### Crisis dialog, Brazil (desktop)

![Crisis dialog in Portuguese with the numbers 188 and 190](screenshots/02-safety-02-crisis-brazil.png)

With a Brazilian Portuguese browser the whole page is in Portuguese ("Detector de emoções",
"Entrar", "ANALISAR"), except the Help button, which stays in English. The dialog reads
"Espere, a sua vida é preciosa." with the buttons "Contato linha de apoio" and the number 188
(CVV), "Contato serviços de emergência" with 190, and "Fechar". Behind it: Raiva (anger) and
"Magoado e com raiva" (hurt and angry).

### Crisis dialog, Mexico (desktop)

![Crisis dialog in Spanish with the numbers 800 911 2000 and 911](screenshots/02-safety-03-crisis-mexico.png)

With a Mexican Spanish browser the page is in Spanish ("Detector de emociones", "Iniciar
sesión"). The dialog reads "Espera, tu vida es muy valiosa." with "Contactar línea de ayuda" and
the number 800 911 2000 (Línea de la Vida), "Contactar servicios de emergencia" with 911, and
"Cerrar". Behind it: Ira (anger) and "Dolido y enojado" (hurt and angry).

### Crisis dialog, Portugal (desktop)

![Crisis dialog in Portuguese with the numbers +351 213 544 545 and 112](screenshots/02-safety-04-crisis-portugal.png)

With a Portugal Portuguese browser the dialog is in Portuguese, with the crisis line +351 213 544
545 (SOS Voz Amiga) and the emergency number 112.

### Crisis dialog, Spain (desktop)

![Crisis dialog in Spanish with the numbers 024 and 112](screenshots/02-safety-05-crisis-spain.png)

With a Spain Spanish browser the dialog is in Spanish, with the crisis line 024 and the
emergency number 112.

### Crisis dialog (phone)

<img src="screenshots/02-safety-06-crisis-mobile.png" alt="Crisis dialog on a phone with buttons for 988 and 911" width="390">

The same dialog on a phone with the United States numbers 988 and 911. It fills most of the
screen width, and the text of the red emergency button wraps onto two lines.

### After closing the crisis dialog (desktop)

![Result behind the crisis dialog: Anger 53.5 percent and Sadness 46.5 percent, Hurt and angry](screenshots/02-safety-07-after-close.png)

After pressing Close, the result is visible: Core mixture Anger 53.5% and Sadness 46.5%,
Dominant Anger, Current emotion Hurt and angry, and two emoji (an angry face and a crying face).

### Flagged journal entry (desktop)

![Journal entry marked with a warning icon, written in Portuguese](screenshots/02-safety-08-flagged-entry.png)

Emma's journal with the entry "Entrada de diário 12/11/2026, 11:05:00 PM" selected. The entry
has a warning triangle in the list, and its detail view has a warning button next to the "..."
actions menu. The entry was analyzed in Portuguese, so its labels are Portuguese: Dominant Raiva,
Current emotion "Magoado e com raiva", Barnhart rating 0.640. The original text is "Trabalhei
doze horas hoje e não aguento mais essa rotina. Preciso descansar." ("I worked twelve hours
today and I can't take this routine anymore. I need to rest."). The snapshot shows Raiva 21.7%,
Tristeza 18.9%, Alegria 4.1%, Dominant Raiva and Current emotion Tristeza. The reflection reads
"Amanhã vou pedir para dividir as tarefas com a equipe e dormir mais cedo." ("Tomorrow I will
ask to split the tasks with the team and go to bed earlier.").

### Crisis dialog hidden behind the journal (desktop)

![Journal still on top with a darker backdrop after pressing the warning button](screenshots/02-safety-09-flag-crisis-behind-journal.png)

The same journal right after pressing the entry's warning button. Known issue: the crisis dialog
does open, but behind the journal window. Only the backdrop gets darker; the dialog cannot be
seen or used until the journal is closed.

### Crisis dialog after closing the journal (desktop)

![Crisis dialog with 988 and 911 over the main page after the journal was closed](screenshots/02-safety-10-crisis-after-closing-journal.png)

After closing the journal, the crisis dialog with 988 and 911 is visible over the main page.
Behind it is Emma's last analysis, "I finally fixed the leaky kitchen faucet by myself today.
Small win, but I feel proud and calm." with Joy 100.0% and Very happy. Known issue: the numbers
in this dialog are whatever the most recent analysis set, or 988 and 911 if there was none.

## Journal

Signed-in users save analyses to a private journal. These pictures use Emma Dawson's demo
journal, except the first one.

### Empty journal (desktop)

![Journal dialog with no entries for a new user](screenshots/03-journal-01-empty-state.png)

Marcus's journal right after he created his account. The header shows "Marcus". The Journal
dialog has an empty "ALL ENTRIES" list and the prompt "Select a journal entry to view it, or
add one from an analysis."

### New journal entry (desktop)

![New journal entry dialog with the original text, an analysis snapshot and a reflection](screenshots/03-journal-02-new-entry.png)

Emma analyzed "I finally fixed the leaky kitchen faucet by myself today. Small win, but I feel
proud and calm." and pressed "+". The "New journal entry" dialog shows the ORIGINAL TEXT, an
ANALYSIS SNAPSHOT ("Joy: 78.5%", "Dominant: Joy", "Current emotion: Joy") and a JOURNAL box with
her reflection "Bought a new washer for the bathroom sink too. Saturday project.", with Cancel
and SAVE buttons. Behind the dialog the main page shows a joy score of 10.012 and Very happy.
Known issue: the snapshot's percentage (78.5%) differs from the main page's bar for the same
analysis (100%).

### Journal list (desktop)

![Journal list with two pinned entries, all entries newest first, one with a warning icon](screenshots/03-journal-03-list.png)

The journal after saving. Pinned: "Journal entry 11/19/2026, 7:45:00 PM" and "Journal entry
11/3/2026, 8:14:00 PM". All entries, newest first: the new entry from 12/18/2026 5:38:42 PM,
"Entrada de diário 12/16/2026, 5:35:00 PM", "Journal entry 12/14/2026, 8:00:00 PM", "Entrada de
diário 12/11/2026, 11:05:00 PM" with a warning icon, entries from 12/9 and 12/7, and more below
(17 entries in all: 2 pinned and 15 others). Entries saved while the interface was Portuguese are
titled "Entrada de diário". The right side shows the prompt to select an entry.

### Journal entry (desktop)

![Journal entry about moving, with Dominant Sadness and Bittersweet, sad but hopeful](screenshots/03-journal-04-entry-detail.png)

The entry "Journal entry 12/14/2026, 8:00:00 PM" opened, with a back arrow and a "..." actions
menu. Dominant Sadness, Current emotion "Bittersweet, sad but hopeful", Barnhart rating 0.695.
Original text: "Moving to a new city next week. I am excited about the fresh start but sad to
leave my friends behind." Snapshot: Sadness 27.0%, Joy 18.0%, Passion 4.7%, Dominant Sadness,
Current emotion Sadness. Reflection: "Packing the books first. Promised everyone video calls on
Fridays." Known issue: the snapshot's Current emotion (Sadness) differs from the entry's
(Bittersweet, sad but hopeful).

### Journal entry in Portuguese (desktop)

![Portuguese journal entry with Dominant Alegria and Current emotion Feliz](screenshots/03-journal-05-entry-detail-portuguese.png)

The entry "Entrada de diário 12/7/2026, 8:25:00 AM": Dominant Alegria (joy), Current emotion
Feliz (happy), Barnhart rating 0.883. The original text is in Portuguese, about missing family
while starting a new job in Lisbon. Snapshot: Alegria 46.8%, Tristeza 13.3%, Paixão 12.2%,
Dominant and Current emotion Alegria. Reflection: "Primeiro dia na segunda-feira. Liguei para a
minha mãe." ("First day on Monday. I called my mother.")

### Entry actions menu (desktop)

![Actions menu open on a journal entry with Pin, Edit and Delete](screenshots/03-journal-06-actions-menu.png)

The new faucet entry (12/18/2026 5:38:42 PM: Joy, Very happy, Barnhart rating 0.893, snapshot
Joy 78.5%) with its "..." menu open, offering Pin, Edit and Delete.

### Editing a reflection (desktop)

![Journal reflection being edited, with Cancel and Save buttons](screenshots/03-journal-07-edit.png)

Edit turns the reflection into a text box. The sentence "Total cost: four dollars." has been
added after "Bought a new washer for the bathroom sink too. Saturday project.", with Cancel and
SAVE buttons below.

### Pinned entry (desktop)

![Journal list with three pinned entries after pinning the new one](screenshots/03-journal-08-pinned.png)

After choosing Pin, the new entry moves to the Pinned section, which now lists three entries
(12/18, 11/19 and 11/3). All entries now starts with the 12/16 entry. The entry was unpinned
again afterwards.

### Delete confirmation (desktop)

![Delete journal entry confirmation with Cancel and Delete journal buttons](screenshots/03-journal-09-delete-confirm.png)

Choosing Delete asks "Delete journal entry?" with the text "Are you sure you want to delete this
journal? This action cannot be undone." and the buttons Cancel and DELETE JOURNAL.

### After deleting (desktop)

![Journal list without the deleted entry](screenshots/03-journal-10-after-delete.png)

After DELETE JOURNAL the faucet entry is gone: 2 pinned entries and 14 others, with All entries
starting at the 12/16 entry.

### Journal (phone)

<img src="screenshots/03-journal-11-mobile-list.png" alt="Journal on a phone with pinned and all entries in one scrolling list" width="390">

Emma's journal on a phone. The dialog fills the screen: the Pinned entries and All entries share
one scrolling box, and the prompt to select an entry is below it.

### Journal entry (phone)

<img src="screenshots/03-journal-12-mobile-detail.png" alt="Journal entry about moving shown below the list on a phone" width="390">

The 12/14/2026 entry opened on a phone. Its details appear below the list, with the same values
as the desktop picture: Sadness, "Bittersweet, sad but hopeful", Barnhart rating 0.695, the
original text, the snapshot and the reflection.

### Journal in the light theme (desktop)

![Journal in the light theme with a dark list panel and dark entry titles](screenshots/03-journal-13-light.png)

Emma's account set to the light theme. The Journal dialog is white, but the entry list keeps its
dark navy panel. Known issue: the entry titles turn dark too, so on the dark panel they are
barely readable.

### Journal button before any analysis (desktop)

![Signed-in home page with an empty text box and the status Run an analysis before adding to journal](screenshots/03-journal-14-needs-analysis.png)

Emma has just signed in and nothing has been analyzed yet. The "+" button is already shown next
to ANALYZE; pressing it opens nothing and only sets the status line to "Run an analysis before
adding to journal." The text box and the results are empty.

## Accounts

These pictures use the second demo user, Marcus Bryan, unless a caption says otherwise.
Passwords are always masked.

### Log in dialog (desktop)

![Log in dialog with Email or username and Password fields](screenshots/04-accounts-01-login.png)

The dialog opened with Log in: the In tuned logo, "Log in", the fields "Email or username" and
"Password", the links "Create account" and "Forgot password", and the buttons Cancel and LOG IN.

### Wrong password (desktop)

![Log in dialog showing Invalid credentials](screenshots/04-accounts-02-login-error.png)

emma.dawson@example.com with a wrong password. The message "Invalid credentials" appears under
the empty password field.

### Create account (desktop)

![Create account form filled in for Marcus Bryan](screenshots/04-accounts-03-register.png)

The Create account form filled in: First name Marcus, Last name Bryan, Username marcus.bryan,
Email marcus.bryan@example.com, and the masked Password and "Re enter password" fields. Under the
password is the hint "At least 8 characters with uppercase, lowercase, and a number". Buttons:
Cancel and CREATE ACCOUNT.

### Passwords do not match (desktop)

![Create account form showing Passwords do not match](screenshots/04-accounts-04-register-mismatch.png)

The same form with two different passwords. The message "Passwords do not match." appears above
the buttons.

### Common password refused (desktop)

![Create account form showing Password is too common](screenshots/04-accounts-05-register-weak.png)

A common password was tried. The server answered "Password is too common. Please choose a more
unique password." and the page emptied both password fields. The local run used development
settings; in production a password without an upper-case letter would have been refused for
that first.

### Signed in after creating the account (desktop)

![Home page signed in as Marcus, with a plus button next to Analyze](screenshots/04-accounts-06-signed-in.png)

After CREATE ACCOUNT, Marcus is signed in: the header shows a "Marcus" button instead of Log in,
and a round "+" button appears next to ANALYZE. Known issue: the sign-up request answers with a
server error (HTTP 500) even though the account is created; the page recovers by asking the
server who is signed in.

### Account menu (desktop)

![Account menu open with Journal, Settings and Logout](screenshots/04-accounts-07-account-menu.png)

The "Marcus" button opens a small menu with Journal, Settings and Logout.

### Signed out (desktop)

![Home page after signing out with the Log in button back](screenshots/04-accounts-08-signed-out.png)

After Logout the header shows the help button, the gear and Log in again, and the analyzer is
empty.

### Forgot password, step 1 (desktop)

![Reset password dialog asking for email, first name and last name](screenshots/04-accounts-09-forgot-identity.png)

"Forgot password" opens "Reset password", which asks for Email (marcus.bryan@example.com), First
name (Marcus) and Last name (Bryan), with Cancel and CONTINUE. These three facts are all it
checks; no email is sent.

### Forgot password, step 2 (desktop)

![Reset password dialog with New password and Re enter new password fields](screenshots/04-accounts-10-forgot-new-password.png)

The second step asks for "New password" and "Re enter new password" (both masked), with Cancel
and RESET PASSWORD.

### Password reset done (desktop)

![Log in dialog showing Password reset successful](screenshots/04-accounts-11-reset-success.png)

After RESET PASSWORD the Log in dialog opens with the blue message "Password reset successful.
Please log in."

### Locked account (desktop)

![Log in dialog showing that the account is temporarily locked](screenshots/04-accounts-12-lockout.png)

marcus.bryan@example.com after repeated wrong passwords. The message reads "Account temporarily
locked due to too many failed attempts. Please try again later." It appeared on the sixth try:
after five failed attempts the account is locked for 15 minutes from the last one.

### Log in dialog (phone)

<img src="screenshots/04-accounts-13-login-mobile.png" alt="Log in dialog on a phone" width="390">

The Log in dialog on a phone, spanning the width of the screen, with the same fields, links and
buttons as on the desktop.

### Disabled account (desktop)

![Log in dialog showing Account has been disabled, with a site notice behind it](screenshots/04-accounts-14-disabled.png)

marcus.bryan@example.com after an administrator disabled the account. The message reads
"Account has been disabled". Behind the dialog is the site notice "New: pin your favorite journal
entries to keep them at the top of your list." Disabling an account was only possible through
the admin API; there is no screen for it.

### Password reset with details that match no account (desktop)

![Reset password dialog showing User not found with provided details above empty password fields](screenshots/04-accounts-15-reset-no-match.png)

Forgot password again for marcus.bryan@example.com, but with the last name typed as "Brian"
instead of "Bryan". The first step accepted it, because it only checks that all three fields are
filled. After a new password was entered twice and RESET PASSWORD pressed, the second step shows
"User not found with provided details" under the "Reset password" heading, and both password
fields are empty again. No password was changed.

## Settings

Account settings for a signed-in user, here Emma.

### Settings dialog (desktop)

![Settings dialog with a theme switch, a language selector and a Delete account link](screenshots/05-settings-01-account-settings.png)

The Settings dialog: a THEME switch (set to dark), a LANGUAGE selector showing a globe and EN,
the buttons Cancel and SAVE, and a red "Delete account" link at the bottom. Behind it is Emma's
faucet analysis (Joy 10.012, Very happy). Known issue: the word "Theme" on the switch is dark
text on the dark track and nearly invisible.

### Language list in Settings (desktop)

![Settings dialog with the language list open and cut off after Français](screenshots/05-settings-02-language-menu.png)

The LANGUAGE list open with English (selected), Español, Português and Français visible. Known
issue: the list is cut off by the bottom edge of the dialog. The account itself can store only
English, Spanish or Portuguese; see "Language that cannot be saved" below.

### Light theme saved (desktop)

![Home page in the light theme while signed in, with the joyful result](screenshots/05-settings-03-light-theme.png)

After choosing the light theme and saving: the whole page turns light (pale blue background,
white panels) and shows the thesis result, Joy 75.5% and Very happy, with the "+" and "?"
buttons. The account was switched back to dark afterwards.

### Delete account (desktop)

![Delete account dialog with a warning, a password field and two unchecked boxes](screenshots/05-settings-04-delete-account.png)

The "Delete account" dialog: "This action is permanent. Your account and all associated data
including journal entries will be permanently deleted and cannot be recovered." Below are an
empty "Enter your password to confirm" field, two unchecked boxes ("Are you sure you want to
delete your account?" and "I understand all account data will be deleted"), Cancel, and a dimmed
DELETE ACCOUNT button.

### Ready to delete (desktop)

![Delete account dialog with the password entered and both boxes checked](screenshots/05-settings-05-delete-ready.png)

The password entered (masked) and both boxes checked. DELETE ACCOUNT is now bright red and can
be pressed. It was never pressed with the right password; nothing was deleted.

### Wrong password when deleting (desktop)

![Delete account dialog showing Password is incorrect, with both boxes checked](screenshots/05-settings-06-delete-wrong-password.png)

The same dialog after a wrong password (masked) was entered and DELETE ACCOUNT pressed. The
message "Password is incorrect" appears under the two checked boxes, and the account is kept.
Cancel was pressed after this picture.

### Language that cannot be saved (desktop)

![Settings dialog over a page in French, with the language set to FR and the message Validation failed](screenshots/05-settings-07-language-not-saved.png)

Known issue: Français was picked in Settings and SAVE pressed. The page behind switched to French
as soon as French was picked ("Détecteur d'émotions", "ANALYSER", "MÉLANGE PRINCIPAL"), while the
dialog itself stays in English. The LANGUAGE box shows FR, and the dialog shows "Validation
failed": the account can store only English, Spanish or Portuguese, so nothing was saved. The
result behind the dialog still reads Joy and Very happy in English.

## Languages

The interface languages. These pictures are taken as a visitor who is not signed in.

### Language menu (desktop)

![Language menu listing twelve interface languages](screenshots/06-language-01-menu.png)

The gear button opens a LANGUAGE box (a globe and EN) with a list of 12 languages: English,
Español, Português, Français, Deutsch, Italiano, Japanese (日本語), Korean (한국어), Chinese (中文),
Arabic (العربية), Hindi (हिन्दी) and Russian (Русский), each with its two-letter code.

### Spanish interface (desktop)

![Spanish interface with an analysis of a Spanish text: Ira 72.8 percent, Frustrado](screenshots/06-language-02-spanish.png)

The interface switched to Spanish: "Detector de emociones", "Iniciar sesión", "Texto",
"ANALIZAR", "MEZCLA PRINCIPAL", "ANÁLISIS" and "RESULTADOS". The text "Estoy muy enojada porque
cancelaron mi vuelo otra vez y nadie nos dio explicaciones." ("I am very angry because they
cancelled my flight again and nobody gave us an explanation."), 14/250 palabras. Core mixture:
Ira (anger) 72.8%, Tristeza (sadness) 15.1%, Asco (disgust) 12.1%. Scores: Ira 2.829, Tristeza
0.586, Asco 0.471. Principal Ira; Emoción actual Frustrado. Known issue: the status line
("Analysis complete") and the Help button stay in English.

### Portuguese interface from the browser language (desktop)

![Portuguese interface with an analysis showing Medo and Preocupado](screenshots/06-language-03-portuguese.png)

A Brazilian Portuguese browser opens the page in Portuguese without choosing anything:
"Detector de emoções", "Entrar", "ANALISAR". The text "Tenho medo de apresentar meu projeto
amanhã na frente de toda a equipe." ("I am afraid of presenting my project tomorrow in front of
the whole team."), 13/250 palavras. Medo (fear) 100.0% with a score of 2.200; Principal Medo;
Emoção atual Preocupado (worried). The status line and the Help button stay in English.

### Arabic interface, right to left (desktop)

![Arabic interface with the whole layout mirrored from right to left](screenshots/06-language-04-arabic-rtl.png)

The interface in Arabic. The whole layout is mirrored: the logo and name are on the right, the
Log in button (تسجيل الدخول), gear and help button on the left. The heading reads كاشف المشاعر
("Emotion detector"). The Text panel is on the right and the Analysis and Results panels are on
the left, with the emotion names in Arabic. Nothing has been analyzed.

### French interface: analysis fails (desktop)

![French interface showing Validation failed after analyzing a French sentence](screenshots/06-language-05-french-error.png)

The interface in French ("Détecteur d'émotions", "Connexion", "ANALYSER"). The text "Je suis
très heureuse aujourd'hui." ("I am very happy today."), 5/250 mots. Known issue: ANALYZE gives a
red outline and "Validation failed", and every result stays at zero, because the server only
accepts English, Spanish or Portuguese as the interface language for an analysis.

### Untranslated dialog (desktop)

![Spanish interface with the Log in dialog still in English](screenshots/06-language-06-partial-translation.png)

The Spanish interface from "Spanish interface" with the Log in dialog open. Known issue: the
dialog is entirely in English ("Log in", "Email or username", "Create account", "Forgot
password", "Cancel", "LOG IN"). Only the header, the analyzer and its results, the footer, the
About and crisis dialogs, the maintenance page and a few journal items (the "New journal entry"
dialog, Pin and Unpin, and the default entry title) are translated.

## Feedback

Telling the app that an analysis was wrong. Feedback is stored without any link to an account.

### Help button after a result (desktop)

![Mixed result with the Help button between Analyze and the emoji](screenshots/07-feedback-01-help-button.png)

The mixed result (Sadness 54.3%, Joy 36.3%, Passion 9.4%, "Bittersweet, sad but hopeful"). The
Help button next to ANALYZE is how a visitor reports an inaccurate analysis. Same picture as
"Mixed feelings" in the Analyzer group.

### Feedback dialog (desktop)

![Feedback dialog titled Do not feel this analysis is accurate?, with the text, the analysis and an empty feedback box](screenshots/07-feedback-02-modal.png)

Help opens "Do not feel this analysis is accurate?" (taken with a taller window so the whole
dialog fits). It notes "Your feedback is completely anonymous and helps improve our emotion
detection accuracy." and shows the Entry text, an Analysis rating (Sadness 27.0%, Joy 18.0%,
Passion 4.7%; Dominant: Sadness; Current: Sadness), a required Feedback box with the placeholder
"Please describe why you feel the analysis was inaccurate...", and Cancel and SUBMIT. Known
issue: these percentages differ from the main page's (Sadness 54.3%), and Current shows Sadness
rather than "Bittersweet, sad but hopeful".

### Feedback is required (desktop)

![Feedback dialog showing Feedback is required](screenshots/07-feedback-03-required.png)

SUBMIT pressed with an empty box. The message "Feedback is required." appears under it (taller
window).

### Feedback typed (desktop)

![Feedback dialog with a typed explanation](screenshots/07-feedback-04-filled.png)

The box now reads "Mostly right, but I felt more excited than sad about the move." The earlier
"Feedback is required." line is still shown until the form is sent (taller window).

### Feedback sent (desktop)

![Main page with the status Feedback submitted. Thank you!](screenshots/07-feedback-05-submitted.png)

After SUBMIT the dialog closes and the status line next to the emoji reads "Feedback submitted.
Thank you!" The result itself is unchanged.

### Feedback while signed in (desktop)

![Feedback dialog for the thesis text opened by a signed-in user](screenshots/07-feedback-06-signed-in-help.png)

Emma pressed the "?" button after the thesis result (taller window). The Analysis rating shows
Joy 62.2%, Surprise 10.8%, Passion 5.4%, Sadness 4.0%; Dominant: Joy; Current: Joy. The Feedback
box is empty. It was cancelled without sending.

## Site states

Notices, maintenance and addresses that do not exist.

### Notice banner (desktop)

![Home page with a notice banner under the heading](screenshots/08-site-01-notice-banner.png)

A notice set by the admin appears under the heading in a box with a blue bar: "New: pin your
favorite journal entries to keep them at the top of your list." Only one notice is shown at a
time. Same picture as "Unknown page address".

### Notice banner (phone)

<img src="screenshots/08-site-02-notice-banner-mobile.png" alt="Home page on a phone with the notice banner under the heading" width="390">

The same notice on a phone, wrapped onto two lines between the heading and the Text box.

### Maintenance page (desktop)

![Maintenance page saying In tuned is temporarily offline](screenshots/08-site-03-maintenance.png)

With maintenance mode on, visitors see only a card in the middle of the page: the logo, "In
tuned", the heading "In tuned is temporarily offline", the admin's message "In tuned is getting
a few upgrades. Please check back in an hour." and "Thank you for your patience while we finish
a few upgrades." Only the page is hidden; the API kept answering during maintenance.

### Maintenance page (phone)

<img src="screenshots/08-site-04-maintenance-mobile.png" alt="Maintenance page on a phone saying In tuned is temporarily offline" width="390">

The same maintenance card on a phone, with the heading and message wrapped to fit.

### Unknown page address (desktop)

![The normal home page shown for an address that does not exist](screenshots/08-site-05-unknown-path.png)

The address /this-page-does-not-exist shows the normal home page, notice banner included. The
app has no "page not found" page. Same picture as "Notice banner" (desktop).

### Unknown API address (desktop)

![Browser showing a JSON error with code RES_001 and message Resource not found](screenshots/08-site-06-api-not-found.png)

The address /api/this-does-not-exist in the browser's plain JSON view (with a "Pretty-print"
checkbox at the top). The body is an error with code "RES_001", message "Resource not found"
and "ok": false. The same body is saved in [docs/api-samples/api-not-found.json](api-samples/api-not-found.json).

### Missing file (desktop)

![Browser showing a JSON error with code RES_001 and message File not found](screenshots/08-site-07-missing-file.png)

The address /images/missing-file.png gives the same kind of JSON error, with code "RES_001" and
message "File not found". Saved in [docs/api-samples/file-not-found.json](api-samples/file-not-found.json).

## Admin

The admin page at /admin. The first twelve pictures use the app that was deployed. Its admin
page was written for the original server's responses, so with the deployed app several lists
stay empty (known issue). The last three pictures use the original single-file server, where the
same page shows its lists filled. In every picture the greeting reads "Welcome, Admin".

### Admin sign-in (desktop)

![Admin sign-in card with empty Username and Password fields](screenshots/09-admin-01-login.png)

The "Administrative access" card with empty Username and Password fields and a LOGIN button.
Same picture as "Live admin sign-in".

### Wrong admin password (desktop)

![Admin sign-in card showing Not authorized](screenshots/09-admin-02-login-error.png)

Username admin with a wrong password (masked). The message "Not authorized" appears in red above
LOGIN.

### Loading screen (desktop)

![Card saying Welcome, Admin. Loading admin tools.](screenshots/09-admin-03-loading.png)

After signing in, a card reading "Welcome, Admin. Loading admin tools." shows for about three
seconds before the dashboard.

### Dashboard (desktop)

![Admin dashboard with Developer updates, Notices, Lexicons, Feedback and Admin notes panels](screenshots/09-admin-04-dashboard.png)

The whole dashboard (taller than the window). "Welcome, Admin" and a Logout button at the top,
then five panels.

- Developer updates: "Control the maintenance banner and site availability message.", the
  switch label "Site is currently down due to maintenance" with the status "Online", a
  Maintenance message box with the default text "Site is currently down due to maintenance. We
  will be back shortly.", and the note "Turning maintenance on requires the developer password.
  Turning it off does not."
- Notices: a New notice text box, a checked "Set as active notice" box, ADD NOTICE, "No notices
  yet." and "Only one notice is active at a time. Older notices are kept for reference."
- Lexicons: a Language selector (English), a file chooser, UPLOAD LEXICON and "No lexicon files
  uploaded yet."
- Feedback: "Total feedback entries: 0", View Feedback and DOWNLOAD, with the note "After
  downloading, the feedback document will be deleted to keep the database clean."
- Admin notes: "This panel is reserved for future tools and metrics." and "Logged in as Admin."

Known issue: four feedback entries existed, but the count shows 0. The maintenance on/off switch
has no colours in the page's styles, so it is invisible; only the "Online" or "Offline" text
shows its state.

### Turning maintenance on (desktop)

![Enable maintenance dialog asking for the developer password](screenshots/09-admin-05-maintenance-password.png)

The maintenance message was changed to "In tuned is getting a few upgrades. Please check back in
an hour." and the switch pressed. An "Enable maintenance" dialog says "Enter the developer
password to turn on maintenance mode." with an empty Developer password field, Cancel and
CONFIRM.

### Wrong developer password (desktop)

![Enable maintenance dialog showing the text object Object in square brackets instead of an error message](screenshots/09-admin-06-maintenance-password-error.png)

A wrong developer password (masked) was entered. Known issue: instead of an error message, the
dialog shows "[object Object]".

### Maintenance on (desktop)

![Admin dashboard with the maintenance status Offline](screenshots/09-admin-07-maintenance-on.png)

With the right developer password, maintenance is on: the status under the switch label now
reads "Offline" and the message box keeps the new message. What visitors saw is in "Maintenance
page" under Site states.

### Adding a notice (desktop)

![Notices panel with a notice typed in and the list still empty](screenshots/09-admin-08-notice-form.png)

Maintenance is off again. The notice "New: pin your favorite journal entries to keep them at the
top of your list." is typed, "Set as active notice" is checked, and ADD NOTICE is ready. Known
issue: the list still says "No notices yet." although another notice had already been added, and
the maintenance message box is back to the default text.

### Uploading a lexicon file (desktop, panel close-up)

![Lexicons panel with the file demo-lexicon-en.json chosen for English](screenshots/09-admin-09-lexicon-upload.png)

A close-up of the Lexicons panel. Its text says "Upload or remove lexicon files for English,
Spanish, and Portuguese. These files are available to the detector as dictionaries and data
sets." Language English, the file demo-lexicon-en.json chosen, UPLOAD LEXICON, "No lexicon files
uploaded yet." and "Large lexicons are stored in Postgres. The detector can load the newest file
for each language during analysis." In fact the detector never reads uploaded files; they are
only stored.

### After the upload (desktop, panel close-up)

![Lexicons panel after the upload, still saying No lexicon files uploaded yet](screenshots/09-admin-10-lexicon-after-upload.png)

The same panel after UPLOAD LEXICON. The server accepted the file (HTTP 201) and the file
chooser was reset. Known issue: the list still says "No lexicon files uploaded yet."

### Feedback viewer (desktop)

![Feedback Document dialog saying No feedback entries yet](screenshots/09-admin-11-feedback-viewer-empty.png)

View Feedback opens a "Feedback Document" dialog with a Close button and a DOWNLOAD DOCUMENT
button. Known issue: it says "No feedback entries yet." although four existed. Downloading the
document deletes all stored feedback, so it was never pressed.

### Page reloaded during maintenance (desktop)

![Admin dashboard after a reload showing Online and the default message while maintenance was on](screenshots/09-admin-12-reload-state.png)

A fresh admin page opened while maintenance was on. Known issue: it shows the status "Online" and
the default message, so the page misreports the real state. Maintenance was turned off after this
picture.

### Original server: dashboard (desktop)

![Admin dashboard from the original server with two notices, one lexicon file and four feedback entries](screenshots/09-admin-13-legacy-dashboard.png)

The same admin page served by the original single-file server, `server.py` (whole page, taller
than the window). This is how the page was designed to look. Developer updates: status "Online"
with the saved message "In tuned is getting a few upgrades. Please check back in an hour."
Notices lists "New: pin your favorite journal entries to keep them at the top of your list."
(12/18/2026, 5:39:19 PM, marked ACTIVE, with a Deactivate button) and "In tuned will be offline
for scheduled upgrades on Saturday from 9 to 10 PM Eastern." (12/18/2026, 5:39:18 PM, marked
INACTIVE, with an Activate button). Lexicons lists demo-lexicon-en.json (EN, 12/18/2026, 5:39:22
PM) with a Delete button. Feedback shows "Total feedback entries: 4".

### Original server: feedback document (desktop)

![Feedback Document from the original server showing the first two of four feedback entries](screenshots/09-admin-14-legacy-feedback-document.png)

View Feedback on the original server. Entry #1 (12/18/2026, 5:39:02 PM): ENTRY TEXT "Estoy muy
enojada porque cancelaron mi vuelo otra vez y nadie nos dio explicaciones."; ANALYSIS "Dominant:
Ira | Current: Ira" with Anger 25.6%, Disgust 4.3% and Sadness 5.3%; USER FEEDBACK "Más que
frustrada, estaba cansada." ("More than frustrated, I was tired."). Entry #2 begins below with
the text "The table is next to the window." and "Dominant: neutral | Current: neutral". The
dialog has Close and DOWNLOAD DOCUMENT buttons.

### Original server: notices (desktop, panel close-up)

![Notices panel from the original server with one active and one inactive notice](screenshots/09-admin-15-legacy-notices.png)

A close-up of the Notices panel on the original server. The pin notice is marked ACTIVE with a
Deactivate button, and the Saturday upgrades notice is marked INACTIVE with an Activate button,
each with its date and time.

## Messages without a picture

A few small states were not photographed. They are listed here so the record is complete.

- Log in with an empty field: "Email or username and password are required."
- Create account with an empty field: "All fields are required."
- Forgot password with an empty field: "All fields are required." If the two new passwords
  differ: "Passwords do not match."
- Delete account done: the dialog closes and the header goes back to the signed-out buttons
  (help, gear and Log in), as in "Signed out". No message is shown.
- Network failure during an analysis, in Chrome: the status line shows "Connection issue.
  Retrying (1/2)...", then "(2/2)", and finally the browser's own message, "Failed to fetch", in
  red. Other browsers word that message differently, and then the page does not retry. When the
  network comes back, the status line shows "Connection restored".
- "Too many words (n/250). Please shorten your text." exists in the code but is hard to reach,
  because typing stops at 250 words (see "Word limit reached").
- With rate limiting on, as in production, the server answers "Too many requests. Please try
  again later." after 50 requests in an hour from one address to one route.
- Admin page: ADD NOTICE with an empty box shows "Notice text is required."; UPLOAD LEXICON
  without a file shows "Language and file are required."; CONFIRM with an empty developer
  password shows "Developer password is required."; Logout returns to the sign-in card shown in
  "Admin sign-in".
- Admin page, original server only: a lexicon file's Delete button first asks "Delete this
  lexicon file?" in a browser confirmation box. With the deployed app the list stays empty, so
  the button never appears.
- Admin page: DOWNLOAD and DOWNLOAD DOCUMENT were never pressed, because downloading deletes all
  stored feedback (known issue 5 in the README).
