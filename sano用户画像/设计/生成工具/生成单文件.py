from pathlib import Path

root = Path(__file__).resolve().parent.parent
source = root / '源文件'
html = (source / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>' + (source / 'styles.css').read_text() + '</style>')
for name in ['premium-host-config.js', 'app.js']:
    html = html.replace(f'<script src="{name}"></script>', '<script>' + (source / name).read_text() + '</script>')
target = root / '用户画像.html'
target.write_text(html)
print(f'{target.name}: {target.stat().st_size:,} bytes')
