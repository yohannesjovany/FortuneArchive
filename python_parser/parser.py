"""
parser.py
---------
Parses local Addis Fortune HTML files and extracts:
  - title, author, content, images, source_file, category
Returns a list of dicts ready for DB insertion.
"""

import os
import re
from bs4 import BeautifulSoup

# ---------------------------------------------------------------------------
# Category detection
# ---------------------------------------------------------------------------
CATEGORY_RULES = [
    ("Interview",    re.compile(r"interview", re.I)),
    ("Opinion",      re.compile(r"\bopinion\b", re.I)),
    ("Commentary",   re.compile(r"\bcomment", re.I)),
    ("Business",     re.compile(r"\bbusiness\b", re.I)),
    ("Classifieds",  re.compile(r"\bclassified", re.I)),
    ("Restaurant",   re.compile(r"\brestaurant", re.I)),
    ("Cartoons",     re.compile(r"\bcartoon|\bcomic", re.I)),
    ("News in Brief",re.compile(r"\bnewsinbrief|\bnews.?in.?brief|\bnewsbrief", re.I)),
    ("News",         re.compile(r"\bnews\b", re.I)),
    ("Economic",     re.compile(r"\beconomi", re.I)),
    ("Life & Culture",re.compile(r"\blife.?matter|\blifematters", re.I)),
    ("Viewpoint",    re.compile(r"\bviewpoint|\bview.?from|\bperspective", re.I)),
]


def detect_category(filename: str, title: str) -> str:
    """Return best-matching category based on filename then title."""
    name = os.path.basename(filename).lower()
    combined = name + " " + (title or "").lower()
    for cat, pattern in CATEGORY_RULES:
        if pattern.search(combined):
            return cat
    return "General"


# ---------------------------------------------------------------------------
# Title extraction
# ---------------------------------------------------------------------------
def extract_title(soup: BeautifulSoup, filename: str) -> str:
    """Extract title: prefer <title> tag, fall back to filename stem."""
    if soup.title and soup.title.string:
        raw = soup.title.string.strip()
        # Strip common site prefix like "Addis Fortune-Content Matters:"
        raw = re.sub(r'^Addis Fortune[-–:][^:]*:\s*', '', raw, flags=re.I)
        raw = re.sub(r'^Addis Fortune\s*[-–]\s*', '', raw, flags=re.I)
        if raw:
            return raw.strip()
    # Fall back to filename without extension
    return os.path.splitext(os.path.basename(filename))[0]


# ---------------------------------------------------------------------------
# Author extraction
# ---------------------------------------------------------------------------
def extract_author(soup: BeautifulSoup) -> str:
    """
    Look for bold/font tags whose text starts with 'By' followed by an
    author name (possibly concatenated like 'ByJOHN DOE').
    """
    candidates = soup.find_all(['b', 'strong', 'font', 'p', 'span'])
    for tag in candidates:
        txt = tag.get_text(strip=True)
        # Pattern: "ByFIRST LAST" or "By FIRST LAST" or "BY FIRST LAST"
        m = re.match(r'^By\s*([A-Z][A-Za-z\-\']+(?:\s+[A-Z][A-Za-z\-\']+)+)', txt, re.I)
        if m:
            return m.group(1).strip().title()
    # Second pass: look at plain text lines
    for line in soup.get_text().splitlines():
        line = line.strip()
        m = re.match(r'^By\s+([A-Z][A-Za-z\-\']+(?:\s+[A-Z][A-Za-z\-\']+)+)$', line, re.I)
        if m:
            return m.group(1).strip().title()
    return "Unknown"


# ---------------------------------------------------------------------------
# Content extraction
# ---------------------------------------------------------------------------
_NAV_KEYWORDS = re.compile(
    r'inline frames|does not support|MM_swap|javascript|subscribe|advertise'
    r'|contact us|about us|guest book|sign our|fortune forum|contribute',
    re.I
)

_MIN_CONTENT_LEN = 100  # chars; paragraphs shorter than this are likely nav


def extract_content(soup: BeautifulSoup) -> str:
    """
    Extract the main article body as plain text.
    Heuristic: collect <p> and <td> paragraphs whose text is long enough
    and not navigation boilerplate.
    """
    paragraphs = []
    seen = set()

    for tag in soup.find_all(['p', 'td']):
        txt = tag.get_text(separator=' ', strip=True)
        txt = re.sub(r'\s+', ' ', txt)

        if len(txt) < _MIN_CONTENT_LEN:
            continue
        if _NAV_KEYWORDS.search(txt):
            continue
        # De-duplicate
        key = txt[:80]
        if key in seen:
            continue
        seen.add(key)
        paragraphs.append(txt)

    return "\n\n".join(paragraphs) if paragraphs else ""


# ---------------------------------------------------------------------------
# Image extraction
# ---------------------------------------------------------------------------
_NAV_IMG_DIRS = re.compile(r'^images/', re.I)   # top-level nav images
_NAV_EXTENSIONS = re.compile(r'\.(gif)$', re.I)  # gif = almost always nav


def extract_images(soup: BeautifulSoup, source_file: str) -> list[str]:
    """
    Extract src attributes of content images (exclude navigation gifs,
    top-level images/ folder buttons, Flash objects).
    Returns a list of relative or absolute src strings.
    """
    import urllib.parse
    images = []
    seen_srcs = set()

    for img in soup.find_all('img'):
        src = img.get('src', '').strip()
        if not src:
            continue
        
        # Decode URL-encoded paths (e.g. %20 -> space)
        src = urllib.parse.unquote(src)
        
        # Skip external tracking/stat images
        if src.startswith(('http://', 'https://')):
            continue
            
        # Must contain a slash (i.e. is inside a directory, not a root-level layout gif)
        if '/' not in src:
            continue
            
        # Skip top-level nav images
        if src.lower().startswith('images/'):
            continue

        if src in seen_srcs:
            continue
        seen_srcs.add(src)
        images.append(src)

    return images


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------
def parse_html_file(filepath: str) -> dict | None:
    """
    Parse a single HTML file and return a dict with keys:
        title, author, content, images (list), source_file, category
    Returns None if the file cannot be meaningfully parsed.
    """
    try:
        with open(filepath, 'rb') as fh:
            raw = fh.read()
    except OSError as exc:
        print(f"[WARN] Cannot read {filepath}: {exc}")
        return None

    try:
        soup = BeautifulSoup(raw, 'lxml')
    except Exception as exc:
        print(f"[WARN] Failed to parse {filepath}: {exc}")
        return None

    title = extract_title(soup, filepath)
    author = extract_author(soup)
    content = extract_content(soup)
    images = extract_images(soup, filepath)
    category = detect_category(filepath, title)
    source_file = os.path.basename(filepath)

    if not content:
        print(f"[INFO] No extractable content in {source_file}, skipping.")
        return None

    return {
        "title": title,
        "author": author,
        "content": content,
        "images": images,
        "source_file": source_file,
        "category": category,
    }


def parse_directory(directory: str) -> list[dict]:
    """
    Walk a directory, parse every .htm/.html file, and return a list of
    post dicts (files that yield no content are silently skipped).
    """
    results = []
    for entry in sorted(os.listdir(directory)):
        if not (entry.lower().endswith('.htm') or entry.lower().endswith('.html')):
            continue
        full_path = os.path.join(directory, entry)
        post = parse_html_file(full_path)
        if post:
            results.append(post)
    return results
