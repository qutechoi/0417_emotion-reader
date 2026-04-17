# 0417_emotion-reader

짧은 문장을 만든 뒤, 원하는 감정을 선택하면 Gemini TTS가 그 감정대로 읽어주는 웹앱입니다.

React + Vite 프론트엔드와 Cloudflare Pages Functions 구조로 만들었고, Gemini API 키는 서버측 환경변수로 관리합니다.

## Features

- 주제 기반 짧은 문장 생성
- 감정 프리셋 선택
- 감정별 Gemini TTS 낭독
- 오디오 재생 및 다운로드
- API 키를 클라이언트에 노출하지 않는 구조

## Stack

- React
- Vite
- Cloudflare Pages Functions
- Gemini 2.5 Flash
- Gemini 3.1 Flash TTS Preview
- `@google/genai`

## Local Development

```bash
npm install
npm run dev
```

## Cloudflare Pages Setup

1. Cloudflare Pages에 이 저장소 연결
2. Build command:
   ```bash
   npm run build
   ```
3. Build output directory:
   ```bash
   dist
   ```
4. Environment Variable 추가:
   - `GEMINI_API_KEY` = your Gemini API key

## API

- `POST /api/emotion-reader`
- modes:
  - `generate-text`
  - `generate-audio`
