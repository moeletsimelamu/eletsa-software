# Eletsa Software website

This folder is the whole website for Eletsa Software. It is a "static" site: plain files that a browser opens directly. There is nothing to install, no build step and no monthly software to pay for. You can open it, edit it in any text editor and put it online almost anywhere.

---

## What is in the folder

| File or folder | What it is |
| --- | --- |
| `index.html` | The home page: packages, software, care, add-ons, how a project runs, about and contact. |
| `privacy.html` | Your privacy notice, copied word for word from `reference/privacy-notice.md`. |
| `404.html` | The "page not found" page that hosts show when someone types a wrong address. |
| `css/styles.css` | All the styling. Colours, fonts and spacing are at the top, then one labelled block per section. |
| `js/site.js` | The only JavaScript: the "Menu" button on phones. The site works without it. |
| `assets/fonts/` | Fraunces, Figtree and Geist Mono, with their licences. They are free to use (SIL Open Font License). Keep the licence files with the fonts. |
| `assets/logo/` | Your logo files. Do not edit these. |
| `assets/eletsa-software-rate-card.pdf` | A copy of `reference/rate-card.pdf` that visitors download from the Websites section. See "The rate card PDF" below. |
| `reference/` | The rate card and privacy notice. The rate card is the only source for prices. Do not edit these from the website side. |
| `scripts/check-prices.mjs` | A safety check you run before publishing (see below). |
| `scripts/swap-contact.mjs` | Changes the email or Instagram handle on every page in one go. |
| `.gitignore` | Tells Git to keep `reference/` out of your public GitHub repository (see "Putting the site online"). Windows may hide files that start with a dot. |

---

## How to look at the site

Double-click `index.html`. It opens in your browser. Click around, and make the window narrow to see how it looks on a phone.

Everything works from your own computer, because the site never loads anything from the internet.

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

It reads the rate card and the three pages. It **fails** if:

- a page shows a rand amount that is not on the rate card,
- a page contains a word that must never appear ("2,250", "VAT", "testimonial", "guarantee", "years of experience", "trusted by", "award"),
- a page links to any web address except your Instagram profile.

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

**The script does not touch the rate card PDF.** It only edits the three HTML pages. The downloadable PDF still shows the old email or handle until you replace it (see the next section).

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

---

## How to change a price

Always in this order:

1. **The rate card first.** Change `reference/rate-card.pdf` (your original) and `reference/rate-card.md` (the text copy the check reads). The website must never be ahead of the rate card.
2. **Then the site.** Open `index.html` in a text editor (Notepad works; the free Visual Studio Code is nicer). Use Find (Ctrl+F) to find the old price, for example `R3,500`, and change it. Some prices appear in more than one place.
3. **Then the downloadable PDF.** Replace `assets/eletsa-software-rate-card.pdf` with the new rate card (see "The rate card PDF" above).
4. **Then run the check.** `node scripts/check-prices.mjs` must say `PASSED`. If you missed a copy of the old price, the check will tell you where it is.

Write prices the way the rate card does: `R3,500`, `from R17,500`.

---

## Putting the site online

### Words you will meet

- **Host (hosting):** a company whose computers keep your files and show them to anyone who visits your address.
- **Static host:** a host for plain files like these. Ideal for this site, often free.
- **Domain:** your own address, such as `eletsa.co.za`. You rent it yearly from a **registrar** (a company that sells domains).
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

### Your own domain, later

You are considering `eletsa.co.za`, or `eletsasoftware.co.za` if that is taken. **Nothing on the site mentions a domain yet, and nothing should until you have bought one and confirmed it.** When you have:

1. In the repository's **Settings → Pages**, enter the domain under "Custom domain". GitHub shows the DNS records to add at your registrar, and turns on HTTPS once they work.
2. Set up the business email on the new domain, then run swap-contact to change the Gmail address on every page, and replace the rate card PDF.
3. Do the domain items on the checklist below (Open Graph tags, robots.txt, sitemap.xml).

One small thing about `404.html`: it links to the styles with short "relative" paths so that it also works when you double-click it. If someone mistypes an address that is several folders deep (like `/a/b/c`), the 404 page may show without its styling. It still works and still links home. You can change this once you know your final address.

---

## BEFORE-LAUNCH CHECKLIST

- [ ] Read the privacy page and ask for anything unclear to be explained. Do not publish it until you understand it.
- [ ] Make sure `reference/` is not in your GitHub repository (your street address is in the privacy notice PDF there).
- [ ] Register as Information Officer with the Information Regulator and prepare a PAIA manual. The website cannot do this for you.
- [ ] When the domain and business email exist: run swap-contact for the email, then add Open Graph tags, robots.txt and sitemap.xml.
  - *Open Graph tags* control the title, text and picture shown when someone shares your link on WhatsApp, Facebook or LinkedIn. They need your full web address, which is why they are not there yet.
  - *robots.txt* is a small file that tells search engines what they may read.
  - *sitemap.xml* is a list of your pages for search engines. It also needs your full address.
- [ ] When the business WhatsApp number exists: uncomment the WhatsApp block and run the check. (It is in `index.html`, in the contact section. The comment explains the four steps, including adding the wa.me link to `ALLOWED_LINKS` in `scripts/check-prices.mjs`, otherwise the check will fail on it.)
- [ ] Check that the Instagram link opens the right profile.
- [ ] Click "Download the rate card (PDF)" and check the PDF matches the prices and contact details on the site.
- [ ] Look at the site on a real phone.
- [ ] Run check-prices, and run Lighthouse.
  - *Lighthouse* is a free test built into Google Chrome. Open the site in Chrome, press F12, choose the "Lighthouse" tab and click "Analyze page load". It scores speed, accessibility, good practice and search basics out of 100. Run it on the live site after publishing too.
- [ ] When the three founding client places are taken, remove the offer (see "Removing the founding client offer" above).

---

## Owner decisions (9 December 2026)

Your answers to the earlier questions, kept here so nobody has to ask again.

1. **Street address:** not on the website. The privacy page shows "South Africa". The PDF notice you give clients still shows your address.
2. **Names:** both are fine. The privacy notice uses your full legal name; the About section uses Moeletsi Melamu.
3. **Information Regulator's phone number:** stays in section 9 of the privacy notice.
4. **Photo and bio:** not yet. The comment in the About section stays; you will add a photo and two sentences later.
5. **Founding client offer:** stays as it is until all three places are taken, then you remove it (see "Removing the founding client offer").
6. **Domain:** not bought yet. You are considering `eletsa.co.za`, or `eletsasoftware.co.za` if that is taken. No domain goes on the site until you confirm it.
7. **WhatsApp:** no business number yet. The block stays commented out.
8. **Reply times:** the contact section promises none for now.
9. **Host:** GitHub Pages.
10. **Rate card PDF:** available to download from the Websites section (see "The rate card PDF").
11. **Testimonials, ratings and reviews:** no section for them. You will ask for one when you have real ones, given with the client's permission.

## Questions for the owner

None open at the moment. If something comes up that is not in this folder, it goes here rather than on the site.
