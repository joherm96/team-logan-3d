import subprocess, glob, sys
R="/Users/jonahherman/Projects/logan-3d-wt/_runs/"; V=R+"sweep-0415-visit"; S=R+"sweep-0415-sheets"
def dims(f):
    w,h=subprocess.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=width,height","-of","csv=p=0",f]).decode().strip().split(",")
    return int(w),int(h)
def sheet(files,out,w,cols):
    W0,H0=dims(files[0]); H=int(H0*w/W0); n=len(files)
    cmd=["ffmpeg","-y","-loglevel","error"]
    for f in files: cmd+=["-i",f]
    fc="".join(f"[{i}:v]scale={w}:{H}[s{i}];" for i in range(n))+"".join(f"[s{i}]" for i in range(n))
    fc+=f"xstack=inputs={n}:layout="+"|".join(f"{(i%cols)*w}_{(i//cols)*H}" for i in range(n))
    subprocess.check_call(cmd+["-filter_complex",fc,"-frames:v","1",out])
d=sorted(glob.glob(V+"/desk-*.png")); m=sorted(glob.glob(V+"/mob-*.png"))
import os; os.makedirs(S,exist_ok=True)
for i in range(4): sheet(d[i*13:(i+1)*13],f"{S}/desk{i}.png",400,4)
for i in range(2): sheet(m[i*25:(i+1)*25],f"{S}/mob{i}.png",240,5)
