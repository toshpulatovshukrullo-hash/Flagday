#!/usr/bin/env bash
# Cut the voiceover into its phrases, speed each up, place it on its scene, duck the music under it.
# Usage: bash scripts/servis_voice_mix.sh   (inputs: public/servis/voice_raw.mp3, public/servis/soundtrack.wav)
set -euo pipefail
cd "$(dirname "$0")/.."
V=public/servis/voice_raw.mp3
T=$(mktemp -d)
# sentence: source start, source end, tempo, placement (s) in the video
# sentence: source start, source end, tempo, placement (s). Natural speed (tempo 1.0); the recording's own
# pauses are kept and every sentence gets ~0.3–0.4 s extra breathing room. Scenes in timeline.ts follow these.
segs=(
  "0.00 2.98 1.00 0.20"     # Mashinangizda «chek» yondimi? Xavotir olmang!
  "3.05 6.58 1.00 3.55"     # Termez Diagnostika — mashinangiz ishonchli qo‘llarda.
  "6.62 13.73 1.00 7.42"    # Kompyuter diagnostika, avto elektrik, … hammasi bir joyda!
  "13.78 16.82 1.00 14.88"  # Matizdan Captivagacha — barcha Chevrolet modellariga xizmat ko‘rsatamiz.
  "16.84 23.99 1.00 18.46"  # Instagram sahifamizga obuna bo‘lib, texnika olamidagi … (one piece, no cut)
  "24.00 29.31 1.00 25.92"  # Qo‘ng‘iroq qiling: 93 433 60 05. Termez Diagnostika!
)
inputs=(); filters=""; i=0
for s in "${segs[@]}"; do
  read -r a b tempo at <<<"$s"
  ffmpeg -v error -y -ss "$a" -to "$b" -i "$V" -af "atempo=$tempo,afade=t=in:d=0.015,afade=t=out:st=$(python3 -c "print(max(0,($b-$a)/$tempo-0.04))"):d=0.04,aresample=44100" -ac 2 "$T/s$i.wav"
  inputs+=(-i "$T/s$i.wav"); ms=$(python3 -c "print(int($at*1000))")
  filters+="[$i:a]adelay=${ms}|${ms}[d$i];"; i=$((i+1))
done
mix=""; for k in $(seq 0 $((i-1))); do mix+="[d$k]"; done
# voice: loud and clear (speech peaks ~ -1 dBFS)
ffmpeg -v error -y "${inputs[@]}" -filter_complex "${filters}${mix}amix=inputs=$i:normalize=0,apad=whole_dur=32,atrim=0:32,highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=5:release=120:makeup=2,dynaudnorm=f=150:g=7:p=0.95:m=12,alimiter=limit=0.89[v]" -map "[v]" "$T/voice.wav"
# music: quiet bed, ducked hard (to ~12%) while a sentence is spoken
duck=$(python3 - "${segs[@]}" <<'PY'
import sys
w=[]
for s in sys.argv[1:]:
    a,b,t,at=map(float,s.split()); w.append(f"between(t,{at-0.15:.2f},{at+(b-a)/t+0.2:.2f})")
print("if(" + "+".join(w) + ",0.12,0.45)")
PY
)
ffmpeg -v error -y -i public/servis/soundtrack.wav -i "$T/voice.wav" -filter_complex \
  "[0:a]volume='$duck':eval=frame,lowpass=f=9000[m];[m][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]" \
  -map "[out]" -ar 44100 public/servis/soundtrack_mix.wav
rm -rf "$T"
echo wrote public/servis/soundtrack_mix.wav
