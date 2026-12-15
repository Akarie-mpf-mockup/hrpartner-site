"""Fetch only inputs used by scheduled-articles.mjs with objectViewer access."""
import os
from pathlib import Path
import re
from urllib.parse import urlsplit


def download(client, uri, destination):
    source = urlsplit(uri)
    if source.scheme != "gs" or not source.netloc or source.query or source.fragment:
        raise ValueError("Expected a GCS bucket or prefix")
    prefix = source.path.strip("/")
    if prefix:
        prefix += "/"
    destination.mkdir(parents=True, exist_ok=True)
    # Listing blobs by bucket name avoids reading bucket settings.
    for blob in client.list_blobs(source.netloc, prefix=prefix + "seo-"):
        relative = blob.name[len(prefix):]
        if not re.fullmatch(r"seo-[0-9]{3}/(article|metadata)\.md", relative):
            continue
        target = destination / relative
        target.parent.mkdir(exist_ok=True)
        blob.download_to_filename(str(target))


if __name__ == "__main__":
    from google.cloud import storage

    download(storage.Client(), os.environ["DRAFTS_URI"], Path(".private-drafts"))
