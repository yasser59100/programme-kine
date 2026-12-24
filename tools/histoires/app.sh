# video son sortie tPoster [coupe la signature: duree]
D=/home/claude/programme-kine/assets/histoires; T=${5:+-t $5}
ffmpeg -v error -y -i "$1" -i "$2" $T -map 0:v -map 1:a -vf "hqdn3d=3:2.5:5:5,scale=720:1280:flags=lanczos" -c:v libx264 -preset slow -crf 25 -maxrate 1900k -bufsize 4M -g 60 -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 96k -ac 2 -movflags +faststart $D/$3.mp4
ffmpeg -v error -y -ss $4 -i "$1" -frames:v 1 -vf "scale=360:640:flags=lanczos" /tmp/p_$3.png && python3 -c "
from PIL import Image;Image.open('/tmp/p_$3.png').convert('RGB').save('$D/$3.webp',quality=80,method=6)"
ls -l $D/$3.*
