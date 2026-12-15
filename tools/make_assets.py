#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): calendário fiscal de
parede — folha com argolas, cabeçalho vermelho de dezembro/2026 e carimbos
de vencimento (PAGA/ATRASADA/VENCE HOJE/PRÓXIMA) dos dados fictícios da
demo. O GIF carimba um vencimento por vez."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 820, 460
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
MONO_B = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def fonte(tam, bold=False, mono=False):
    try:
        return ImageFont.truetype(MONO_B if mono else (SERIF_B if bold else SERIF), tam)
    except OSError:
        return ImageFont.load_default()


# dia -> (carimbo, cor) — mesmos vencimentos fictícios da demo
CARIMBOS = [
    (10, "PAGA", (46, 107, 70)),
    (12, "ATRASADA", (176, 32, 32)),
    (15, "VENCE HOJE", (178, 106, 0)),
    (20, "PRÓXIMA", (36, 80, 126)),
]
OFFSET = 2  # 01/12/2026 cai numa terça (colunas DOM..SÁB)


def carimbo(img, cx, cy, texto, cor, escala=1.0):
    f = fonte(max(9, int(13 * escala)), mono=True)
    tmp = Image.new("RGBA", (150, 44), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    tw = d.textlength(texto, font=f)
    x0, y0 = (150 - tw) / 2 - 7, 8
    d.rounded_rectangle([x0, y0, x0 + tw + 14, y0 + 26], 4, outline=cor + (225,), width=3)
    d.rounded_rectangle([x0 + 3, y0 + 3, x0 + tw + 11, y0 + 23], 3, outline=cor + (160,), width=1)
    d.text((75, 21), texto, font=f, fill=cor + (235,), anchor="mm")
    tmp = tmp.rotate(8, expand=True, resample=Image.BICUBIC)
    img.paste(tmp, (int(cx - tmp.width / 2), int(cy - tmp.height / 2)), tmp)


def cena(t):
    """t em 0..1: carimbos descem um a um sobre a grade do mês."""
    img = Image.new("RGB", (W, H), (183, 165, 131))
    d = ImageDraw.Draw(img)
    for x in range(0, W, 118):  # papel de parede listrado
        d.line([x, 0, x, H], fill=(168, 150, 116), width=2)
    # prego + folha
    d.ellipse([402, 8, 418, 24], fill=(110, 92, 56), outline=(70, 58, 34), width=2)
    d.rectangle([86, 34, 742, 444], fill=(120, 100, 66))  # sombra
    d.rectangle([78, 26, 734, 436], fill=(251, 246, 231), outline=(216, 201, 163), width=2)
    for i in range(7):  # argolas
        x = 130 + i * 92
        d.rounded_rectangle([x, 14, x + 14, 44], 7, outline=(110, 92, 56), width=3)
    # cabeçalho de folhinha
    d.rectangle([78, 48, 734, 126], fill=(140, 43, 31))
    d.line([78, 126, 734, 126], fill=(232, 201, 168), width=3)
    d.text((406, 66), "D E Z E M B R O   ·   2 0 2 6", font=fonte(14, True), fill=(232, 201, 168), anchor="mm")
    d.text((406, 98), "ARA 570 — Impostos & Tributos", font=fonte(27, True), fill=(247, 234, 210), anchor="mm")
    # grade do mês
    gx, gy, cw, ch = 104, 142, 86, 44
    for i, nome in enumerate(["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"]):
        d.rectangle([gx + i * cw, gy, gx + (i + 1) * cw, gy + 22], fill=(239, 227, 194), outline=(216, 201, 163))
        d.text((gx + i * cw + cw / 2, gy + 11), nome, font=fonte(12, True), fill=(110, 92, 56), anchor="mm")
    gy += 22
    centros = {}
    for dia in range(1, 32):
        idx = OFFSET + dia - 1
        col, lin = idx % 7, idx // 7
        x, y = gx + col * cw, gy + lin * ch
        fundo = (253, 237, 211) if dia == 15 else (255, 253, 244)
        d.rectangle([x, y, x + cw, y + ch], fill=fundo, outline=(226, 213, 174))
        if dia == 15:
            d.rectangle([x, y, x + cw, y + ch], outline=(201, 138, 27), width=3)
        d.text((x + 7, y + 5), str(dia), font=fonte(15, True), fill=(110, 92, 56))
        centros[dia] = (x + cw / 2, y + ch / 2 + 7)
    # carimbos animados
    for i, (dia, texto, cor) in enumerate(CARIMBOS):
        inicio = 0.12 + i * 0.2
        if t >= inicio:
            progresso = min(1.0, (t - inicio) / 0.12)
            escala = 1.6 - 0.6 * progresso  # desce grande e assenta
            cx, cy = centros[dia]
            carimbo(img, cx, cy, texto, cor, escala)
    d.text((104, 398), "Aberto previsto (demo): R$ 4.050,00 · 1 atrasada · 1 vence hoje",
           font=fonte(15, True), fill=(58, 42, 28))
    d.text((104, 418), "Não substitui contador; não calcula imposto devido.",
           font=fonte(12), fill=(140, 43, 31))
    return img


def main():
    assets = os.path.join(ROOT, "assets")
    os.makedirs(assets, exist_ok=True)
    cena(1.0).save(os.path.join(assets, "print.png"))
    quadros = [cena(i / 23) for i in range(24)]
    quadros += [cena(1.0)] * 8
    quadros[0].save(os.path.join(assets, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=110, loop=0)
    print("assets/print.png e assets/demo.gif gerados")


if __name__ == "__main__":
    main()
