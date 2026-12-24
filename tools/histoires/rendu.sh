n=$1;p=$2;F=$(python3 -c "import json;print(int(json.load(open('$n.json'))['end']*30))");M=$((F/2))
[ -n "$SANSSON" ] || python3 son.py $n || exit 1
python3 shot.py $p $n r 0 $M ${n}_a.mp4 & python3 shot.py $((p+1)) $n r $M $F ${n}_b.mp4 & wait
printf "file ${n}_a.mp4\nfile ${n}_b.mp4\n" > $n.txt;ffmpeg -v error -y -f concat -i $n.txt -c copy ${n}_v.mp4
ffmpeg -v error -y -i ${n}_mix.wav -af "atrim=0:$(python3 -c "print($F/30)"),loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" ${n}_s.wav; ls -l ${n}_v.mp4 ${n}_s.wav
