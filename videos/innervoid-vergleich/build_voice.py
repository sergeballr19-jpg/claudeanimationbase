import json, subprocess
M=[(w['text'],w['start'],w['end']) for w in json.load(open('raw/melissa_words_full.json'))['words'] if w.get('type','word')=='word']
D=[tuple(x) for x in json.load(open('raw/daniel_words.json'))]
def split(words, ends):
    out=[];cur=[]
    for i,w in enumerate(words):
        cur.append(i)
        if w[0][-1] in ends: out.append(cur);cur=[]
    if cur: out.append(cur)
    return out
Ds=split(D,'?.')   # D0..D6
Ms=split(M,'.:')
print(len(Ds),len(Ms))
for i,s in enumerate(Ms): print('M',i,' '.join(M[j][0] for j in s))
for i,s in enumerate(Ds): print('D',i,' '.join(D[j][0] for j in s))
order=[('D',0),('M',0),('D',1),('M',1),('M',2),('D',2),('M',3),('M',4),('M',5),('D',3)]+[('M',i) for i in range(6,13)]+[('D',4)]+[('M',i) for i in range(13,23)]+[('D',5),('D',6),('M',23),('M',24)]
TEMPO={'M':1.12,'D':1.06}
SRC={'M':('raw/melissa.mp3',M,Ms),'D':('raw/daniel.mp3',D,Ds)}
gapOverride={('M',1):0.45,('M',24):0.55,('M',14):0.12,('M',18):0.12,('M',20):0.12,('D',6):0.25,('M',2):0.35}
t=0.25; segs=[]; words=[]; fc=[]; prev=None
for k,(spk,si) in enumerate(order):
    f,W,S=SRC[spk]; idx=S[si]
    a=max(0,W[idx[0]][1]-0.06); nxt=W[idx[-1]+1][1]-0.03 if idx[-1]+1<len(W) else 999
    b=min(W[idx[-1]][2]+0.12,nxt)
    if k>0:
        g=gapOverride.get((spk,si), 0.26 if prev!=spk else 0.2)
        t+=g
    tp=TEMPO[spk]; segStart=t
    # split into chunks at long internal pauses
    chunks=[[idx[0]]]
    for j in idx[1:]:
        if W[j][1]-W[chunks[-1][-1]][2] > 0.32: chunks.append([j])
        else: chunks[-1].append(j)
    for ci,ch in enumerate(chunks):
        if ci>0: t+=0.02
        a=max(0,W[ch[0]][1]-0.06); nxt=W[ch[-1]+1][1]-0.03 if ch[-1]+1<len(W) else 999
        b=min(W[ch[-1]][2]+0.12,nxt)
        for j in ch:
            words.append({'w':W[j][0],'s':round(t+(W[j][1]-a)/tp,3),'e':round(t+(W[j][2]-a)/tp,3),'spk':spk,'seg':k})
        dur=(b-a)/tp
        fc.append((f,a,b,tp,t)); t+=dur
    segs.append({'id':k,'spk':spk,'src':f'{spk}{si}','s':round(segStart,3),'e':round(t,3),'text':' '.join(W[j][0] for j in idx)})
    prev=spk
total=t+2.2
print('voice end',round(t,2),'total',round(total,2))
inputs=[];filt=[];labels=[]
for i,(f,a,b,tp,st) in enumerate(fc):
    inputs+=['-i',f]
    filt.append(f"[{i}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={tp},afade=t=in:d=0.02,afade=t=out:st={(b-a)/tp-0.04}:d=0.04,adelay={int(st*1000)}|{int(st*1000)}[s{i}]"); labels.append(f'[s{i}]')
filt.append(''.join(labels)+f"amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={total},aresample=48000[out]")
subprocess.run(['ffmpeg','-y','-v','error',*inputs,'-filter_complex',';'.join(filt),'-map','[out]','-ac','2','public/voice.wav'],check=True)
json.dump(words,open('src/words.json','w'))
json.dump({'segs':segs,'total':round(total,3)},open('src/segs.json','w'),indent=1)
