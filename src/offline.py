from pathlib import Path
import base64,json,re
dist=Path('dist')
def url(name):
    kind='font/woff2' if name.endswith('woff2') else 'image/webp' if name.endswith('webp') else 'application/octet-stream'
    return 'data:'+kind+';base64,'+base64.b64encode((dist/name).read_bytes()).decode()
html=(dist/'index.html').read_text()
css=re.sub(r'url\((.*?)\)',lambda match:'url('+url(match[1])+')',(dist/'race.css').read_text())
html=re.sub(r'<link rel="preload".*?race.css">',lambda m:'<style>'+css+'</style>',html)
data={p.relative_to(dist).as_posix():url(p.relative_to(dist).as_posix()) for p in dist.rglob('*') if p.suffix in ('.mesh','.wasm','.webp') and p.name!='apex.webp'}
def script(m):
    code=(dist/m[1]).read_text()
    code=code.replace("i.src=file+'.webp'","i.src=localAssets[file+'.webp']").replace("steeringWheel.src='wheel.webp'","steeringWheel.src=localAssets['wheel.webp']")
    code=code.replace('const r=await fetch(file);if(!r.ok)throw Error(file);return r.arrayBuffer()',"""return Uint8Array.from(atob(localAssets[file].split(',')[1]),ch=>ch.charCodeAt(0)).buffer""")
    assert 'fetch(' not in code
    return '<script>'+code+'</script>\n'
html=re.sub(r'<script defer src="([^"?]+)\?v=\d+"></script>',script,html)
html=html.replace('<a id="backup" href="rescue.html">Play backup version</a>', '')
assert '<script defer' not in html and 'localAssets[' in html
html=html.replace('<script>','<script>const localAssets='+json.dumps(data)+'</script>\n<script>',1)
Path('PLAY.html').write_text(html)
