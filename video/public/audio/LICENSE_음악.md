# 배경 음악 출처와 라이선스

- 파일: `bgm_trailer.wav`(약 50초), `bgm_process.wav`(약 2분 48초)
- 만든 날: 2026-12-07
- 만든 방법: 인공지능 음악 생성 모델 **MusicGen Stereo Medium**(Meta, `facebook/musicgen-stereo-medium`)을 이 맥에서 로컬로 돌려 만들었다. 글로 설명한 요청(분위기·악기·박자)만 입력했고, 기존 곡이나 음원을 넣거나 샘플링하지 않았다. 긴 곡은 앞 10초를 이어 받아 계속 생성(continuation)한 뒤 1초 크로스페이드로 이었고, 음량을 -16 LUFS 근처로 맞추고 끝 1.5초를 페이드아웃했다. process 곡은 중간의 거의 무음인 구간(약 10초)을 잘라 냈다.
- 생성 도구: Python 라이브러리 `transformers`(Hugging Face, Apache-2.0), `torch`(BSD 계열), 음량 처리는 `ffmpeg`.

## 라이선스
- MusicGen **코드**: MIT 라이선스(Meta AudioCraft).
- MusicGen **모델 가중치**: CC-BY-NC 4.0(저작자 표시·**비영리**). 따라서 이 음악은 **비상업·학습·과제 제출 목적**으로만 쓴다. 판매·광고 등 상업 이용은 하지 않는다.
- 출처 표기(영상 끝이나 제출 설명에 넣을 문구): "배경 음악: Meta MusicGen(facebook/musicgen-stereo-medium, CC-BY-NC 4.0)으로 AI가 생성한 음악"
- 모델 페이지: https://huggingface.co/facebook/musicgen-stereo-medium

## 알아 둘 점
- 생성 음악이라 특정 기존 곡과 비슷하게 들릴 가능성이 완전히 없다고 보장할 수는 없다. 만든 사람이 들어 확인하지 못했다(자동 측정만 함).

---

# 과정 영상 v11 배경 음악 (`bgm_v11.wav`, 2026-12-08)

- 파일: `bgm_v11.wav` (156.0초, 48kHz 스테레오). 과정 영상 v11의 유일한 소리(효과음·해설 목소리 없음).
- 만든 방법: macOS GarageBand 기본 **Apple Loops 'Harmonic Waves'** 한 묶음(장조, 90 BPM)의 패드·베이스·기타·리드 4개 루프를 구절마다 음량만 바꿔 쌓고, 처음 1.5초 페이드인·끝 4초 페이드아웃, `loudnorm`으로 음량을 맞췄다. 다시 만들기: `python3 video/scripts/make_bgm_v11.py`.
- 사용권: Apple Loops는 GarageBand 사용권에 따라 직접 만든 음악·영상 안에서 로열티 없이 쓸 수 있다(루프를 따로 떼어 배포하지 않음). 기존 곡이나 생성 AI 음악이 아니다. 앞의 MusicGen 곡(`bgm_process.wav`, `bgm_trailer.wav`)과 달리 비영리 제한이 없다.
- 영상 끝 카드 문구: "배경 음악: GarageBand Apple Loops로 만듦"
- 확인: 영상 소리 − 원곡을 지연 맞춰 빼면 −57dB(원곡 −16.3dB)로 음악 외 소리가 없고, 통합 −15.0 LUFS, true peak −1.5dBTP. 귀로 들어 확인하지는 못함(자동 측정만).
