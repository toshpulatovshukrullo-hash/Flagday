#!/usr/bin/env bash
# Cut the voiceover into its phrases, speed each up, place it on its scene, duck the music under it.
# Usage: bash scripts/servis_voice_mix.sh   (inputs: public/servis/voice_raw.mp3, public/servis/soundtrack.wav)
set -euo pipefail
cd "$(dirname "$0")/.."
V=public/servis/voice_raw.mp3
T=$(mktemp -d)
# sentence: source start, source end, tempo, placement (s) in the video
# phrase: source start, source end, tempo, placement (s). Phrases are split at the natural pauses of the
# recording, so every pause is kept (~0.25–0.45 s) instead of the sentences running into each other.
segs=(
  "0.00 1.90 1.20 0.15"     # Mashinangizda «chek» yondimi?
  "2.12 2.98 1.20 2.05"     #   … Xavotir olmang!
  "3.12 6.53 1.20 3.20"     # Termez Diagnostika — mashinangiz ishonchli qo‘llarda.
  "6.68 13.69 1.20 7.15"    # Kompyuter diagnostika … hammasi bir joyda!
  "13.81 16.77 1.20 14.65"  # Matizdan Captivagacha …
  "16.90 18.77 1.20 17.40"  #   … xizmat ko‘rsatamiz.
  "18.77 21.13 1.30 19.40"  # Instagram sahifamizga obuna bo‘ling …
  "21.26 23.97 1.30 21.62"  #   …
  "24.00 25.27 1.20 23.95"  # Qo‘ng‘iroq qiling:
  "25.44 26.89 1.15 25.35"  #   93 433 60 05.
  "26.95 29.31 1.25 26.95"  #   Termez Diagnostika!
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
ffmpeg -v error -y "${inputs[@]}" -filter_complex "${filters}${mix}amix=inputs=$i:normalize=0,apad=whole_dur=29,atrim=0:29,highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=5:release=120:makeup=2,dynaudnorm=f=150:g=7:p=0.95:m=12,alimiter=limit=0.89[v]" -map "[v]" "$T/voice.wav"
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
