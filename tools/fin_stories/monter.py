"""Entrée : exports de stories-signature.patch et pilote illustré 7 000 pas."""
from pathlib import Path
import subprocess as sp
import sys

HERE = Path(__file__).resolve().parent
SOURCES = {
    '01-WalkBack': 'Pocovi et al. · The Lancet · 2024',
    '02-Bouger': 'Dahm et al. · Cochrane · 2010',
    '03-Dos-chronique': 'Hayden et al. · Cochrane · 2021',
    '04-Efforts-courts': 'Stamatakis et al. · Nature Medicine · 2022',
    '05-Renforcement': 'Momma et al. · BJSM · 2022',
    '00-7000-pas': 'Ding et al. · The Lancet Public Health · 2025',
}

def monter(src, dst, nom, retirer):
    frames = int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0',
        '-show_entries','stream=nb_frames','-of','csv=p=0',src]).split(b',')[0])
    t = (frames-retirer)/24
    font = HERE.parents[1]/'assets/fonts/figtree-latin-700-normal.woff2'
    labels = ','.join(f"drawtext=fontfile={font}:text='{text}':fontsize={size}:fontcolor={color}:x=(w-tw)/2:y={y}"
        for text,size,color,y in [('SOURCE',20,'0x72efd9',971),(SOURCES[nom],25,'white',1012),
                                  ('Animation et voix de synthèse',21,'0xbac7e6',1077)])
    filters = f"""
    [0:v]trim=end_frame={frames-retirer},fps=30,setsar=1,fade=out:st={t-.16}:d=0.16[v];
    [1:v]setsar=1,{labels},fade=in:d=0.1,fade=out:st=2.83:d=0.17[w];
    [0:a]aresample=48000,apad,atrim=end={t},afade=out:st={t-.13}:d=0.13[a];
    [1:a]volume=0.76,atrim=end=3[b];
    [v][a][w][b]concat=n=2:v=1:a=1[out][audio]"""
    sp.run(['ffmpeg','-nostdin','-v','error','-n','-i',src,'-i',HERE/'signature.mp4',
        '-filter_complex',filters,'-map','[out]','-map','[audio]','-c:v','libx264','-threads','4',
        '-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',
        '-movflags','+faststart',dst/(nom+'.mp4')],check=True)

if __name__ == '__main__':
    exports, pilote, dest = map(Path, sys.argv[1:])
    dest.mkdir(exist_ok=True)
    for nom in SOURCES:
        if nom.startswith('00'):
            monter(pilote,dest,nom,0)
        else:
            monter(exports/(nom+'.mp4'),dest,nom,84)
