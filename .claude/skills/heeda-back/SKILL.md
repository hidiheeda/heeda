---
name: heeda-back
description: 백엔드 서버 실행 명령
---
```
cd C:\Users\hi\Documents\heeda\backend
& "C:\Users\hi\anaconda3\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
python -m pip install -r requirements.txt -r requirements-ml.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload --env-file .env
```

## 필수 규칙 (must)
- conda hook은 위의 절대경로로 불러온다. `conda init`이나 `$(conda info --base)`처럼 conda가 PATH에 있어야 하는 명령은 쓰지 않는다(PATH에 없으면 "conda is not recognized" 에러가 난다).
- PowerShell 호출마다 셸 상태가 초기화되므로, uvicorn 백그라운드 실행 명령에도 `cd`, conda hook, `conda activate venv`를 같은 명령 안에 함께 넣는다.
- 반드시 PowerShell에서 실행한다. bash, cmd 문법으로 바꾸지 않는다.
- 반드시 프로젝트 루트에서 시작해 backend 디렉터리로 이동한 뒤 실행한다. backend 폴더, requirements.txt, main.py 중 하나라도 없으면 즉시 멈추고 보고한다.
- 명령을 위 순서대로 실행한다. 순서를 바꾸거나 단계를 건너뛰지 않는다.
- conda activate venv 다음의 conda env list 출력에서 venv 환경에 * 표시가 있는지 확인한다. 활성화되지 않았으면 pip 설치로 넘어가지 않고 멈춘 뒤 보고한다.
- venv 환경이 없으면 conda create로 새로 만들지 않는다. 사용자에게 보고하고 확인을 받는다.
- 패키지는 반드시 python -m pip로 설치한다. pip 단독 실행이나 conda install로 대체하지 않는다.
- requirements.txt, main.py, .env 파일은 절대 수정하거나 새로 만들지 않는다. .env가 없으면 멈추고 보고한다.
- .env의 내용(키, 비밀번호, 토큰)을 화면 출력이나 보고에 노출하지 않는다.
- 설치 실패 시 패키지 버전을 임의로 바꾸거나 --upgrade, --force-reinstall 등을 붙이지 않는다. 에러 출력을 그대로 보고하고 멈춘다.
- 서버는 --host 127.0.0.1 --port 8080을 그대로 쓴다. 0.0.0.0으로 바꾸거나 포트를 임의로 변경하지 않는다.
- uvicorn은 종료되지 않는 프로세스이므로 백그라운드로 실행하고, 출력에서 Application startup complete와 http://127.0.0.1:8080을 확인해 보고한다.
- 8080 포트가 이미 사용 중이면 기존 프로세스를 임의로 종료하지 않는다. 어떤 프로세스가 점유 중인지 보고하고 사용자 확인을 받는다.
- 실행이 끝나면 "되는 것 / 안 되는 것 / 다음 할 일"을 3줄로 보고한다.