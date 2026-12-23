# Common senders by genre

They apply to almost everyone and are sorted without asking, but only if they actually appear in the mailbox. The domains are examples (several are country-specific: use the owner's country versions). Before using them in a query, check with search (or with `analyze()`) which domains each sender really writes from, because companies often use more than one.

A sender that is not in the table but clearly belongs to a genre (another bank, another online shop, a hospital, a courier) goes into the same label or rule: recognize it from its domain and from what you know about the company, and say what it is in the plan. Ask the owner only about the ones you cannot tell.

| Genre | Sender | Typical domains |
|---|---|---|
| Shopping | Amazon | amazon.com, amazon.it, amazon.de, ... (exclude business.amazon.*: it is advertising) |
| Shopping | eBay | ebay.com, ebay.it, ... |
| Shopping | Zalando, Vinted, AliExpress, Temu, Shein | zalando.com, vinted.com, aliexpress.com, temu.com, shein.com (plus country versions) |
| Finance | PayPal | paypal.com, paypal.it, ... (exclude news.paypal.com if it is a newsletter) |
| Finance | Payment apps | satispay.com, revolut.com, n26.com, wise.com, ... |
| Finance | Postal and national services | poste.it, posteitaliane.it, ... (depends on the country) |
| Finance | Banks | the bank's domains: intesasanpaolo.com, unicredit.it, fineco.it, finecobank.com, hype.it, ... |
| Finance | Insurance | the company's domains: often both the national one and .com |
| Work (alerts) | LinkedIn job alerts | jobalerts-noreply@linkedin.com, jobs-noreply@linkedin.com, jobs-listings@linkedin.com |
| Work (alerts) | Indeed, InfoJobs, Glassdoor | indeed.com, infojobs.it, glassdoor.com |
| Travel | Trains | trenitalia.it, italotreno.it, thetrainline.com, ... |
| Travel | Flights | ryanair.com, ryanairemail.com, easyjet.com, ita-airways.com, wizzair.com, ... |
| Travel | Buses | flixbus.com, flixbus.it, ... |
| Travel | Accommodation | booking.com, airbnb.com, airbnb.it, ... |
| Travel | Rides | uber.com, freenow.com, bolt.eu, ... (Uber Eats receipts come from uber.com too: `subject:"Uber Eats"` goes to Shopping) |
| Shopping | Food delivery | deliveroo.it, glovoapp.com, justeat.it, ... and Uber Eats |
| Accounts and services | Google | accounts.google.com, google.com, payments.google.com |
| Accounts and services | Apple, Microsoft, Samsung | apple.com, id.apple.com, microsoft.com, accountprotection.microsoft.com, samsung.com, samsung-mail.com |
| Accounts and services | Streaming and subscriptions | spotify.com, netflix.com, primevideo.com, disneyplus.com, ... |
| Accounts and services | Phone and internet | vodafone.it, windtre.it, iliad.it, fastweb.it, ... (tim.it is also a personal mail provider: use the company's sending addresses, not the whole domain) |
| Accounts and services | Electricity and gas | enel.it, eniplenitude.com, a2a.eu, hera.it, edison.it, ... |
| Health | Hospitals, clinics, labs | grupposandonato.it, humanitas.it, synlab.it, cdi.it, ... and the regional health service |
| Public offices | Pensions, tax, local government | inps.it, agenziaentrate.gov.it, pagopa.gov.it, regione.lombardia.it, comune.milano.it, ... (depends on the country) |
| Disposable (shipping) | Couriers and parcel lockers | brt.it, inpost.it, gls-italy.com, sda.it, dhl.com, ups.com, fedex.com, ... |
| Disposable (file transfers) | WeTransfer and similar | wetransfer.com, ... |
| Social (to delete) | Facebook | facebookmail.com (notification@, friendupdates@, friendsuggestion@, pageupdates@) |
| Social (to delete) | LinkedIn | messages-noreply@linkedin.com, invitations@linkedin.com, notifications-noreply@linkedin.com |
| Social (to delete) | Instagram, TikTok, X | mail.instagram.com, tiktok.com, x.com |
| Never important | Shops and services | amazon.*, ebay.*, netflix.com, spotify.com, primevideo.com, github.com, accounts.google.com |

## Personal choices (always ask)

- the addresses of the people for Family (all of them: personal, work, old addresses);
- the newsletters to keep, written down by **name** and then translated into all their domains;
- sub-labels and labels for specific activities;
- for each one: which addresses go into it and which actions the filter must take;
- local or niche senders (sports clubs, schools, professionals, local businesses).
