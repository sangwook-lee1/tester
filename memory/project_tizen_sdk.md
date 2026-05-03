---
name: Tizen SDK 설치 경로
description: Tizen SDK 경로 설정 파일 위치 및 실제 SDK 설치 경로
type: project
---

Tizen SDK 경로는 `~/.tizen.path.config` 파일에 JSON 형태로 저장되어 있습니다.

현재 설정:
- 설정 파일: `~/.tizen.path.config`
- SDK 설치 경로: `/Users/lsw/tizensdk/41`

**Why:** Extension 소스에서 `~/.tizen.path.config`의 `url` 필드를 읽어 SDK 위치를 참조함.

**How to apply:** SDK 경로가 필요한 테스트나 설정에서는 이 파일을 파싱해 경로를 동적으로 가져올 것.
