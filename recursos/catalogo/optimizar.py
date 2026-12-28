# Reduce el peso del PDF del catálogo (de ~6.6 MB a <1 MB) para que se descargue rápido por WhatsApp:
# pasa sus imágenes a JPEG de máx. 900 px.  Uso: python recursos/catalogo/optimizar.py ENTRADA.pdf SALIDA.pdf
# Requiere: pip install pikepdf pillow
import pikepdf, io, sys
from pikepdf import PdfImage, Name
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
pdf=pikepdf.open(src)
seen=set()
for page in pdf.pages:
    for name,raw in page.images.items():
        if raw.objgen in seen: continue
        seen.add(raw.objgen)
        im=PdfImage(raw).as_pil_image()
        if im.mode not in ('RGB','L'): im=im.convert('RGB')
        m=max(im.size)
        if m>900: im=im.resize((round(im.width*900/m),round(im.height*900/m)),Image.LANCZOS)
        b=io.BytesIO(); im.save(b,'JPEG',quality=82,optimize=True)
        raw.write(b.getvalue(),filter=Name.DCTDecode)
        raw.Width,raw.Height=im.width,im.height
        raw.ColorSpace=Name.DeviceRGB if im.mode=='RGB' else Name.DeviceGray
        raw.BitsPerComponent=8
        for k in ('/DecodeParms','/Decode'):
            if k in raw: del raw[k]
        if '/SMask' in raw:
            sm=raw.SMask; smi=PdfImage(sm).as_pil_image().convert('L')
            if smi.size!=im.size: smi=smi.resize(im.size,Image.LANCZOS)
            import zlib
            sm.write(zlib.compress(smi.tobytes(),9),filter=Name.FlateDecode)
            sm.Width,sm.Height=im.width,im.height
            if '/DecodeParms' in sm: del sm['/DecodeParms']
pdf.save(dst,compress_streams=True,object_stream_mode=pikepdf.ObjectStreamMode.disable)
