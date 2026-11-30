from ipaddress import ip_address
from urllib.parse import urlsplit


def extract_features(url):
    url = url.strip()

    try:
        parsed = urlsplit(url)
        hostname = parsed.hostname or ""

        if (
            parsed.scheme in {"http", "https"}
            and hostname
            and parsed.path == "/"
            and not parsed.query
            and not parsed.fragment
            and url.endswith("/")
        ):
            url = url[:-1]
    except ValueError:
        hostname = ""

    try:
        ip_address(hostname)
        hostname_is_ip = 1
    except ValueError:
        hostname_is_ip = 0

    return {
        "url_length": len(url),
        "uses_https": int(url.lower().startswith("https://")),
        "hostname_length": len(hostname),
        "hostname_is_ip": hostname_is_ip,
        "contains_at": int("@" in url),
    }