#!/usr/bin/env bash
# Cut the voiceover into its 6 sentences, speed each up, place it on its scene, duck the music under it.
# Usage: bash scripts/servis_voice_mix.sh   (inputs: public/servis/voice_raw.mp3, public/servis/soundtrack.wav)
set -euo pipefail
cd "$(dirname "$0")/.."
V=public/servis/voice_raw.mp3
T=$(mktemp -d)
# sentence: source start, source end, tempo, placement (s) in the video
segs=(
  "0.00 2.98 1.20 0.15"     # Mashinangizda «chek» yondimi? Xavotir olmang!
  "3.12 6.50 1.20 2.75"     # Termez Diagnostika — mashinangiz ishonchli qo‘llarda.
  "6.66 13.66 1.20 7.15"    # Kompyuter diagnostika … hammasi bir joyda!
  "13.80 18.77 1.20 14.65"  # Matizdan Captivagacha … xizmat ko‘rsatamiz.
  "18.77 23.97 1.20 19.40"  # Instagram sahifamizga obuna bo‘ling …
  "24.00 29.31 1.30 23.75"  # Qo‘ng‘iroq qiling: 93 433 60 05. Termez Diagnostika!
)
inputs=(); filters=""; i=0
for s in "${segs[@]}"; do
  read -r a b tempo at <<<"$s"
  ffmpeg -v error -y -i "$V" -ss "$a" -to "$b" -af "atempo=$tempo,afade=t=in:d=0.015,afade=t=out:st=$(python3 -c "print(max(0,($b-$a)/$tempo-0.04))"):d=0.04,aresample=44100" -ac 2 "$T/s$i.wav"
  inputs+=(-i "$T/s$i.wav"); ms=$(python3 -c "print(int($at*1000))")
  filters+="[$i:a]adelay=${ms}|${ms}[d$i];"; i=$((i+1))
done
mix=""; for k in $(seq 0 $((i-1))); do mix+="[d$k]"; done
ffmpeg -v error -y "${inputs[@]}" -filter_complex "${filters}${mix}amix=inputs=$i:normalize=0,apad=whole_dur=28,atrim=0:28,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=2.2[v]" -map "[v]" "$T/voice.wav"
ffmpeg -v error -y -i public/servis/soundtrack.wav -i "$T/voice.wav" -filter_complex \
  "[0:a]volume=0.55[m];[1:a]asplit=2[vs][vo];[m][vs]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[duck];[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]" \
  -map "[out]" -ar 44100 public/servis/soundtrack_mix.wav
rm -rf "$T"
echo wrote public/servis/soundtrack_mix.wav
