import sys,glob
from PIL import Image
d,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sorted(glob.glob(d+'/*.png'))[:int(sys.argv[4]) if len(sys.argv)>4 else 40];a=Image.open(f[0]);h=int(a.height*w/a.width);c=Image.new('RGB',(w*cols,h*((len(f)-1)//cols+1)))
for i,p in enumerate(f): c.paste(Image.open(p).convert('RGB').resize((w,h)),((i%cols)*w,(i//cols)*h))
c.save('out/v.png')
