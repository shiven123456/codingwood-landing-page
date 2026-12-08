# CodingWood ebook landing page

This repository is a static landing page for the CodingWood ebook. It contains public preview images and does not include the purchasable PDF.

## Render

1. Push the extracted files to a Git repository.
2. In Render, create a **Static Site** from that repository. Use `true` as the build command and `public` as the publish directory. The included `render.yaml` can also be used through a Blueprint.
3. Add the desired domain in Render's **Custom Domains** settings, then use the DNS records Render provides. A subdomain such as `freelance.codingwood.com` avoids replacing the existing main website.

[Render Static Sites](https://render.com/docs/static-sites) · [Render Custom Domains](https://render.com/docs/custom-domains)

## Checkout

The offer and direct SuperProfile purchase links are set in `public/index.html`. If the checkout URL or price changes, update every purchase button. There are no payment keys in this repository.

For local use, run `python3 -m http.server 8000 --directory public`. Before using the page for ads, test checkout and file delivery on a mobile device. 
