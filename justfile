# list available recipes
default:
    @just --list

# serve the static site locally
serve port="8790":
    cd public && python3 -m http.server {{port}}

# deploy the site branch to Cloudflare Pages
deploy:
    with-cred CLOUDFLARE_API_TOKEN -- wrangler pages deploy public --project-name=herdr-qq2006 --branch=site

# print the live Pages URL
url:
    @echo "https://herdr-qq2006.pages.dev/"
