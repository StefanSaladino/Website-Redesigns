# Norcol Custom Exteriors · N03.3

An independent homepage study by Boomer Automation. The original N03 opening leads to an illustrated product guide and project planner. This is a sales demo, unaffiliated with Norcol.

## Preview

Open `index.html` in a modern browser. No build step, server, environment variables or package installation are required. Keep this directory intact when copying it to a different computer.

For local HTTP testing, run the following from the repository root and visit [the homepage](http://127.0.0.1:8080/norcol/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

## Walkthrough

1. Advance the four featured photographs with the arrow controls or swipe. Select the product name for details.
2. Use Explore products to reach the interactive cottage. Choose a label or a red marker to see the product photograph or fabrication diagram and add it to your project.
3. Select Browse by name to switch to the product list. All seven products are available in both views. Add a second product or reopen a product to remove it.
4. Open the quote preview, choose a service and enter sample notes. Preview and edit the request. Selections stay in memory until refresh.
5. Review the showroom story, design resources and contact section. Phone, email, directions, brochures and manufacturer links are real external destinations.

## Scope

- The homepage uses local fonts and WebP images. No analytics, tracking scripts, API, file storage or delivery endpoint is configured.
- The quote flow demonstrates selection and review only. It does not accept uploads, capture contact details, generate prices or send leads. Use fictional notes.
- The planner remains a preview for N04. Product and supporting page builds are separate milestones.
- Before a client launch, confirm image use, attribution, supplier destinations, catalogue details and current service availability. Keep the preview out of search indexes.

## Source material

The cottage is an original SVG illustration of a generic home. The logo, photos, fabrication diagram and testimonial excerpt come from [Norcol](https://www.norcol.ca/), its [catalogue](https://www.norcol.ca/products), [siding](https://www.norcol.ca/siding-wall-applications) and [fabrication](https://www.norcol.ca/custom-fabricating-1) pages. Manufacturer links follow its [design tools](https://www.norcol.ca/design-your-home). The imagery illustrates products and does not establish who completed each installation.

Inter, Manrope, Newsreader and IBM Plex Mono are self-hosted Latin subsets from Fontsource. Their licence files are in `assets/fonts/`.
