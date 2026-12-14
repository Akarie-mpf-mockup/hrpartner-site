"""Package the built pages for an offline internal review. Run after npm run build."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
import sys
from tempfile import NamedTemporaryFile

root = Path(__file__).resolve().parents[1] / 'dist'
destination = Path(sys.argv[1])
if destination.suffix != '.zip' or not (root / 'index.html').is_file():
    raise SystemExit('Build first and provide a .zip destination.')
with NamedTemporaryFile(dir=destination.parent, delete=False) as temp:
    with ZipFile(temp, 'w', ZIP_DEFLATED) as archive:
        for file in sorted(root.rglob('*')):
            if not file.is_file():
                continue
            name = file.relative_to(root).as_posix()
            if name in ('site.css','flow.css','flow.js','favicon.svg'):
                archive.write(file, name)
            if file.suffix != '.html':
                continue
            page = file.read_text()
            page = re.sub(r'href="(\.\.?/[^"#]*?/|\.\.?/)(#[^"]*)?"',r'href="\1index.html\2"',page)
            if name == 'index.html':
                page = page.replace('入力内容と試算結果を株式会社robottteに送ります。ご相談への回答に利用します。','社内確認用です。入力内容は送信されません。')
                if '社内確認用です。' not in page:
                    raise ValueError('Missing preview notice')
            archive.writestr(name,page)
with ZipFile(temp.name) as archive:
    assert not archive.testzip()
    assert len([n for n in archive.namelist() if n.endswith('.html')])==7
Path(temp.name).replace(destination)
