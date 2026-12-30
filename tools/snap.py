# 브라우저 없이 화면 배치를 어림해 보기(WeasyPrint). DOM=1 로 page3d를 돌린 폴더와 크기를 넣음
import sys,re,glob,weasyprint,fitz
from PIL import Image
d,W,H,cols,pick=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),(sys.argv[5].split(',') if len(sys.argv)>5 else None)
css=open('style.css').read().replace('url(fonts/','url(../../fonts/').replace('env(safe-area-inset-top)','0px').replace('env(safe-area-inset-bottom)','0px').replace('overflow:hidden;overscroll','overscroll')
def block(css,head):
    i=css.index(head);j=css.index('{',i);k=j+1;n=1
    while n: n+= {'{':1,'}':-1}.get(css[k],0);k+=1
    return css[:i],css[j+1:k-1],css[k:]
a,phone,b=block(css,'@media (max-width:760px)');css=a+(phone if W<=760 or W<H else '')+b
a,_,b=block(css,'@media (max-height:520px)');css=a+b
css=re.sub(r'([\d.]+)vw',lambda m:f'{float(m[1])*W/100}px',css);css=re.sub(r'([\d.]+)vh',lambda m:f'{float(m[1])*H/100}px',css)
css=re.sub(r'@font-face\{[^}]*\}','',css).replace('--disp:Hahmlet',"--disp:'Hahmlet SemiBold',Hahmlet").replace('--body:Dodum',"--body:'Gowun Dodum'")
css=css.replace('position:fixed','position:absolute')+f'\nhtml,body{{height:{H}px;width:{W}px;position:relative}}'
open(d+'/snap.css','w').write(css);ims=[]
for f in sorted(glob.glob(d+'/*.html')):
    if pick and not any(p in f.split('/')[-1][:2] for p in pick): continue
    pdf=weasyprint.HTML(f).write_pdf();p=fitz.open(stream=pdf)[0].get_pixmap(dpi=96);ims.append(Image.frombytes('RGB',(p.width,p.height),p.samples))
w,h=ims[0].size;c=Image.new('RGB',(w*cols,h*((len(ims)-1)//cols+1)))
for i,m in enumerate(ims): c.paste(m,((i%cols)*w,(i//cols)*h))
c.save('out/v.png');print(len(ims),c.size)
