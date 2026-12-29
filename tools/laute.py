# Schneidet die Hundetöne zu und legt sie als sounds/hund_….mp3 ab. Aufruf: python3 tools/laute.py <Ordner mit den Originalen von Freesound>
# Alle Originale sind CC0 (Nisi, 29.12.). Die Dateinamen von dort sagen, von wem sie sind: Nummer__Name__Titel.
import subprocess, sys, pathlib, numpy as np
from scipy.signal import stft, istft, butter, sosfiltfilt
S = 44100; ZIEL = pathlib.Path(__file__).resolve().parent.parent/'sounds'
#            Original (Teil des Namens)      von    bis    tempo  rausch  tief   Name
SCHNITTE = [('583142__antumdeluge__puppy-bark',  0.105, 0.470, 1,     0,      90,  'bellen1'),
            ('583142__antumdeluge__puppy-bark',  0.608, 0.980, 1,     0,      90,  'bellen2'),
            ('583142__antumdeluge__puppy-bark',  1.058, 1.460, 1,     0,      90,  'bellen3'),
            ('155322__jace__dog-single-howl',    0.170, 1.400, 1,     1.2,    120, 'heulen'),        # etwas hallig, darum nur aus dem Nebenzimmer
            ('742053__t_saurus__dog-whine',      0.330, 1.450, 1,     0.8,    150, 'winseln1'),
            ('742053__t_saurus__dog-whine',      1.580, 5.120, 1,     0.8,    150, 'winseln2'),      # Nisi: bis 5 Sekunden
            ('742053__t_saurus__dog-whine',      7.860, 10.60, 1,     0.8,    150, 'winseln3'),      # der lautere Teil, die Stille dazwischen ist weg
            ('511319__onehugeeye__dog-panting',  0.000, 3.420, 0.923, 1.7,    180, 'hecheln'),       # tempo: genau zwei Atemzüge je Kieferbewegung in hund.js
            ('725619__aisselles__a-dog-eats',    3.000, 5.050, 1,     0.8,    110, 'fressen'),       # Nisi: 3 bis 5 Sekunden, sonst Störgeräusche
            ('401821__mystikuum__dog_drinking',  8.000, 16.40, 0.946, 0.8,    100, 'trinken'),       # tempo: so schnell schlabbert seine Zunge
            ('886132__merrillbuck__dog-sniffing',0.230, 8.660, 1,     1.4,    200, 'schnueffeln'),
            ('490164__jinxycat49__fangsie-yawn', 0.000, 1.770, 1,     0,      90,  'gaehnen'),
            ('346319__nielstii__dog-snoring',    0.560, 11.50, 1,     0,      60,  'schnarchen')]
def lade(f, filt): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(f),'-af',filt,'-ac','1','-ar',str(S),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def entrausche(x, staerke):      # das Rauschen ist das, was auch in den leisesten Augenblicken da ist
    f,t,Z = stft(x,S,nperseg=1024,noverlap=768); m=np.abs(Z); r=np.percentile(m,18,axis=1,keepdims=True); k=np.clip(1-staerke*r/np.maximum(m,1e-9),0.05,1); k=np.apply_along_axis(lambda v:np.convolve(v,np.ones(3)/3,'same'),1,k); _,y=istft(Z*k,S,nperseg=1024,noverlap=768); return y[:len(x)]
def pegel(x, w=0.05): n=int(w*S); return np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'))
def baue(ordner):
    aus={}
    for q,a,b,tempo,rausch,tief,name in SCHNITTE:
        f=[p for p in pathlib.Path(ordner).iterdir() if q in p.name][0]; x=lade(f,'adeclip' if name=='heulen' else 'adeclick' if name=='schnueffeln' else 'anull')
        if rausch: x=entrausche(x,rausch)
        x=sosfiltfilt(butter(2,tief,'highpass',fs=S,output='sos'),x)[int(a*S):int(b*S)]
        if tempo!=1: x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(S),'-ac','1','-i','-','-af',f'atempo={tempo}','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).astype(float)
        if name in ('schnueffeln','schnarchen'): e=pegel(x,0.25); x=x*np.clip((np.percentile(e,97)/np.maximum(e,1e-6))**0.45,1,5)*np.clip(e/np.percentile(e,97)*40,0,1)      # leise Stellen etwas anheben, Stille bleibt still
        e=pegel(x); x=x*(10**(-14/20)/np.percentile(e,98)); p=np.abs(x).max(); x=np.tanh(x/0.92)*0.92 if p>0.92 else x      # alle gleich laut, einzelne Spitzen weich begrenzt
        n1,n2=int(0.004*S),int(min(0.08,len(x)/S*0.25)*S); x[:n1]*=np.linspace(0,1,n1); x[-n2:]*=np.linspace(1,0,n2)**1.5
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',str(ZIEL/f'hund_{name}.mp3')],input=x.astype(np.float32).tobytes(),check=True); aus[name]=x
        print(f'{name:12} {len(x)/S:5.2f} s  Spitze {20*np.log10(np.abs(x).max()):5.1f} dB  {(ZIEL/f"hund_{name}.mp3").stat().st_size//1024} KB')
    return aus
if __name__=='__main__': baue(sys.argv[1])
