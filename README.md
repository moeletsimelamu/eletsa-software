# Eletsa Software website

This folder is the whole website for Eletsa Software. It is a "static" site: plain files that a browser opens directly. There is nothing to install, no build step and no monthly software to pay for. You can open it, edit it in any text editor and put it online almost anywhere.

---

## What is in the folder

| File or folder | What it is |
| --- | --- |
| `index.html` | The home page: packages, software, care, add-ons, how a project runs, questions, about and contact. |
| `privacy.html` | Your privacy notice. It started as `reference/privacy-notice.md`; version 2 is in the first person and adds a section about the enquiry form, and version 3 lists the form's optional questions there. |
| `404.html` | The "page not found" page that hosts show when someone types a wrong address. |
| `css/styles.css` | All the styling. Colours, fonts and spacing are at the top, then one labelled block per section. |
| `css/work.css` | Styles for the Work section. Only fetched when there is work to show. |
| `js/site.js` | The phone menu, the sections that open and close, the package row on phones, the "Message me" bar, and the buttons that fill in the form. The site works without it. |
| `js/motion.js` | The movement: the hero blocks, text fading in, the timeline, the ring around the mouse. Delete its `<script>` line on the three pages and everything simply stands still. |
| `js/work.js` | The list of finished client work. Empty for now, so nothing shows (see "Adding finished work"). |
| `js/work-gallery.js` | Draws the Work section and its large view. You should not need to open it. |
| `js/contact.js` | The enquiry form and the WhatsApp button. **Your Web3Forms key and WhatsApp number go at the top of this file** (see "The enquiry form and WhatsApp"). |
| `assets/fonts/` | Fraunces, Figtree and Geist Mono, with their licences. They are free to use (SIL Open Font License). Keep the licence files with the fonts. |
| `assets/logo/` | Your logo files. Do not edit these. |
| `assets/og-image-v2.png` | The picture shown when someone shares a link to the site (1200 × 630 pixels, your logo on espresso, sized to fit WhatsApp's square crop). |
| `assets/og-image.png` | The first share picture. No page uses it any more; it is kept so old shared links still find it. |
| `assets/eletsa-software-rate-card.pdf` | A copy of `reference/rate-card.pdf` that visitors download from the Websites section. See "The rate card PDF" below. |
| `reference/` | The rate card and privacy notice. The rate card is the only source for prices. Do not edit these from the website side. |
| `scripts/check-prices.mjs` | A safety check you run before publishing (see below). |
| `scripts/swap-contact.mjs` | Changes the email or Instagram handle on every page in one go. |
| `robots.txt` | Tells search engines they may read every page, and where the sitemap is. |
| `sitemap.xml` | The list of pages for search engines. Update the `lastmod` dates when a page changes, and add any new page. |
| `CNAME` | Holds `eletsasoftware.co.za`, so GitHub Pages serves the site on your domain. Do not rename or delete it. |
| `.gitignore` | Tells Git to keep `reference/` out of your public GitHub repository (see "Putting the site online"). Windows may hide files that start with a dot. |

---

## How to look at the site

Double-click `index.html`. It opens in your browser. Click around, and make the window narrow to see how it looks on a phone.

Everything works from your own computer, because the site loads nothing from other websites. The one exception is the enquiry form: when someone sends it, it goes to Web3Forms, which emails it to you.

---

## The two scripts

The scripts need **Node.js**, a free program that runs JavaScript on your computer (not just in a browser). You already have it if this works in a terminal:

```powershell
node --version
```

A **terminal** is the window where you type commands (on Windows: PowerShell). Open it in the project folder first. In File Explorer, open the `eletsa-website` folder, click the address bar, type `powershell` and press Enter.

### Check the site

```powershell
node scripts/check-prices.mjs
```

It reads the rate card, the three pages and the scripts in `js/`. It **fails** if:

- a page shows a rand amount that is not on the rate card,
- a page contains a word that must never appear ("2,250", "VAT", "testimonial", "guarantee", "years of experience", "trusted by", "award"),
- a page links to any web address except your Instagram profile and your own domain, `eletsasoftware.co.za` (used in the share-preview tags),
- a script contains any web address except Web3Forms (where the form is sent), `wa.me` (WhatsApp) and the addresses you add to `ALLOWED_SCRIPT_LINKS` for finished work.

It **warns** if a rate card price is missing from the site. At the end it prints `PASSED` or `FAILED` with the file and line number of each problem. Run it every time you change a page.

### Change the email or Instagram handle

```powershell
node scripts/swap-contact.mjs eletsasoftware@gmail.com hello@yourdomain.co.za
```

The first value is what is there now, the second is what you want. The script changes every copy in the three pages and tells you how many it changed.

For a new Instagram handle, run it twice: once for the link, once for the handle people read.

```powershell
node scripts/swap-contact.mjs instagram.com/eletsasoftware/ instagram.com/newhandle/
```

```powershell
node scripts/swap-contact.mjs @eletsasoftware @newhandle
```

Always type the whole thing. Never use just `eletsasoftware`, because that is also part of the email address. Afterwards, run the check and look at the pages.

The form's "could not be sent" message is in `index.html` too, so the script updates it with everything else.

**The script does not touch the rate card PDF.** It only edits the three HTML pages. The downloadable PDF still shows the old email or handle until you replace it (see the next section).

---

## The enquiry form and WhatsApp

Both are switched off until you fill in their settings at the top of `js/contact.js`. Open it in a text editor:

- **Line 17, `WEB3FORMS_ACCESS_KEY`:** replace `PASTE_WEB3FORMS_ACCESS_KEY_HERE` with your access key, keeping the quotes. You get the key free at web3forms.com by entering the email address the enquiries should go to. The key is not a secret: Web3Forms designs it to sit in public web pages. While the placeholder is there, the form stays hidden and visitors see your email and Instagram instead.
- **Line 22, `WHATSAPP_NUMBER`:** put the business WhatsApp number between the quotes when it is live. Digits only, in international format: the country code first (27 for South Africa), then the number without its first 0, with no plus sign and no spaces. While it is empty, no WhatsApp button shows. When it is set, a "Message me on WhatsApp" button appears first in the contact options and opens WhatsApp with the message "Hi Moeletsi, I'd like to talk about a project."

After you add the key, publish the site, then send yourself one test enquiry from the live site and check it arrives. Check your spam folder the first time.

How the form behaves: visitors must fill in their name, email and message (the "What do you need?" choice is optional). If something is missing, a message appears under that field. The page does not reload when they send. They see a thank-you message, or, if sending fails, a message with your email and Instagram so they can reach you another way. The privacy notice (section 11) tells them Web3Forms handles the form.

**The three extra questions:** package, add-ons and timing are optional. Package and add-ons show when "What do you need?" is Website. Timing shows for Website and for Custom software or tool. Questions that are hidden or left empty are not sent. In the enquiry email the answers are labelled Package, Add-ons and Timing, with the add-ons on one line.

- The add-on names are read from the "Add what you need" section of the page. Change a name there and the form follows.
- The package names are typed in the form in `index.html`. If you rename a package, change it there and in the `data-package` of its "Start with…" button.

**Buttons that fill in the form:** every "Start with…" and "Ask about…" button goes to the form, picks the right choice under "What do you need?" and writes a first line in the message, which the visitor can change. The words come from the button itself in `index.html`: `data-need` is the choice (it must match one of the form's options exactly) and `data-line` is the first line. The "Start with…" buttons also have `data-package`, which picks the package. You can also share an address such as `https://eletsasoftware.co.za/?topic=business#contact`, which does the same.

**Spam:** the form includes the hidden "botcheck" box that Web3Forms describes. Web3Forms now calls that method outdated and recommends a captcha instead. If spam becomes a problem, that is the next step.

---

## Adding finished work

The site has a Work section that stays completely hidden until you add the first project: no heading, no menu link, no gap. It is for **real client work only**.

1. Get the client's agreement **in writing** to be shown.
2. Put the picture in `assets/work/`: about 1600 × 1000 pixels for a laptop view, or about 800 × 1700 for a phone view. If you like, add a silent screen recording too (.mp4, 5 to 15 seconds, under about 3 MB).
3. Open `js/work.js`. The top of the file explains every field. Add the project between `[` and `]`:
   - `package` is what the client really bought: `"launch"`, `"business"`, `"signature"`, `"personal"`, `"software"` or `"care"`. It decides which group the project goes in.
   - `clientAgreed: true` says you have the client's agreement. Without it the project never shows.
   - `title`, `line` (one line that says what it is), `image`, `width`, `height` and `alt` (one sentence describing the picture for people who cannot see it).
   - `frame` is `"laptop"` or `"phone"`. `video` and `link` are optional.
4. If you used `link`, add the address to `ALLOWED_SCRIPT_LINKS` in `scripts/check-prices.mjs`.
5. Run the check and open the page.

If a project does not appear, a field is missing or misspelled. Press F12 in Chrome and look under "Console": it names the project that was left out.

What visitors then see: the section sits between "Website care" and "Add-ons", with the projects grouped by package, a "Work" link in the menu and a small "See an example" link on each package that has one. When there is more than one group, buttons at the top show one package at a time. Every project carries the tag "Built for a client". The prices in the section are read from the package cards on the page, so you never type them twice. Custom software and Care have several prices, so those groups show the lowest one as "from".

---

## The rate card PDF

Visitors can download your rate card from the "Download the rate card (PDF)" link at the end of the Websites section. The file they get is `assets/eletsa-software-rate-card.pdf`, which is an exact copy of `reference/rate-card.pdf`.

**Replace it whenever prices or contact details change.** Neither script can read or change a PDF, so the check will still say `PASSED` even if the PDF is out of date. After you update your rate card:

1. Delete `assets/eletsa-software-rate-card.pdf`.
2. Copy the new `reference/rate-card.pdf` into `assets/` and rename the copy to `eletsa-software-rate-card.pdf` (keep the same name, so the link keeps working).
3. Open the site, click the link and check the PDF shows the new prices and contact details.

The PDF is about 880 KB, which is a lot on mobile data. If you make a new one, exporting it at a smaller size helps visitors.

---

## Removing the founding client offer

When all three founding client places are taken:

1. Open `index.html` in a text editor and press Ctrl+F. Search for `Founding client offer`.
2. The first result is a comment that starts with `<!-- Founding client offer`. Delete from that comment down to and including the `</div>` that closes `<div class="offer">`. That is about ten lines. Do not delete the "Download the rate card (PDF)" link just below it.
3. Remove the offer from your rate card too (both `reference/rate-card.pdf` and `reference/rate-card.md`), then replace the downloadable PDF as described above.
4. Run `node scripts/check-prices.mjs` and open the page to check it looks right.

You can leave the `.offer` styles in `css/styles.css`. They do nothing when the block is gone.

**The "Launch price · first three clients" tag** next to Eletsa Personal's R1,950 is separate. When it no longer applies, search `index.html` for `Launch price` and delete the whole `<span class="price-tag">…</span>` and the comment above it, keeping `R1,950 <small>once-off</small>`. Run the check afterwards.

---

## How to change a price

Always in this order:

1. **The rate card first.** Change `reference/rate-card.pdf` (your original) and `reference/rate-card.md` (the text copy the check reads). The website must never be ahead of the rate card.
2. **Then the site.** Open `index.html` in a text editor (Notepad works; the free Visual Studio Code is nicer). Use Find (Ctrl+F) to find the old price, for example `R3,500`, and change it. Some prices appear in more than one place: the package prices, times, revision rounds, payment terms and care prices are repeated in the questions section (search for `Before you`), and those answers must be changed too.
3. **Then the downloadable PDF.** Replace `assets/eletsa-software-rate-card.pdf` with the new rate card (see "The rate card PDF" above).
4. **Then run the check.** `node scripts/check-prices.mjs` must say `PASSED`. If you missed a copy of the old price, the check will tell you where it is.

Write prices the way the rate card does: `R3,500`, `from R17,500`.

---

## Putting the site online

### Words you will meet

- **Host (hosting):** a company whose computers keep your files and show them to anyone who visits your address.
- **Static host:** a host for plain files like these. Ideal for this site, often free.
- **Domain:** your own address, such as `eletsasoftware.co.za`. You rent it yearly from a **registrar** (a company that sells domains).
- **DNS:** the internet's address book. It tells browsers which host's computers your domain points to. When you buy a domain, you add a few DNS records that the host gives you.
- **SSL / HTTPS:** the padlock in the browser. It encrypts the connection. GitHub Pages sets it up for you at no cost.
- **Deploy:** copying your files to the host so the new version goes live.
- **Git / GitHub:** Git keeps a history of every change to your files; GitHub is a website that stores that history online. Some hosts can publish straight from GitHub every time you save a change there.
- **Repository (repo):** a project folder kept in Git or on GitHub.

### Your host: GitHub Pages

You chose GitHub Pages. It is free, and it shows `404.html` automatically when someone visits an address that does not exist. Read GitHub's current terms before you sign up.

In outline:

1. Create a GitHub account and a new repository.
2. Put the site files in it (GitHub's website has an "upload files" button, or you can use Git).
3. In the repository, open **Settings → Pages** and choose to publish from your main branch, root folder.
4. After a minute or two the site is live at an address like `yourname.github.io/repository-name/`. If you name the repository `yourname.github.io`, the address is just `yourname.github.io`.

**On the free plan the repository is public: anyone can read every file in it, not only the web pages.** So be careful what goes in:

- **Leave `reference/` out.** Your privacy notice PDF in that folder shows your street address, which you decided not to put on the website. The folder also holds the adverts and the rate card source. The site does not need any of it. The `.gitignore` file in this folder lists `reference/`, so Git leaves it out automatically. If you upload files through GitHub's website instead, simply do not drag that folder in.
- `scripts/` and `README.md` contain nothing private and can go in. The site does not need them, though.
- The site itself needs `index.html`, `privacy.html`, `404.html`, `css/`, `js/` and `assets/`.

### Your own domain: eletsasoftware.co.za

The site is live at `https://moeletsimelamu.github.io/eletsa-software/` until you connect `eletsasoftware.co.za`. Every link inside the site is relative, so it works at both addresses without changes.

The share-preview tags and the "canonical" links at the top of `index.html` and `privacy.html` already use `https://eletsasoftware.co.za/`. A *canonical link* tells search engines which address is the main one. They start working once the domain is connected. Until then, search engines are pointed at an address that does not open yet, so connect the domain soon.

To connect it:

1. In the repository's **Settings → Pages**, enter `eletsasoftware.co.za` under "Custom domain". GitHub shows the DNS records to add at your registrar, and turns on HTTPS once they work.
2. When the business email on the domain exists, run swap-contact to change the Gmail address on every page, and replace the rate card PDF.
3. robots.txt and sitemap.xml are in the root of the folder. Keep the sitemap's dates up to date when a page changes.

One small thing about `404.html`: a few lines at the top of the page make its styles and links work even when someone mistypes an address that is several folders deep (like `/a/b/c`).

---

## BEFORE-LAUNCH CHECKLIST

- [ ] Read the privacy page and ask for anything unclear to be explained. Do not publish it until you understand it.
- [ ] Make sure `reference/` is not in your GitHub repository (your street address is in the privacy notice PDF there).
- [ ] Register as Information Officer with the Information Regulator and prepare a PAIA manual. The website cannot do this for you.
- [ ] Paste your Web3Forms access key into `js/contact.js` (line 17), publish, and send yourself a test enquiry from the live site.
- [ ] Connect `eletsasoftware.co.za` in GitHub Pages. Then share the link in a WhatsApp chat to yourself and check the preview shows the logo picture.
  - *Open Graph tags* (already added) control the title, text and picture shown when someone shares your link on WhatsApp, Facebook or LinkedIn.
- [ ] When the business email on the domain exists: run swap-contact for the email.
- [x] robots.txt and sitemap.xml added (14–15 December 2026).
  - *robots.txt* is a small file that tells search engines what they may read.
  - *sitemap.xml* is a list of your pages for search engines.
- [ ] Optional: add the site to Google Search Console and submit `https://eletsasoftware.co.za/sitemap.xml` there.
- [ ] When the business WhatsApp number is live: put it in `js/contact.js` (line 22), then check the button opens WhatsApp with the right number.
- [ ] Check that the Instagram link opens the right profile.
- [ ] Click "Download the rate card (PDF)" and check the PDF matches the prices and contact details on the site.
- [ ] Look at the site on a real phone.
- [ ] Run check-prices, and run Lighthouse.
  - *Lighthouse* is a free test built into Google Chrome. Open the site in Chrome, press F12, choose the "Lighthouse" tab and click "Analyze page load". It scores speed, accessibility, good practice and search basics out of 100. Run it on the live site after publishing too.
- [ ] When the three founding client places are taken, remove the offer (see "Removing the founding client offer" above).

---

## Owner decisions

Your answers to the earlier questions, kept here so nobody has to ask again. From 9 December 2026, updated 14 and 31 December 2026.

1. **Street address:** not on the website. The privacy page shows "South Africa". The PDF notice you give clients still shows your address.
2. **Names:** both are fine. The privacy notice uses your full legal name; the About section uses Moeletsi Melamu.
3. **Information Regulator's phone number:** stays in section 9 of the privacy notice.
4. **Photo and bio:** not yet. The comment in the About section stays; you will add a photo and two sentences later.
5. **Founding client offer:** stays as it is until all three places are taken, then you remove it (see "Removing the founding client offer").
6. **Domain:** `eletsasoftware.co.za`. It is used in the share-preview tags and canonical links, and will be connected to GitHub Pages.
7. **WhatsApp:** no business number yet. `WHATSAPP_NUMBER` in `js/contact.js` stays empty, so no button shows.
8. **Reply times:** the contact section promises none for now.
9. **Host:** GitHub Pages.
10. **Rate card PDF:** available to download from the Websites section (see "The rate card PDF").
11. **Testimonials, ratings and reviews:** no section for them. You will ask for one when you have real ones, given with the client's permission.
12. **Enquiry form:** yes, through Web3Forms (free plan), with the privacy notice explaining it. No other outside service.
13. **Voice:** the site speaks in the first person ("I", "me", "my"), because you run Eletsa Software on your own. The rate card PDF still says "we"; update it when you next revise it.
14. **Eletsa Personal:** R1,950 with the tag "Launch price · first three clients".
15. **Privacy notice:** version 3, 31 December 2026.
16. **Work section:** real client work only, grouped by package, and only with the client's agreement. No demonstrations and no projects of your own. Hidden until you add the first one.
17. **Movement:** the page moves gently, and people who switch off animation on their device get short fades only. Prices never animate.

## Questions for the owner

These would help visitors decide, but the answers are not in this folder, so the site says nothing about them yet:

1. **Photo:** do you have a clear photo of yourself for the About section?
2. **Experience:** is there a true sentence you want to add about your background or training?
3. **Reply time:** how quickly will you answer a new enquiry, if you want to promise it?
4. **Service area:** do you work with clients anywhere in South Africa, or only some places? Outside it too?
5. **First project for the Work section:** which one, which package was it built as, what is its live address, and does the client agree in writing to being shown?
