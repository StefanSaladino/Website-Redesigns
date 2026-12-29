# Norcol Custom Exteriors · N04

This is an independent sales prototype by Boomer Automation. The site covers the 16 destinations in [Norcol’s page sitemap](https://www.norcol.ca/pages-sitemap.xml). It uses static HTML, CSS, JavaScript and local assets. No deployment, credentials or build process are required.

## Review the project

Open `index.html` in a browser. For the most consistent session storage behaviour, serve the repository root locally and visit [the homepage](http://127.0.0.1:8080/norcol/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

1. Scroll down from the photograph. The home header turns opaque beyond 48 pixels and returns to transparent near the top. Interior pages use the opaque header throughout.
2. Choose Windows on the illustrated house and add it to the project. Use the catalogue or the Products menu to compare other categories.
3. In the Design centre, choose siding, gables and a door. Add the colours to the quote to include siding and doors. Confirm the window selection is still present.
4. Choose materials only or installation, add sample notes, review the request and print it. The printed copy includes the cottage when colours are attached.
5. On Contact, test the message and review previews with sample details. Neither is submitted.

## Page map

| Source | Local destination |
| --- | --- |
| Home | index.html |
| About | about.html |
| Products | products.html |
| Siding and wall applications | siding-wall-applications.html |
| Windows | windows.html |
| Doors | doors.html |
| Soffit and fascia | soffit-fascia.html |
| Eavestrough | eavestrough.html |
| Railings | railings.html |
| Custom fabricating | custom-fabricating-1.html |
| Awnings | awnings.html |
| Enclosures | enclosures-1.html |
| Miscellaneous products | copy-of-products.html |
| Design your home | design-your-home.html |
| Brochures (copy-of-design-your-home) | brochures.html |
| Contact and review | contact.html |

## Implementation

- Each page includes its own navigation and footer and uses the shared `home.js` and `styles.css`. Keep the header, footer, catalogue links and quote options in sync when adding a page.
- The drawing in `assets/images/cottage.svg` is an original illustration. The Design centre embeds a version with editable fill colours. If the drawing changes, update the Design centre and verify the seven marker positions on the homepage.
- Choices, colour names and the corresponding drawing stay in the browser tab’s session storage. Restricted browsers may only keep choices in memory. Contact details, notes and review text are never written to storage by this code. No tracking, automatic external resources or submission endpoints are configured.
- Phone and email links open the visitor’s apps. Brochures and supplier designers are optional existing links and need an internet connection. No third-party websites were recreated.
- Photos, the logo, the technical diagram, the testimonial excerpt and product information come from [Norcol](https://www.norcol.ca/). Norcol’s product page credits the plan photograph to Sven Mieke. Manrope, Inter, Newsreader and IBM Plex Mono are self-hosted under the licences in `assets/fonts/`.

## Before client launch

Confirm usage rights, product ranges, service area, warranties and supplier links with Norcol. In particular, awnings, enclosures and miscellaneous products were listed in the sitemap outside the primary navigation. The colour options are illustrative. Review actual samples before ordering. Connect and test approved contact, review and quote delivery, form security and privacy information, then configure production URLs and redirects and review the noindex directive.
