import re,json,glob,os
r='/home/claude/ragnar-app/'
d={}
for f in glob.glob(r+'i18n/??.txt'):
    lg=os.path.basename(f)[:2];m={}
    for ln in open(f,encoding='utf8'):
        ln=ln.rstrip('\n')
        if '⇒' not in ln:continue
        a,b=ln.split('⇒',1);a=a.strip() if not a.endswith(' ') else a.strip()+' ' if False else a.rstrip(' ') if False else a
        a=a[:-1] if a.endswith(' ') else a;b=b[1:] if b.startswith(' ') else b
        m[a]=b
    d[lg]=m
tpl=open(r+'i18n/i18n.tpl.js',encoding='utf8').read().replace('/*DICT*/{}',json.dumps(d,ensure_ascii=False,separators=(',',':')))
p=r+'js/app.js';s=open(p,encoding='utf8').read()
if '/*I18N-BEGIN*/' in s:
    s=re.sub(r'/\*I18N-BEGIN\*/.*?/\*I18N-END\*/',lambda m:tpl.strip('\n'),s,flags=re.S)
else:
    k='const PRO=()=>GATE.on();'
    assert k in s
    s=s.replace(k,k+'\n'+tpl.strip('\n'),1)
open(p,'w',encoding='utf8').write(s)
print({k:len(v) for k,v in d.items()})
