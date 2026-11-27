"""Publish standalone HTML mockups from drafts/ as unlisted pages.

Each drafts/<slug>.html is copied verbatim to build/<slug>/index.html,
giving it a clean URL. These pages are self-contained (own <head>, CSS, JS)
and bypass the markdown/pandoc pipeline entirely. They are never added to
the homepage, RSS feed, sitemap, or llms.txt, so they're reachable only by
direct link (unlisted).
"""

from pathlib import Path


def build_drafts(output_dir):
    drafts_dir = Path('drafts')
    if not drafts_dir.exists():
        return

    count = 0
    for html_file in drafts_dir.glob('*.html'):
        slug = html_file.stem
        out_dir = output_dir / slug
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / 'index.html').write_bytes(html_file.read_bytes())
        count += 1

    if count:
        print(f"✓ Published {count} unlisted draft(s) from drafts/")
